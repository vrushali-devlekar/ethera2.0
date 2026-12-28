// routes/deploymentRoutes.js
const express = require('express');
const router = express.Router();
const {
    triggerDeployment,
    getDeploymentStatus,
    getDeploymentLogs,
    stopActiveDeployment,
    analyzeDeployment,
    analyzeLogs,
    analyzeLogsStream,
    listDeploymentsForProject,
    rollbackDeployment
} = require('../controllers/deploymentController');
const { protect } = require('../middlewares/authMiddleware');

// Sabhi deployment actions protected hone chahiye
router.use(protect);

router.get('/', listDeploymentsForProject);
router.post('/', triggerDeployment);
router.get('/:id', getDeploymentStatus);
router.get('/:id/logs', getDeploymentLogs);
router.post('/:id/stop', stopActiveDeployment);
router.post('/:id/analyze', analyzeDeployment);
router.post('/:id/analyze-logs', analyzeLogs);
router.post('/:id/analyze/stream', analyzeLogsStream);  // SSE streaming AI
router.post('/:id/rollback/:version', protect, rollbackDeployment);

module.exports = router;
