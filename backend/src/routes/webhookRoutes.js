const crypto = require('crypto');
const express = require('express');
const Project = require('../models/Project');
const Deployment = require('../models/Deployment');
const { enqueueDeployment } = require('../queues/deploymentQueue');
const { executeDeployment } = require('../services/deploymentService');

const router = express.Router();

const verifyGithubSignature = (secret, rawBody, signatureHeader) => {
  if (!secret || !signatureHeader || !rawBody) return false;
  const expected = `sha256=${crypto
    .createHmac('sha256', String(secret))
    .update(rawBody)
    .digest('hex')}`;

  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(signatureHeader), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};

// POST /api/webhooks/github/:projectId
router.post(
  '/github/:projectId',
  express.raw({ type: 'application/json', limit: '1mb' }),
  async (req, res) => {
    try {
      const project = await Project.findOne({
        _id: req.params.projectId,
        isDeleted: { $ne: true },
      });
      if (!project) {
        return res.status(404).json({ success: false, message: 'Project not found' });
      }

      const secret = project.webhookSecret || process.env.GITHUB_WEBHOOK_SECRET;
      const sig = req.headers['x-hub-signature-256'];
      const rawBody = Buffer.isBuffer(req.body)
        ? req.body
        : Buffer.from(JSON.stringify(req.body || {}), 'utf8');

      if (!verifyGithubSignature(secret, rawBody, sig)) {
        return res.status(401).json({ success: false, message: 'Invalid webhook signature' });
      }

      const event = req.headers['x-github-event'];
      if (event === 'ping') {
        return res.status(200).json({ success: true, message: 'pong' });
      }
      if (event !== 'push') {
        return res.status(202).json({ success: true, ignored: true, event });
      }

      const payload = JSON.parse(rawBody.toString('utf8') || '{}');
      const pushedRef = String(payload.ref || '');
      const targetBranch = project.branch || 'main';
      if (pushedRef && pushedRef !== `refs/heads/${targetBranch}`) {
        return res.status(202).json({ success: true, ignored: true, ref: pushedRef });
      }

      const deployment = await Deployment.create({
        projectId: project._id,
        userId: project.owner,
        branch: targetBranch,
        commitHash: payload.after || undefined,
        triggeredBy: 'webhook',
        status: 'queued',
        startedAt: new Date(),
      });

      const queueResult = await enqueueDeployment({
        type: 'deploy',
        deploymentId: String(deployment._id),
        projectId: String(project._id),
        repoUrl: project.repoUrl,
        branch: targetBranch,
        buildCommand: project.installCommand,
        startCommand: project.startCommand,
      });

      if (!queueResult.queued) {
        const io = req.app.get('io');
        executeDeployment(deployment._id, io).catch(console.error);
      }

      return res.status(202).json({
        success: true,
        deploymentId: deployment._id,
        queued: queueResult.queued,
      });
    } catch (err) {
      console.error('[webhook] Error:', err.message);
      return res.status(500).json({ success: false, message: 'Webhook processing failed' });
    }
  }
);

module.exports = { webhookRouter: router, verifyGithubSignature };
