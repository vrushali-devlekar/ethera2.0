import React, { useRef, useLayoutEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Grid3X3,
  Zap,
  Layers,
  BarChart2,
  Settings,
  Users,
  PanelLeft,
  Plug,
  Monitor,
  ArrowUpRight,
} from "lucide-react";
import { motion } from "framer-motion";
import etheraLogo from "../../assets/ethera-logo.png";

const MenuItem = ({ icon: Icon, label, to, isCollapsed }) => {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => `
        group relative flex items-center justify-between px-4 py-3  transition-all duration-200 font-studio
        ${
          isActive
            ? "bg-[#CFA5F5] text-[#121214] font-semibold"
            : "text-[#A1A1AA] hover:text-white hover:bg-white/[0.03]"
        }
        ${isCollapsed ? "justify-center px-0" : ""}
      `}
    >
      {({ isActive }) => (
        <>
          <div className={`flex items-center gap-3 ${isCollapsed ? "justify-center" : ""}`}>
            <Icon size={16} strokeWidth={isActive ? 2.2 : 1.6} />
            {!isCollapsed && (
              <span className="text-[12px] uppercase tracking-[0.08em]">{label}</span>
            )}
          </div>

          {!isCollapsed && (
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
                isActive
                  ? "bg-[#111113] text-white"
                  : "border border-white/15 text-[#71717A] group-hover:border-white/40 group-hover:text-white"
              }`}
            >
              <ArrowUpRight size={10} />
            </span>
          )}

          {isCollapsed && (
            <div className="absolute left-full ml-3 px-2.5 py-1 bg-[#F4F4F6] text-[#111113] text-[10px] font-semibold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 border border-black/10">
              {label}
            </div>
          )}
        </>
      )}
    </NavLink>
  );
};

const Sidebar = ({ isCollapsed, toggleSidebar, navMode, toggleNavMode }) => {
  const location = useLocation();
  const navScrollRef = useRef(null);

  useLayoutEffect(() => {
    const el = navScrollRef.current;
    if (!el) return;
    const saved = sessionStorage.getItem("ethera_sidebar_scroll");
    if (saved !== null) {
      el.scrollTop = Number(saved);
    }
  }, [location.pathname]);

  if (navMode === "dock") return null;

  const topItems = [
    { icon: LayoutDashboard, label: "Overview", to: "/dashboard" },
    { icon: Grid3X3, label: "Applications", to: "/applications" },
    { icon: Zap, label: "Deployments", to: "/deploy" },
    { icon: Layers, label: "Environments", to: "/environments" },
    { icon: BarChart2, label: "Metrics", to: "/metrics" },
  ];

  const bottomItems = [
    { icon: Users, label: "Members", to: "/members" },
    { icon: Plug, label: "Integrations", to: "/integrations" },
    { icon: Settings, label: "Settings", to: "/settings" },
  ];

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 80 : 256 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="fixed left-0 top-0 h-screen z-50 bg-[#111113] border-l border-r border-white/[0.08] hidden md:flex flex-col font-studio"
    >
      {/* Top Brand Cell */}
      <div
        className={`h-16 flex items-center  px-5 ${
          isCollapsed ? "justify-center" : "justify-between"
        }`}
      >
        <NavLink
          to="/dashboard"
          className="inline-flex items-center gap-2.5 text-[18px] font-bold tracking-[0.06em] uppercase text-white hover:text-[#CFA5F5] transition-colors"
        >
          <img src={etheraLogo} alt="Ethera" className="w-6 h-6 object-contain shrink-0" />
          {!isCollapsed && <span>ETHERA</span>}
        </NavLink>
        {!isCollapsed && (
          <span className="text-[9px] font-studio font-semibold uppercase tracking-[0.18em] text-[#CFA5F5]">
            /LIVE
          </span>
        )}
      </div>

      {/* Nav Scroll Area */}
      <div
        ref={navScrollRef}
        onScroll={(e) =>
          sessionStorage.setItem("ethera_sidebar_scroll", String(e.currentTarget.scrollTop))
        }
        className="flex-1 overflow-y-auto"
      >
        <div>
          {!isCollapsed && (
            <div className="px-4 py-2.5  flex items-center justify-between">
              <span className="text-[10px] font-studio font-semibold text-[#71717A] uppercase tracking-[0.18em]">
                /WORKSPACE
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#CFA5F5]" />
            </div>
          )}
          <div>
            {topItems.map((item) => (
              <MenuItem key={item.to} {...item} isCollapsed={isCollapsed} />
            ))}
          </div>
        </div>

        <div className="mt-4">
          {!isCollapsed && (
            <div className="px-4 py-2.5 ">
              <span className="text-[10px] font-mono text-[#71717A] uppercase tracking-[0.18em]">
                /ACCOUNT
              </span>
            </div>
          )}
          <div>
            {bottomItems.map((item) => (
              <MenuItem key={item.to} {...item} isCollapsed={isCollapsed} />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="">
        <button
          onClick={toggleNavMode}
          className={`w-full flex items-center gap-3 px-4 py-3.5  text-[#A1A1AA] hover:text-white hover:bg-white/[0.03] transition-colors ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <Monitor size={15} />
          {!isCollapsed && (
            <span className="text-[11px] uppercase tracking-[0.12em]">Switch to Dock</span>
          )}
        </button>

        <button
          onClick={toggleSidebar}
          className={`w-full flex items-center gap-3 px-4 py-3.5 text-[#A1A1AA] hover:text-white hover:bg-white/[0.03] transition-colors ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <PanelLeft size={15} className={isCollapsed ? "rotate-180" : ""} />
          {!isCollapsed && (
            <span className="text-[11px] uppercase tracking-[0.12em]">Collapse Rail</span>
          )}
        </button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
