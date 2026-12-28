const asyncHandler = require('../middlewares/asyncHandler');
const Project = require('../models/Project');
const Deployment = require('../models/Deployment');
const DeploymentLog = require('../models/DeploymentLog');
const TeamMember = require('../models/TeamMember');
const { executeDeployment, stopDeployment, executeRollback } = require('../services/deploymentService');
const { enqueueDeployment } = require('../queues/deploymentQueue');
const { redactText } = require('../utils/logRedactor');
const { decrypt } = require('../utils/crypto');
const { analyzeBuildLogs, AIUnavailableError } = require('../services/aiLogAnalyzer');

const canAccessDeployment = async (userId, deployment) => {
    if (!deployment) return false;
    if (String(deployment.userId) === String(userId)) return true;
    const project = await Project.findById(deployment.projectId).select('owner');
    if (project && String(project.owner) === String(userId)) return true;
    const member = await TeamMember.findOne({
        projectId: deployment.projectId,
        userId,
        status: 'ACTIVE'
    }).select('_id');
    return Boolean(member);
};

const loadRedactedDeploymentLogs = async (deployment) => {
    const chunks = await DeploymentLog.find({ deploymentId: deployment._id })
        .sort({ seq: 1 })
        .limit(5000)
        .lean();

    const project = await Project.findById(deployment.projectId).select('envVars');
    const secrets = [];
    if (Array.isArray(project?.envVars)) {
        for (const env of project.envVars) {
            const val = decrypt(env.encryptedValue, env.iv);
            if (val) secrets.push(val);
        }
    }

    if (chunks.length > 0) {
        return chunks.map((c) => redactText(`[${c.timestamp?.toISOString?.() || ''}] [${c.stream.toUpperCase()}] ${c.text}`, secrets));
    }

    if (Array.isArray(deployment.logs) && deployment.logs.length > 0) {
        return deployment.logs.map((line) => redactText(line, secrets));
    }

    return [];
};

const formatAiResult = (result) => {
    if (typeof result === 'string') return result;
    if (result?.markdown) return result.markdown;

    let text = `### Root Cause Analysis\n${result?.rootCause || 'No specific root cause identified.'}\n\n`;

    if (Array.isArray(result?.stepByStepFix) && result.stepByStepFix.length > 0) {
        text += '### How to Fix\n';
        result.stepByStepFix.forEach((step, idx) => {
            text += `${idx + 1}. ${step}\n`;
        });
        text += '\n';
    }

    if (Array.isArray(result?.securityFlags) && result.securityFlags.length > 0) {
        text += '### Security Warnings\n';
        result.securityFlags.forEach((flag) => {
            text += `- ${flag}\n`;
        });
        text += '\n';
    }

    return text.trim();
};

