import axios from 'axios';

const rawUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const API_BASE_URL = rawUrl.endsWith('/api') ? rawUrl : `${rawUrl.replace(/\/$/, '')}/api`;

export const buildApiUrl = (path = '') => {
  const normalizedPath = String(path || '');
  return `${API_BASE_URL}${normalizedPath.startsWith('/') ? normalizedPath : `/${normalizedPath}`}`;
};

/** Socket.IO server origin (no /api suffix). */
export const SOCKET_ORIGIN =
  import.meta.env.VITE_SOCKET_URL ||
  API_BASE_URL.replace(/\/api\/?$/, '') ||
  'http://localhost:4000';

/** Full URL for browser redirect (GitHub OAuth). */
export const githubAuthUrl = `${API_BASE_URL}/auth/github`;

export const TOKEN_STORAGE_KEY = 'ethera_token';
export const DEMO_TOKEN = 'demo-ethera-token';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// JWT INTERCEPTOR — Automatically attaches
// the Bearer token from localStorage to
// every outgoing request.
// ==========================================
const buildDemoResponse = (config) => {
  const url = String(config.url || '');
  const now = new Date().toISOString();
  const demoProjects = [
    { _id: 'demo-p1', id: 'demo-p1', name: 'ethera-core-api', repoName: 'ethera/core-api', repoUrl: 'https://github.com/vrushali-devlekar/ethera2.0', status: 'RUNNING', branch: 'main', framework: 'nodejs', installCommand: 'npm install', startCommand: 'npm start', createdAt: now },
    { _id: 'demo-p2', id: 'demo-p2', name: 'auth-service-v2', repoName: 'ethera/auth-v2', repoUrl: 'https://github.com/vrushali-devlekar/ethera2.0', status: 'RUNNING', branch: 'main', framework: 'nodejs', installCommand: 'npm install', startCommand: 'npm start', createdAt: now },
    { _id: 'demo-p3', id: 'demo-p3', name: 'frontend-dashboard', repoName: 'ethera/dashboard', repoUrl: 'https://github.com/vrushali-devlekar/ethera2.0', status: 'BUILDING', branch: 'feat/ungrid', framework: 'vite', installCommand: 'npm install', startCommand: 'npm run build', createdAt: now },
  ];
  let payload = { success: true, data: [] };

  if (url.startsWith('/auth/me')) {
    payload = { success: true, user: { id: 'demo-1', name: 'Ethera Demo', email: 'demo@ethera.dev', avatar: 'pf5.jpeg' } };
  } else if (url.startsWith('/projects/repos')) {
    payload = {
      success: true,
      count: 2,
      repos: [
        { id: 101, name: 'ethera2.0', fullName: 'vrushali-devlekar/ethera2.0', url: 'https://github.com/vrushali-devlekar/ethera2.0', defaultBranch: 'main', language: 'JavaScript', isPrivate: false },
        { id: 102, name: 'cloud-api-starter', fullName: 'vrushali-devlekar/cloud-api-starter', url: 'https://github.com/vrushali-devlekar/cloud-api-starter', defaultBranch: 'main', language: 'TypeScript', isPrivate: true },
      ],
    };
  } else if (url === '/projects' || url.startsWith('/projects?')) {
    payload = { success: true, data: demoProjects };
  } else if (url.startsWith('/projects/') && url.endsWith('/env')) {
    payload = { success: true, data: [{ key: 'NODE_ENV', masked: '***' }, { key: 'EDGE_REGION', masked: '***' }] };
  } else if (url.startsWith('/projects/') && url.includes('/integrations')) {
    payload = { success: true, data: [] };
  } else if (url.startsWith('/projects/')) {
    payload = { success: true, data: demoProjects[0] };
  } else if (url.startsWith('/deployments/') && url.includes('/analyze')) {
    payload = {
      success: true,
      cached: false,
      data: {
        summary: 'Build completed cleanly in demo mode; no runtime errors detected.',
        rootCause: 'No failing command found in demo logs.',
        fixSteps: [
          'Verify all environment variables are set in /environments.',
          'Trigger a fresh deployment after pushing new commits.',
        ],
        suggestedCommand: 'npm run build',
        confidence: 'high',
        provider: 'gemini',
      },
    };
  } else if (url.startsWith('/deployments/') && url.includes('/logs')) {
    payload = {
      success: true,
      status: 'running',
      lastSeq: 2,
      data: [
        { seq: 1, stream: 'system', text: '[SYSTEM] Demo deployment pipeline initialized', timestamp: now },
        { seq: 2, stream: 'stdout', text: '[STDOUT] Deployed cleanly across 24 edge regions.', timestamp: now },
      ],
    };
  } else if (url.startsWith('/deployments')) {
    payload = {
      success: true,
      data: [
        { _id: 'd1', id: 'd1', projectId: 'demo-p1', name: 'ethera-core-api', status: 'running', branch: 'main', version: 3, createdAt: now },
        { _id: 'd2', id: 'd2', projectId: 'demo-p2', name: 'auth-service-v2', status: 'running', branch: 'main', version: 2, createdAt: now },
      ],
    };
  } else if (url.startsWith('/workspace/metrics')) {
    payload = {
      success: true,
      data: {
        stats: { totalDeployments: '28', successRate: '99.99%', avgBuildTime: '12s', failedDeployments: '0' },
        heatmap: [4, 6, 5, 8, 7, 9, 6, 8, 9, 7, 8, 9],
        resourceBreakdown: [
          { name: 'API Services', value: 65 },
          { name: 'Edge Workers', value: 20 },
          { name: 'Static Apps', value: 15 },
        ],
        recentEvents: [
          { project: 'ethera-core-api', event: 'Deployment live', timestamp: now, status: 'Success' },
        ],
      },
    };
  } else if (url.startsWith('/workspace/environments')) {
    payload = {
      success: true,
      data: {
        environments: [
          { id: 'env-1', projectId: 'demo-p1', name: 'Production', project: 'ethera-core-api', branch: 'main', status: 'RUNNING', variables: 2 },
          { id: 'env-2', projectId: 'demo-p2', name: 'Production', project: 'auth-service-v2', branch: 'main', status: 'RUNNING', variables: 1 },
        ],
        envVars: [
          { projectId: 'demo-p1', projectName: 'ethera-core-api', branch: 'main', key: 'NODE_ENV', masked: '***' },
          { projectId: 'demo-p1', projectName: 'ethera-core-api', branch: 'main', key: 'EDGE_REGION', masked: '***' },
          { projectId: 'demo-p2', projectName: 'auth-service-v2', branch: 'main', key: 'JWT_SECRET', masked: '***' },
        ],
      },
    };
  } else if (url.startsWith('/workspace/members')) {
    payload = { success: true, data: [{ _id: 'm1', email: 'demo@ethera.dev', role: 'OWNER', status: 'ACTIVE' }] };
  }

  return Promise.resolve({ data: payload, status: 200, statusText: 'OK', headers: {}, config });
};

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token === DEMO_TOKEN) {
      config.adapter = () => buildDemoResponse(config);
    } else if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ==========================================
