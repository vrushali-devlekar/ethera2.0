import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import etheraLogo from "../../assets/ethera-logo.png";

export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();
  const initialTokenRef = useRef(searchParams.get("token"));
  const startedRef = useRef(false);

  useEffect(() => {
    const token = initialTokenRef.current || searchParams.get("token");

    if (!token) {
      navigate("/login?error=github_auth_failed", { replace: true });
      return undefined;
    }

    if (startedRef.current) {
      return undefined;
    }
    startedRef.current = true;

    // Remove token from browser URL bar immediately
    window.history.replaceState({}, document.title, "/auth/callback");

    (async () => {
      try {
        await loginWithToken(token);
        navigate("/dashboard", { replace: true });
      } catch {
        navigate("/login?error=github_auth_failed", { replace: true });
      }
    })();

    return undefined;
  }, [searchParams, navigate, loginWithToken]);

  return (
    <div className="min-h-screen bg-[#0E0E10] text-white font-studio flex flex-col items-center justify-center p-6">
      <div className="bg-[#18181B] border border-white/[0.08] rounded-[24px] px-8 py-7 flex flex-col items-center gap-4">
        <img src={etheraLogo} alt="Ethera" className="w-9 h-9 object-contain animate-pulse" />
        <p className="text-sm font-medium text-white">Completing GitHub sign-in…</p>
        <p className="text-xs text-[#A1A1AA]">Fetching your workspace profile</p>
      </div>
    </div>
  );
}
