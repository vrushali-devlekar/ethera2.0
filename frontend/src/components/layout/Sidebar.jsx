import React, { useRef, useLayoutEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Grid3X3, Zap, Layers, BarChart2,
  Settings, Users,
  PanelLeft, Plug, Monitor
} from "lucide-react";
import { motion } from "framer-motion";

const MenuItem = ({ icon: Icon, label, to, isCollapsed }) => {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => `
        group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-300 font-studio
        ${isActive
          ? "bg-[#CFA5F5] text-[#121214] font-semibold shadow-lg"
          : "text-[#A1A1AA] hover:text-white hover:bg-white/[0.04]"
        }
        ${isCollapsed ? "justify-center px-0 w-[44px] h-[44px] mx-auto" : ""}
      `}
    >
      {({ isActive }) => (
        <>
          <Icon size={18} strokeWidth={isActive ? 2.2 : 1.5} />
          {!isCollapsed && <span className="text-[13.5px] tracking-tight">{label}</span>}

          {isCollapsed && (
            <div className="absolute left-full ml-4 px-2 py-1 bg-white text-black text-[10px] font-bold rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 shadow-xl">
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
      animate={{ width: isCollapsed ? 92 : 260 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="fixed left-0 top-0 h-screen z-50 bg-[#0E0E10] border-r border-white/[0.06] hidden md:flex flex-col font-studio"
    >
      {/* Brand */}
      <div className={`h-20 flex items-center px-6 ${isCollapsed ? "justify-center" : ""}`}>
        <NavLink to="/dashboard" className="text-[20px] font-semibold tracking-tight text-white hover:text-[#CFA5F5] transition-colors">
          {isCollapsed ? "e" : "ethera"}
        </NavLink>
      </div>

      {/* Nav */}
      <div
        ref={navScrollRef}
        onScroll={(e) => sessionStorage.setItem("ethera_sidebar_scroll", String(e.currentTarget.scrollTop))}
        className="flex-1 overflow-y-auto px-4 py-2 space-y-8"
      >
        <div>
          {!isCollapsed && <h3 className="px-4 text-[10px] text-[#3f3f46] uppercase mb-4">Workspace</h3>}
          <div className="space-y-1">
            {topItems.map((item) => (
              <MenuItem key={item.to} {...item} isCollapsed={isCollapsed} />
            ))}
          </div>
        </div>

        <div>
          {!isCollapsed && <h3 className="px-4 text-[10px] text-[#3f3f46] uppercase mb-4">Account</h3>}
          <div className="space-y-1">
            {bottomItems.map((item) => (
              <MenuItem key={item.to} {...item} isCollapsed={isCollapsed} />
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 space-y-2 border-t border-white/[0.05]">

        <button
          onClick={toggleNavMode}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-[#71717a] hover:text-white hover:bg-white/[0.03]
            ${isCollapsed ? "justify-center w-[48px] h-[48px] mx-auto" : ""}
          `}
        >
          <Monitor size={18} />
          {!isCollapsed && <span>Switch to Dock</span>}
        </button>

        <button
          onClick={toggleSidebar}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-[#71717a] hover:text-white hover:bg-white/[0.03]
            ${isCollapsed ? "justify-center w-[48px] h-[48px] mx-auto" : ""}
          `}
        >
          <PanelLeft size={18} className={`${isCollapsed ? "rotate-180" : ""}`} />
          {!isCollapsed && <span>Collapse Sidebar</span>}
        </button>

      </div>
    </motion.aside>
  );
};

export default Sidebar;