// RESPONSE INTERCEPTOR — Handles 401
// (expired/invalid token) globally.
// ==========================================
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (error.response && error.response.status === 401 && token !== DEMO_TOKEN) {
      // Token expired or invalid — clear and redirect
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      // Only redirect if not already on login/register/callback/landing
      const path = window.location.pathname;
      if (!['/login', '/register', '/auth/callback', '/auth/success', '/'].includes(path)) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const logout = () => api.post('/auth/logout');
export const getCurrentUser = () => api.get('/auth/me');
export const updateCurrentUser = (payload) => api.put('/auth/me', payload);

// PROJECT APIs
// ==========================================
export const getUserRepos = (search = '') =>
  api.get(`/projects/repos${search ? `?search=${search}` : ''}`);

export const getUserProjects = () => api.get('/projects');
export const getDashboardStats = () => api.get('/projects/stats');

export const createProject = (projectData) =>
  api.post('/projects', projectData);

export const getProjectById = (id) => api.get(`/projects/${id}`);

export const deleteProject = (id) => api.delete(`/projects/${id}`);

export const updateProject = (id, data) => api.put(`/projects/${id}`, data);

// ==========================================
// DEPLOYMENT APIs
// ==========================================
export const triggerDeployment = (projectId) =>
  api.post('/deployments', { projectId });

export const getDeploymentStatus = (deploymentId) =>
  api.get(`/deployments/${deploymentId}`);

export const getDeploymentLogs = (deploymentId, afterSeq = 0, limit = 500) =>
  api.get(`/deployments/${deploymentId}/logs`, {
    params: { afterSeq, limit },
  });

export const stopDeployment = (deploymentId) =>
  api.post(`/deployments/${deploymentId}/stop`);

export const analyzeDeploymentLogs = (deploymentId, logs) =>
  api.post(`/deployments/${deploymentId}/analyze-logs`, { logs });

export const analyzeDeployment = (deploymentId, { force = false } = {}) =>
  api.post(`/deployments/${deploymentId}/analyze${force ? '?force=true' : ''}`);

export const rollbackDeployment = (projectId, version) =>
  api.post(`/projects/${projectId}/rollback/${version}`);

// ==========================================
// ENVIRONMENT VARIABLE APIs (AES-256)
// ==========================================
export const getEnvVars = (projectId) =>
  api.get(`/projects/${projectId}/env`);

export const addEnvVar = (projectId, key, value) =>
  api.post(`/projects/${projectId}/env`, { key, value });

export const deleteEnvVar = (projectId, key) =>
  api.delete(`/projects/${projectId}/env/${key}`);

// ==========================================
// INTEGRATION APIs (Universal)
// ==========================================
export const getIntegrations = (projectId) =>
  api.get(`/projects/${projectId}/integrations`);

export const connectIntegration = (projectId, integrationData) =>
  api.post(`/projects/${projectId}/integrations`, integrationData);

export const disconnectIntegration = (projectId, integrationId) =>
  api.delete(`/projects/${projectId}/integrations/${integrationId}`);

// ==========================================
// WORKSPACE APIs
// ==========================================
export const getWorkspaceOverview = () => api.get('/workspace/overview');
export const getWorkspaceMetrics = () => api.get('/workspace/metrics');
export const getWorkspaceEnvironments = () => api.get('/workspace/environments');
export const getWorkspaceNotifications = () => api.get('/workspace/notifications');
export const getWorkspaceMembers = () => api.get('/workspace/members');
export const inviteWorkspaceMember = (payload) => api.post('/workspace/members/invite', payload);
export const searchWorkspace = (q) => api.get('/workspace/search', { params: { q } });

// Aliases to support existing React components
export const getProjects = getUserProjects;
export const getProject = getProjectById;
export const getGithubRepos = getUserRepos;
export const listDeployments = (projectId) =>
  api.get('/deployments', { params: { projectId } });
export const getDeployment = getDeploymentStatus;
export const stopDeploymentRequest = stopDeployment;
export const rollbackProject = rollbackDeployment;

export default api;
