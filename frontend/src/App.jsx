import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";

import Landing from "./pages/public/Landing";
import Login from "./pages/auth/Login";
import AuthCallback from "./pages/auth/AuthCallback";
import Dashboard from "./pages/main_dashboard/Dashboard";
import Deployments from "./pages/project_view/Deployments";
import Overview from "./pages/project_view/Overview";
import Metrics from "./pages/project_view/Metrics";
import Settings from "./pages/project_view/Settings";
import Environments from "./pages/project_view/Environments";
import DeploymentLogsPage from "./pages/project_view/Terminal";
import NewProjectPage from "./pages/main_dashboard/NewProject";
import Account from "./pages/main_dashboard/Account";
import Members from "./pages/main_dashboard/Members";
import Integrations from "./pages/main_dashboard/Integrations";
import Docs from "./pages/Extra/Docs";
import ErrorBoundary from "./components/ui/ErrorBoundary";

import "./App.css";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Landing />, // Public Landing Page
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Navigate to="/login" replace />,
  },
  {
    path: "/auth/callback",
    element: <AuthCallback />,
  },
  {
    path: "/auth/success",
    element: <AuthCallback />,
  },
  {
    path: "/dashboard",
    element: <Dashboard />
  },
  {
    path: "/projects/new",
    element: <NewProjectPage />
  },
  {
    path: "/deploy",
    element: <Deployments />
  },
  {
    path: "/deploy/logs/:deploymentId",
    element: <DeploymentLogsPage />
  },
  {
    path: "/applications",
    element: <Overview />
  },
  {
    path: "/environments",
    element: <Environments />
  },
  {
    path: "/metrics",
    element: <Metrics />
  },
  {
    path: "/settings",
    element: <Settings />
  },
  {
    path: "/account",
    element: <Account />
  },
  {
    path: "/members",
    element: <Members />
  },
  {
    path: "/integrations",
    element: <Integrations />
  },
  {
    path: "/documentation",
    element: <Docs />
  },
  {
    path: "*",
    element: <Navigate to="/" />, // 404 handling - redirect to landing
  }
]);

const App = () => {
  return (
    <ErrorBoundary fallbackTitle="Workspace encountered an unexpected error">
      <RouterProvider router={router} />
    </ErrorBoundary>
  );
};

export default App;