// @desc    List deployments for a project
// @route   GET /api/deployments?projectId=
exports.listDeploymentsForProject = asyncHandler(async (req, res) => {
    const { projectId } = req.query;

    if (!projectId) {
        res.status(400);
        throw new Error('projectId query parameter is required');
    }

    const project = await Project.findOne({
        _id: projectId,
        owner: req.user.id,
        isDeleted: false
    });

    if (!project) {
        res.status(404);
        throw new Error('Project not found');
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const deployments = await Deployment.find({ projectId: project._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-logs -buildLogs -runtimeLogs'); // Selection optimization 🚀

    const total = await Deployment.countDocuments({ projectId: project._id });

    res.status(200).json({
        success: true,
        count: deployments.length,
        data: deployments,
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalItems: total
        }
    });
});

exports.rollbackDeployment = asyncHandler(async (req, res) => {
    const { id: projectId, version } = req.params;

    const project = await Project.findOne({ _id: projectId, owner: req.user.id });
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const targetOldDeployment = await Deployment.findOne({
        projectId,
        version: parseInt(version, 10)
    });

    if (!targetOldDeployment) {
        return res.status(404).json({ message: `Version ${version} not found for this project.` });
    }

    if (project.activeDeploymentId) {
        await stopDeployment(project.activeDeploymentId);
    }

    const lastDeployment = await Deployment.findOne({ projectId }).sort({ version: -1 });
    const newVersion = lastDeployment ? lastDeployment.version + 1 : 1;

    const newRollbackDeployment = await Deployment.create({
        projectId,
        version: newVersion,
        userId: req.user.id,
        branch: targetOldDeployment.branch || 'main',
        status: 'rolling_back'
    });

    const queueResult = await enqueueDeployment({
        type: 'rollback',
        deploymentId: String(newRollbackDeployment._id),
        targetDeploymentId: String(targetOldDeployment._id),
        projectId: String(project._id),
        repoUrl: project.repoUrl,
        branch: targetOldDeployment.branch || 'main',
        buildCommand: project.installCommand,
        startCommand: project.startCommand
    });

    if (!queueResult.queued) {
        const io = req.app.get('io');
        executeRollback(newRollbackDeployment._id, targetOldDeployment._id, io).catch(console.error);
    }

    res.status(202).json({
        success: true,
        message: `Rollback to version ${version} initiated successfully.`,
        deploymentId: newRollbackDeployment._id,
        newVersion,
        queued: queueResult.queued
    });
});

// @desc    Trigger a new deployment
// @route   POST /api/deployments
exports.triggerDeployment = asyncHandler(async (req, res) => {
    const { projectId } = req.body;

    if (!projectId) {
        res.status(400);
        throw new Error('Project ID is required');
    }

    const project = await Project.findOne({ _id: projectId, owner: req.user.id, isDeleted: false });
    if (!project) {
        res.status(404);
        throw new Error('Project not found');
    }

    const deployment = await Deployment.create({
        projectId: project._id,
        userId: req.user.id,
        branch: project.branch,
        status: 'queued',
        startedAt: new Date()
    });

    const queueResult = await enqueueDeployment({
        type: 'deploy',
        deploymentId: String(deployment._id),
        projectId: String(project._id),
        repoUrl: project.repoUrl,
        branch: project.branch,
        buildCommand: project.installCommand,
        startCommand: project.startCommand
    });

    if (!queueResult.queued) {
        const io = req.app.get('io');
        executeDeployment(deployment._id, io).catch(console.error);
    }

    res.status(202).json({
        success: true,
        deploymentId: deployment._id,
        queued: queueResult.queued,
        message: 'Deployment triggered successfully.'
    });
});

// @desc    Replay chunked deployment logs from a sequence offset
// @route   GET /api/deployments/:id/logs?afterSeq=0&limit=500
exports.getDeploymentLogs = asyncHandler(async (req, res) => {
    const deployment = await Deployment.findById(req.params.id).select(
        'projectId userId status logs port startedAt completedAt buildDuration errorMessage'
    );
    if (!deployment || !(await canAccessDeployment(req.user.id, deployment))) {
        res.status(404);
        throw new Error('Deployment not found');
    }

    const afterSeq = Math.max(0, parseInt(req.query.afterSeq, 10) || 0);
    const limit = Math.min(1000, Math.max(1, parseInt(req.query.limit, 10) || 500));

    let chunks = await DeploymentLog.find({
        deploymentId: deployment._id,
        seq: { $gt: afterSeq }
    })
        .sort({ seq: 1 })
        .limit(limit)
        .lean();

    // Legacy fallback if DeploymentLog has no records yet but Deployment.logs has entries
    if (chunks.length === 0 && afterSeq === 0 && Array.isArray(deployment.logs) && deployment.logs.length > 0) {
        chunks = deployment.logs.slice(0, limit).map((line, idx) => ({
            seq: idx + 1,
            stream: /\[ERROR\]/i.test(line) ? 'stderr' : 'stdout',
            text: redactText(line),
            timestamp: new Date()
        }));
    }

    const lastSeq = chunks.length > 0 ? chunks[chunks.length - 1].seq : afterSeq;
    const liveUrl = deployment.port ? `http://localhost:${deployment.port}` : null;

    res.status(200).json({
        success: true,
        projectId: deployment.projectId,
        status: deployment.status,
        url: liveUrl,
        startedAt: deployment.startedAt || null,
        finishedAt: deployment.completedAt || null,
        buildDuration: deployment.buildDuration || null,
        error: deployment.errorMessage || null,
        lastSeq,
        data: chunks
    });
});

// @desc    Get deployment status
// @route   GET /api/deployments/:id
exports.getDeploymentStatus = asyncHandler(async (req, res) => {
    const deployment = await Deployment.findOne({ _id: req.params.id, userId: req.user.id });

    if (!deployment) {
        res.status(404);
        throw new Error('Deployment not found');
    }

    res.status(200).json({
        success: true,
        data: deployment
    });
});

// @desc    Stop an active deployment
// @route   POST /api/deployments/:id/stop
exports.stopActiveDeployment = asyncHandler(async (req, res) => {
    const deploymentId = req.params.id;

    const deployment = await Deployment.findOne({ _id: deploymentId, userId: req.user.id });
    if (!deployment) {
        res.status(404);
        throw new Error('Deployment not found');
    }

    if (!['queued', 'building', 'running', 'rolling_back'].includes(deployment.status)) {
        return res.status(200).json({
            success: true,
            message: `Deployment is already ${deployment.status}`
        });
    }

    await stopDeployment(deploymentId);

    res.status(200).json({
        success: true,
        message: 'Deployment stopped successfully'
    });
});

// @desc    Analyze deployment logs with structured Gemini -> Mistral -> Cohere fallback
// @route   POST /api/deployments/:id/analyze
exports.analyzeDeployment = asyncHandler(async (req, res) => {
    const deployment = await Deployment.findById(req.params.id);

    if (!deployment || !(await canAccessDeployment(req.user.id, deployment))) {
        res.status(404);
        throw new Error('Deployment not found');
    }

    const force = req.query.force === 'true' || req.body?.force === true;
    if (
        !force &&
        deployment.aiAnalysis?.result &&
        deployment.aiAnalysis.result.summary
    ) {
        return res.status(200).json({
            success: true,
            cached: true,
            data: deployment.aiAnalysis.result
        });
    }

    const chunks = await DeploymentLog.find({ deploymentId: deployment._id })
        .sort({ seq: 1 })
        .limit(5000)
        .lean();

    const project = await Project.findById(deployment.projectId).select('envVars');
    const secrets = [];
    if (Array.isArray(project?.envVars)) {
        for (const env of project.envVars) {
            const val = decrypt(env.encryptedValue, env.iv);
            if (val) secrets.push(val);
        }
    }

    const rawLogs = chunks.length > 0
        ? chunks.map((c) => `[${c.stream.toUpperCase()}] ${c.text}`)
        : Array.isArray(deployment.logs)
        ? deployment.logs
        : [];

    if (rawLogs.length === 0) {
        return res.status(400).json({
            success: false,
            message: 'No logs found for this deployment'
        });
    }

    try {
        const result = await analyzeBuildLogs(rawLogs, secrets);
        deployment.aiAnalysis = {
            provider: result.provider,
            result,
            analyzedAt: new Date()
        };
        await deployment.save();

        return res.status(200).json({
            success: true,
            cached: false,
            data: result
        });
    } catch (err) {
        if (err instanceof AIUnavailableError || err.statusCode === 503) {
            return res.status(503).json({
                success: false,
                message: 'AI analysis unavailable',
                details: err.details || []
            });
        }
        throw err;
    }
});

// @desc    Analyze deployment logs with AI (cached per deploymentId unless follow-up/force)
// @route   POST /api/deployments/:id/analyze-logs
exports.analyzeLogs = asyncHandler(async (req, res) => {
    const deployment = await Deployment.findOne({ _id: req.params.id, userId: req.user.id });

    if (!deployment) {
        res.status(404);
        throw new Error('Deployment not found');
    }

    const provider = req.body.provider || 'mistral';
    const question = req.body.question || '';
    const forceRefresh = Boolean(req.body.forceRefresh);

    if (!question.trim() && !forceRefresh && deployment.aiAnalysis?.result) {
        return res.status(200).json({
            success: true,
            cached: true,
            data: deployment.aiAnalysis.result
        });
    }

    const safeLogs = await loadRedactedDeploymentLogs(deployment);
    if (safeLogs.length === 0) {
        res.status(400);
        throw new Error('No logs found for this deployment');
    }

    const { analyzeLogsWithAI } = require('../services/logAnalysisService');
    const analysisResult = await analyzeLogsWithAI(safeLogs, provider, question);

    if (!question.trim() && analysisResult && !analysisResult.rawOutput) {
        deployment.aiAnalysis = {
            provider,
            result: analysisResult,
            analyzedAt: new Date()
        };
        await deployment.save();
    }

    res.status(200).json({
        success: true,
        cached: false,
        data: analysisResult
    });
});

// @desc    Stream AI analysis of deployment logs (SSE)
// @route   POST /api/deployments/:id/analyze/stream
// @access  Private
exports.analyzeLogsStream = async (req, res) => {
    try {
        const deployment = await Deployment.findOne({ _id: req.params.id, userId: req.user.id });

        if (!deployment) {
            return res.status(404).json({ message: 'Deployment not found' });
        }

        const safeLogs = await loadRedactedDeploymentLogs(deployment);
        if (safeLogs.length === 0) {
            return res.status(400).json({ message: 'No logs found for this deployment' });
        }

        const provider = req.body.provider || 'mistral';
        const question = req.body.question || '';

        res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            Connection: 'keep-alive',
        });

        const { analyzeLogsWithAI } = require('../services/logAnalysisService');
        res.write(`data: ${JSON.stringify({ text: `[AI model: ${String(provider).toUpperCase()}]\n\n` })}\n\n`);

        const result = await analyzeLogsWithAI(safeLogs, provider, question);
        const text = formatAiResult(result);
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
        res.write('data: [DONE]\n\n');
        res.end();
    } catch (error) {
        console.error('AI Global Error:', error);
        if (!res.headersSent) {
            res.status(500).json({ message: 'Internal Server Error' });
        } else {
            res.write(`data: ${JSON.stringify({ text: '\n\n### AI Analysis Failed\nPlease retry or switch models.' })}\n\n`);
            res.write('data: [DONE]\n\n');
            res.end();
        }
    }
};
