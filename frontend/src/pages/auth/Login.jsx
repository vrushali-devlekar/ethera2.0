import { useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { githubAuthUrl } from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import etheraLogo from "../../assets/ethera-logo.png";

const IS_DEMO_ENABLED = import.meta.env.VITE_DEMO_MODE === "true";

const ERROR_MESSAGES = {
  github_auth_failed: "GitHub authentication failed. Please try again.",
  AuthenticationFailed: "Authentication failed. Please try again.",
};

const Login = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithDemo } = useAuth();

  const error = useMemo(() => {
    const raw = searchParams.get("error");
    if (!raw) return "";
    return ERROR_MESSAGES[raw] || raw.replace(/_/g, " ");
  }, [searchParams]);

  const handleGithubLogin = () => {
    window.location.href = githubAuthUrl;
  };

  const handleDummyLogin = () => {
    loginWithDemo();
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#0E0E10] flex flex-col items-center justify-center p-4 font-studio select-none">
      {/* Brand Wordmark */}
      <Link
        to="/"
        className="mb-8 inline-flex items-center gap-2.5 text-2xl font-semibold tracking-tight text-white hover:text-[#CFA5F5] transition-colors"
      >
        <img src={etheraLogo} alt="Ethera" className="w-8 h-8 object-contain" />
        <span>ethera</span>
      </Link>

      {/* Sleek Dark Charcoal + Lavender Auth Card */}
      <div className="w-full max-w-[390px] bg-[#18181B] border border-white/[0.08] rounded-[24px] p-8 shadow-2xl">
        <div className="mb-7 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#CFA5F5]/10 border border-[#CFA5F5]/25 text-[11px] font-medium text-[#CFA5F5] mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#CFA5F5]" />
            <span>GitHub Workspace Auth</span>
          </div>
          <h1 className="text-[22px] font-semibold text-white mb-1.5 tracking-tight">
            Sign in to Ethera
          </h1>
          <p className="text-[13px] text-[#A1A1AA]">
            Connect with GitHub to deploy and manage your repositories.
          </p>
        </div>

        {error && (
          <div className="mb-5 text-[#ef4444] text-[12.5px] p-3 rounded-xl bg-[#ef4444]/10 border border-[#ef4444]/25 font-medium text-center">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleGithubLogin}
          className="w-full h-11 rounded-full bg-[#CFA5F5] hover:bg-[#c08ef0] text-[#121214] text-[13.5px] font-semibold flex items-center justify-center gap-2.5 transition-colors shadow-lg cursor-pointer"
        >
          <svg height="17" width="17" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
          </svg>
          <span>Continue with GitHub</span>
          <ArrowRight size={14} />
        </button>

        {IS_DEMO_ENABLED && (
          <div className="mt-4 pt-4 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={handleDummyLogin}
              className="w-full h-10 rounded-full bg-[#242429] hover:bg-[#2d2d34] border border-white/[0.1] text-white text-[12.5px] font-medium transition-colors cursor-pointer"
            >
              Dummy Login (Instant Demo)
            </button>
          </div>
        )}
      </div>

      <p className="mt-6 text-center text-[11.5px] text-[#71717A]">
        OAuth scopes: <span className="text-[#A1A1AA]">read:user · user:email · repo</span>
      </p>
    </div>
  );
};

export default Login;
