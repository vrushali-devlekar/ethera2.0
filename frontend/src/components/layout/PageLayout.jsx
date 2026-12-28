import React from "react";

export const PageShell = ({ children }) => (
  <div className="flex-1 overflow-y-auto bg-[#111113] font-studio" style={{ scrollbarWidth: "none" }}>
    <div className="px-4 py-5 sm:px-6 sm:py-6 lg:px-8 max-w-[1400px] mx-auto pb-24 md:pb-14">
      {children}
    </div>
  </div>
);

export const PageHeader = ({ title, subtitle, children }) => (
  <div className="grid grid-cols-1 lg:grid-cols-12  bg-[#141416] mb-6">
    <div className="lg:col-span-4 p-5 sm:p-6 border-b lg:border-b-0 lg: flex flex-col justify-between">
      <span className="text-[10px] font-studio font-semibold uppercase tracking-[0.2em] text-[#CFA5F5] mb-2">
        /MODULE
      </span>
      <h1 className="text-2xl sm:text-[26px] font-bold tracking-[-0.02em] text-white leading-none uppercase">
        {title}
      </h1>
    </div>

    <div className="lg:col-span-5 p-5 sm:p-6 border-b lg:border-b-0 lg: flex items-center">
      {subtitle && (
        <p className="text-[13px] text-[#A1A1AA] leading-relaxed">{subtitle}</p>
      )}
    </div>

    <div className="lg:col-span-3 p-5 sm:p-6 bg-[#F4F4F6] text-[#111113] flex items-center justify-start lg:justify-end gap-2.5 flex-wrap">
      {children ? (
        children
      ) : (
        <span className="text-[10px] font-studio uppercase tracking-[0.18em] text-[#52525B]">
          ETHERA // READY
        </span>
      )}
    </div>
  </div>
);

/* Architectural Swiss Grid Card */
export const Card = ({ children, className = "", onClick }) => (
  <div
    onClick={onClick}
    className={`
      bg-[#141416]  rounded-none
      transition-colors duration-200
      ${onClick ? "cursor-pointer hover:bg-[#19191C] hover:border-white/[0.24]" : ""}
      ${className}
    `}
  >
    {children}
  </div>
);

export const CardHeader = ({ icon: Icon, title, children }) => (
  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between px-5 py-4  bg-[#111113]">
    <div className="flex items-center gap-3">
      {Icon && (
        <div className="w-7 h-7 rounded-full border border-white/[0.16] flex items-center justify-center shrink-0">
          <Icon size={13} className="text-white" />
        </div>
      )}
      <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-white">
        {title}
      </p>
    </div>
    {children && <div className="flex items-center gap-2.5 flex-wrap">{children}</div>}
  </div>
);

export const CardBody = ({ children, className = "" }) => (
  <div className={`p-5 sm:p-6 ${className}`}>{children}</div>
);

export const SectionLabel = ({ children }) => (
  <p className="text-[10px] font-studio text-[#71717A] uppercase tracking-[0.2em] select-none mb-3">
    /{children}
  </p>
);

export const TableHead = ({ cols }) => (
  <thead>
    <tr className=" bg-[#111113]">
      {cols.map((c) => (
        <th
          key={c}
          className="px-5 py-3 text-left text-[10px] font-studio font-semibold text-[#71717A] uppercase tracking-[0.18em]"
        >
          {c}
        </th>
      ))}
    </tr>
  </thead>
);

export const EmptyState = ({ icon: Icon, title, subtitle, children }) => (
  <div className="flex flex-col items-center justify-center py-20 px-8 text-center border border-dashed border-white/[0.14] bg-[#111113]">
    {Icon && (
      <div className="w-16 h-16 rounded-full border border-dashed border-white/[0.25] flex items-center justify-center mb-6">
        <Icon size={22} className="text-white" />
      </div>
    )}
    <p className="text-[15px] font-semibold uppercase tracking-[0.06em] text-white mb-2">
      {title}
    </p>
    {subtitle && (
      <p className="text-[13px] text-[#A1A1AA] mb-7 max-w-sm leading-relaxed">{subtitle}</p>
    )}
    {children}
  </div>
);

export const AlertBanner = ({ type = "success", children }) => {
  const styles = {
    success: "bg-[#141416] border-[#4ADE80]/40 text-[#4ADE80]",
    error: "bg-[#141416] border-[#FF4D4D]/50 text-[#FF4D4D]",
    warning: "bg-[#141416] border-amber-400/40 text-amber-300",
    info: "bg-[#F4F4F6] border-black/15 text-[#111113]",
  };
  return (
    <div
      className={`px-5 py-3.5 border text-[12px] font-medium flex items-center gap-3 mb-5 ${styles[type]}`}
    >
      {children}
    </div>
  );
};

export const Badge = ({ children, className = "" }) => (
  <span
    className={`px-3 py-1 rounded-full border border-white/[0.16] bg-[#111113] text-[10px] font-studio uppercase tracking-[0.12em] text-[#D4D4D8] ${className}`}
  >
    {children}
  </span>
);
