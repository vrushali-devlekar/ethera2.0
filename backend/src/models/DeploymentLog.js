const mongoose = require('mongoose');

const deploymentLogSchema = new mongoose.Schema(
  {
    deploymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Deployment',
      required: true,
      index: true,
    },
    seq: {
      type: Number,
      required: true,
    },
    stream: {
      type: String,
      enum: ['stdout', 'stderr', 'system'],
      default: 'stdout',
    },
    text: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

deploymentLogSchema.index({ deploymentId: 1, seq: 1 }, { unique: true });

const DeploymentLog = mongoose.model('DeploymentLog', deploymentLogSchema);
module.exports = DeploymentLog;
