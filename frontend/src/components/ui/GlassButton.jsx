import React from "react";

const GlassButton = ({
  children,
  variant = "primary",
  className = "",
  onClick,
  disabled = false,
  type = "button",
  ...props
}) => {
  const base =
    "relative inline-flex items-center justify-center gap-2 px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.06em] rounded-full transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed select-none font-studio";

  const variants = {
    primary:
      "bg-[#CFA5F5] text-[#121214] hover:bg-[#c08ef0] active:scale-[0.98]",
    secondary:
      "bg-[#18181B] text-white border border-white/15 hover:bg-white hover:text-[#111113] active:scale-[0.98]",
    danger:
      "bg-transparent text-[#ef4444] border border-[#ef4444]/35 hover:bg-[#ef4444]/10 active:scale-[0.98]",
    ghost:
      "bg-transparent text-[#A1A1AA] hover:text-white hover:bg-white/[0.06] active:scale-[0.98]",
    outline:
      "bg-transparent text-white border border-white/15 hover:bg-white/[0.06] active:scale-[0.98]",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default GlassButton;