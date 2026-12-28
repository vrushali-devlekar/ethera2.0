import { useState } from "react";
import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Menu, X, Terminal, Activity, ShieldCheck, Globe, Cpu, Zap } from "lucide-react";
import etheraLogo from "../../assets/ethera-logo.png";
import { ParallaxMockup } from "./MotionPrimitives";

const STUDIO_EASE = [0.22, 1, 0.36, 1];

const HeroSection = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: "Features", href: "#features" },
    { label: "Workflow", href: "#how-it-works" },
    { label: "Showcase", href: "#showcase" },
    { label: "Deploy", href: "#ready-to-deploy" },
    { label: "Docs", to: "/documentation" },
  ];

  const partnerBadges = [
    { name: "GITHUB SYNC", icon: <Globe size={14} /> },
    { name: "EDGE NETWORK", icon: <Zap size={14} /> },
    { name: "42 NODES", icon: <Cpu size={14} /> },
    { name: "ZERO-DOWNTIME", icon: <Activity size={14} /> },
    { name: "ENTERPRISE SSL", icon: <ShieldCheck size={14} /> },
    { name: "INSTANT CLI", icon: <Terminal size={14} /> },
  ];

  return (
    <section id="hero" className="relative w-full bg-[#0E0E10] text-white font-studio overflow-hidden">
      {/* Subtle CSS Ambient Glow */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(60% 45% at 74% 18%, rgba(207, 165, 245, 0.11) 0%, rgba(39, 39, 42, 0.18) 45%, rgba(14, 14, 16, 0) 100%)",
        }}
      />

      {/* Top Announcement Bar */}
      <div className="relative z-10 w-full bg-[#09090B]/90 border-b border-white/[0.06] py-2 px-4">
        <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#A1A1AA]">
          <span className="text-[#D3A7F5] font-medium">Ethera 2.0</span>
          <span>is now available</span>
          <span className="text-white/20">·</span>
          <NavLink
            to="/documentation"
            className="text-white hover:text-[#D3A7F5] transition-colors inline-flex items-center gap-1 font-medium"
          >
            Read the release notes <ArrowRight size={11} />
          </NavLink>
        </div>
      </div>

      {/* Main Navigation */}
      <header className="relative z-40 w-full bg-[#0E0E10]/90 backdrop-blur-md sticky top-0 border-b border-white/[0.05]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 md:px-10 h-15 flex items-center justify-between">
          <NavLink to="/" className="inline-flex items-center gap-2.5 group">
            <img src={etheraLogo} alt="Ethera" className="w-7 h-7 object-contain" />
            <span className="text-[20px] font-semibold tracking-tight text-white group-hover:text-[#D3A7F5] transition-colors">
              ethera
            </span>
          </NavLink>

          <nav className="hidden md:flex items-center gap-7 text-[12.5px] font-medium text-[#A1A1AA]">
            {navItems.map((item) =>
              item.to ? (
                <NavLink key={item.label} to={item.to} className="hover:text-white transition-colors">
                  {item.label}
                </NavLink>
              ) : (
                <a key={item.label} href={item.href} className="hover:text-white transition-colors">
                  {item.label}
                </a>
              )
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <NavLink
              to="/login"
              className="px-3.5 py-1.5 text-[12.5px] font-medium text-[#D4D4D8] hover:text-white transition-colors"
            >
              Sign In
            </NavLink>
            <NavLink
              to="/register"
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1B1B1E] border border-white/[0.1] text-white text-[12.5px] font-medium hover:bg-[#D3A7F5] hover:text-[#121214] transition-colors"
            >
              <span>Get Started</span>
            </NavLink>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-white/[0.06]"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="md:hidden border-t border-white/[0.06] bg-[#161619] px-6 py-5 space-y-4">
            <div className="flex flex-col gap-3 text-sm text-[#D4D4D8]">
              {navItems.map((item) =>
                item.to ? (
                  <NavLink key={item.label} to={item.to} onClick={() => setMobileOpen(false)} className="py-1">
                    {item.label}
                  </NavLink>
                ) : (
                  <a key={item.label} href={item.href} onClick={() => setMobileOpen(false)} className="py-1">
                    {item.label}
                  </a>
                )
              )}
            </div>
            <div className="pt-3 border-t border-white/[0.06] flex items-center gap-3">
              <NavLink
                to="/login"
                className="flex-1 text-center py-2.5 rounded-full border border-white/15 text-xs font-medium text-white"
              >
                Sign In
              </NavLink>
              <NavLink
                to="/register"
                className="flex-1 text-center py-2.5 rounded-full bg-[#D3A7F5] text-[#121214] text-xs font-semibold"
              >
                Get Started
              </NavLink>
            </div>
          </div>
        )}
      </header>

      {/* Hero Editorial Content — tightened vertical rhythm above the fold */}
      <div className="relative z-10 max-w-[1200px] mx-auto px-5 sm:px-6 md:px-10 pt-7 md:pt-10 pb-10">
        {/* Eyebrow + Headline (0s entrance) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0, ease: STUDIO_EASE }}
        >
          <div className="inline-flex items-center gap-2 text-[11.5px] text-[#A1A1AA] mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D3A7F5]" />
            <span>Leading Cloud &amp; Edge Deployment Platform</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-[58px] lg:text-[64px] font-medium tracking-[-0.035em] leading-[1.04] text-white max-w-4xl mb-6">
            Your Complete <br />
            Deployment Platform
          </h1>
        </motion.div>

        {/* 2-Column Sub-row: Subtitle + CTAs (0.12s entrance) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12, ease: STUDIO_EASE }}
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-8"
        >
          <p className="text-[13.5px] sm:text-[14.5px] text-[#A1A1AA] leading-relaxed max-w-md">
            Ethera provides the developer tools and cloud infrastructure to build, scale, and secure a faster, more personalized web.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
            <div className="inline-flex items-center gap-2 text-xs text-[#D4D4D8]">
              <span className="w-2 h-2 rounded-full bg-[#4ADE80] animate-pulse" />
              <span className="font-medium">99.99% Uptime SLA</span>
            </div>

            <NavLink
              to="/register"
              className="inline-flex items-center gap-3 pl-2 pr-5 py-1.5 rounded-full bg-white text-[#121214] text-[12.5px] font-semibold hover:bg-[#D3A7F5] transition-colors shadow-lg"
            >
              <span className="w-7 h-7 rounded-full bg-[#121214] text-white flex items-center justify-center">
                <ArrowRight size={13} />
              </span>
              <span>Get Started Free</span>
            </NavLink>

            <NavLink
              to="/documentation"
              className="text-[12.5px] font-medium text-[#A1A1AA] hover:text-white transition-colors"
            >
              View Documentation
            </NavLink>
          </div>
        </motion.div>

        {/* Stepped Lavender Cutout Frame + Parallax Dashboard Mockup (0.22s entrance) */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.22, ease: STUDIO_EASE }}
          className="relative pt-1 pb-4"
        >
          <div className="relative rounded-[24px] bg-[#CFA5F5] px-4 sm:px-10 pt-8 pb-0 overflow-hidden">
            {/* Top-right stepped cutout notch into #0E0E10 */}
            <div className="hidden md:block absolute top-0 right-0 w-44 h-10 bg-[#0E0E10] rounded-bl-[24px]" />
            {/* Bottom-left stepped cutout notch into #0E0E10 */}
            <div className="hidden md:block absolute bottom-0 left-0 w-36 h-9 bg-[#0E0E10] rounded-tr-[24px]" />

            <ParallaxMockup className="relative z-10 max-w-3xl mx-auto">
              <div className="bg-[#141416] rounded-t-2xl border-t border-x border-white/15 shadow-[0_25px_70px_rgba(0,0,0,0.55)] overflow-hidden">
                {/* Browser Top Bar */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-[#1C1C20] border-b border-white/[0.07]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                  </div>
                  <div className="px-3 py-0.5 rounded-full bg-[#121214] text-[10px] font-mono text-[#A1A1AA] truncate max-w-[180px] sm:max-w-none">
                    ethera.dev / primary-global-cluster
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#4ADE80]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80]" />
                    Operational
                  </span>
                </div>

                {/* Inner Preview Content */}
                <div className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  <div className="md:col-span-7 space-y-2.5">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#CFA5F5]/15 text-[#CFA5F5] text-[10px] font-medium">
                      Primary Global Cluster · 30 Days
                    </span>
                    <div className="text-4xl sm:text-5xl font-semibold tracking-tight text-white">
                      99.99<span className="text-xl text-[#71717A]">%</span>
                    </div>
                    <p className="text-xs text-[#A1A1AA] leading-relaxed">
                      42 Compute Nodes · 2.4 Tbps Network · 12ms avg latency across 24 edge regions.
                    </p>
                  </div>

                  <div className="md:col-span-5 grid grid-cols-2 gap-2.5">
                    <div className="p-3 rounded-xl bg-[#1D1D21] border border-white/[0.06]">
                      <p className="text-[10px] text-[#71717A]">Req / Minute</p>
                      <p className="text-lg font-semibold text-white mt-0.5">1.2M</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#1D1D21] border border-white/[0.06]">
                      <p className="text-[10px] text-[#71717A]">Edge Regions</p>
                      <p className="text-lg font-semibold text-white mt-0.5">24</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#1D1D21] border border-white/[0.06]">
                      <p className="text-[10px] text-[#71717A]">Active Threats</p>
                      <p className="text-lg font-semibold text-[#4ADE80] mt-0.5">0</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#1D1D21] border border-white/[0.06]">
                      <p className="text-[10px] text-[#71717A]">Avg Load</p>
                      <p className="text-lg font-semibold text-[#CFA5F5] mt-0.5">48%</p>
                    </div>
                  </div>
                </div>
              </div>
              {/* Dark Pedestal Base */}
              <div className="h-4 bg-[#1B1B1E] rounded-b-lg mx-6 border-t border-white/[0.08]" />
            </ParallaxMockup>
          </div>
        </motion.div>

        {/* Monochrome Logo Strip */}
        <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 items-center">
          {partnerBadges.map((badge) => (
            <div
              key={badge.name}
              className="flex items-center justify-center gap-2 py-2 px-3 text-[#63636B] hover:text-white transition-colors"
            >
              {badge.icon}
              <span className="text-[10px] font-semibold tracking-[0.14em] uppercase">{badge.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
