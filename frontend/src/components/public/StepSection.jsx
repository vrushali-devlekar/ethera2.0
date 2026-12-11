import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { ArrowLeft, ArrowRight, GitBranch, Globe, Container, Terminal } from "lucide-react";
import st1 from "../../assets/st1.png";
import stt2 from "../../assets/stt2.png";
import stt3 from "../../assets/stt3.png";
import p1 from "../../assets/p1.jpeg";

const StepsSection = () => {
  const [activeSlide, setActiveSlide] = useState(0);

  const showcaseProjects = [
    {
      name: "ethera-core-api",
      subtitle: "Primary API · 12ms avg",
      tags: ["Healthy", "main"],
      image: st1,
      bg: "from-[#2D1F3D] via-[#1C1625] to-[#121215]",
    },
    {
      name: "auth-service-v2",
      subtitle: "Zero-trust Auth · 18ms",
      tags: ["Healthy", "main"],
      image: stt2,
      bg: "from-[#1A2E25] via-[#14201B] to-[#121215]",
    },
    {
      name: "frontend-dashboard",
      subtitle: "Edge Bundle · Live",
      tags: ["Deploying", "feat/ungrid"],
      image: stt3,
      bg: "from-[#2E2A1A] via-[#1F1D14] to-[#121215]",
    },
    {
      name: "edge-worker-mesh",
      subtitle: "42 Compute Nodes · 9ms",
      tags: ["Healthy", "prod"],
      image: st1,
      bg: "from-[#1A2436] via-[#141A26] to-[#121215]",
    },
  ];

  const activeDeployments = [
    { name: "ethera-core-api", status: "Healthy", branch: "main", latency: "12ms" },
    { name: "auth-service-v2", status: "Healthy", branch: "main", latency: "18ms" },
    { name: "frontend-dashboard", status: "Deploying", branch: "feat/ungrid", latency: "-" },
  ];

  const benefits = [
    {
      title: "Lightning Fast:",
      desc: "Global edge infrastructure for ultra-fast deployments and 12ms average response times across 24 edge regions.",
    },
    {
      title: "Zero Downtime:",
      desc: "Atomic deployments and instant one-click rollbacks keep every production release safe and uninterrupted.",
    },
    {
      title: "Secure by Default:",
      desc: "Enterprise-grade security, isolated containers, and automated SSL certificates included out of the box.",
    },
    {
      title: "Auto-Scalable:",
      desc: "Auto-scale your applications seamlessly from side projects to 1.2M+ requests per minute without manual tuning.",
    },
    {
      title: "Developer First:",
      desc: "Built for developers, by developers. Connect GitHub or GitLab and push code to deploy globally in seconds.",
    },
  ];

  const stackCards = [
    {
      brand: "GitHub",
      icon: <GitBranch size={16} />,
      desc: "Automatic framework detection and instant preview branches on every pull request.",
    },
    {
      brand: "Edge CDN",
      icon: <Globe size={16} />,
      desc: "24 global edge regions with 2.4 Tbps network capacity and intelligent routing.",
    },
    {
      brand: "Docker",
      icon: <Container size={16} />,
      desc: "Isolated container runtime environments with custom build commands and zero config.",
    },
    {
      brand: "Live Logs",
      icon: <Terminal size={16} />,
      desc: "Stream real-time deployment logs, inspect metrics, and debug directly in browser.",
    },
  ];

  return (
    <div className="w-full font-studio text-white overflow-hidden">
      {/* 1. STEPPED DARK SHOWCASE SECTION (#0E0E10) */}
      <section id="showcase" className="w-full bg-[#0E0E10]">
        {/* Stepped Folder Tab */}
        <div className="w-full bg-[#18181B]">
          <div className="max-w-[1200px] mx-auto px-6 md:px-10">
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-t-2xl bg-[#0E0E10] text-xs text-[#A1A1AA]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#CFA5F5]" />
              <span>Active Deployments</span>
            </div>
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto px-6 md:px-10 pt-8 pb-20">
          {/* Huge Watermark Background Heading */}
          <div className="select-none pointer-events-none text-5xl sm:text-7xl md:text-[92px] font-semibold tracking-[-0.04em] text-white/[0.04] leading-none mb-[-20px] sm:mb-[-34px]">
            global pipelines
          </div>

          {/* 4 Tall Portrait Image Cards (Title & Subtitle BELOW the card, matching reference) */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {showcaseProjects.map((item, idx) => (
              <div
                key={item.name}
                onClick={() => setActiveSlide(idx)}
                className="group cursor-pointer flex flex-col"
              >
                {/* Tall Rounded Image Container */}
                <div
                  className={`relative h-[300px] sm:h-[330px] rounded-2xl bg-gradient-to-b ${item.bg} border transition-all duration-300 overflow-hidden flex items-center justify-center p-6 ${
                    activeSlide === idx
                      ? "border-[#CFA5F5]/60"
                      : "border-white/[0.06] group-hover:border-white/20"
                  }`}
                >
                  {/* Top-Right Pill Tags */}
                  <div className="absolute top-3.5 right-3.5 flex flex-wrap gap-1.5 justify-end">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full bg-[#0E0E10]/80 backdrop-blur-md border border-white/10 text-[10px] font-medium text-white"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-40 h-40 object-contain drop-shadow-2xl transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                {/* Title & Subtitle BELOW Card */}
                <div className="pt-4 px-1">
                  <h3 className="text-[15px] font-medium text-white leading-snug group-hover:text-[#CFA5F5] transition-colors">
                    {item.name}
                  </h3>
                  <p className="text-[11.5px] text-[#71717A] mt-1">{item.subtitle}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom-Right Carousel Arrows */}
          <div className="flex items-center justify-end gap-2 mt-6">
            <button
              type="button"
              onClick={() =>
                setActiveSlide((prev) => (prev - 1 + showcaseProjects.length) % showcaseProjects.length)
              }
              className="w-8 h-8 rounded-full bg-[#1B1B1E] border border-white/[0.08] flex items-center justify-center text-[#A1A1AA] hover:text-white transition-colors"
              aria-label="Previous"
            >
              <ArrowLeft size={14} />
            </button>
            <button
              type="button"
              onClick={() => setActiveSlide((prev) => (prev + 1) % showcaseProjects.length)}
              className="w-8 h-8 rounded-full bg-[#1B1B1E] border border-white/[0.08] flex items-center justify-center text-[#A1A1AA] hover:text-white transition-colors"
              aria-label="Next"
            >
              <ArrowRight size={14} />
            </button>
          </div>

          {/* Compact Live Cluster Table */}
          <div className="mt-10 bg-[#161619] border border-white/[0.06] rounded-2xl overflow-hidden">
            <div className="px-6 py-3.5 border-b border-white/[0.06] flex items-center justify-between">
              <span className="text-xs font-medium text-white">Active Deployments</span>
              <NavLink
                to="/deploy"
                className="text-[11px] font-medium text-[#CFA5F5] hover:underline"
              >
                View All →
              </NavLink>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#111113] text-[#71717A] border-b border-white/[0.06]">
                    <th className="py-2.5 px-6 font-medium uppercase tracking-wider text-[10px]">Project</th>
                    <th className="py-2.5 px-6 font-medium uppercase tracking-wider text-[10px]">Status</th>
                    <th className="py-2.5 px-6 font-medium uppercase tracking-wider text-[10px]">Branch</th>
                    <th className="py-2.5 px-6 font-medium uppercase tracking-wider text-[10px] text-right">Latency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {activeDeployments.map((row) => (
                    <tr key={row.name} className="hover:bg-white/[0.02]">
                      <td className="py-3 px-6 font-mono text-white">{row.name}</td>
                      <td className="py-3 px-6">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                            row.status === "Healthy"
                              ? "bg-[#4ADE80]/10 text-[#4ADE80]"
                              : "bg-[#CFA5F5]/15 text-[#CFA5F5]"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              row.status === "Healthy" ? "bg-[#4ADE80]" : "bg-[#CFA5F5] animate-pulse"
                            }`}
                          />
                          {row.status}
                        </span>
                      </td>
                      <td className="py-3 px-6 font-mono text-[#A1A1AA]">{row.branch}</td>
                      <td className="py-3 px-6 font-mono text-right text-[#A1A1AA]">{row.latency}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHY ETHERA? (Exact 2x3 Asymmetric Grid) + TEAM HIGHLIGHT + 4 STACK CARDS (#18181B) */}
      <section className="w-full bg-[#18181B] py-20">
        <div className="max-w-[1200px] mx-auto px-6 md:px-10">
          {/* 2x3 Asymmetric Grid: Top-left is heading, remaining 5 cells are cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-24">
            {/* Top-Left Title Cell */}
            <div className="p-4 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 text-xs text-[#A1A1AA] mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#CFA5F5]" />
                <span>Why</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.12] text-white">
                Why Ethera?
              </h2>
            </div>

            {/* 5 Clean Dark Bento Cards */}
            {benefits.map((b) => (
              <div
                key={b.title}
                className="bg-[#202024] border border-white/[0.06] rounded-2xl p-7 flex flex-col justify-center"
              >
                <h3 className="text-[17px] font-medium text-white mb-2.5">{b.title}</h3>
                <p className="text-[12.5px] text-[#A1A1AA] leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>

          {/* Portrait Highlight Row (Matching Reference Founder/Workflow Block) */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-10 md:gap-14 mb-20 max-w-4xl mx-auto">
            <div className="flex items-center gap-5">
              <div className="hidden sm:block text-right">
                <div className="text-xs font-medium text-white">Ethera Core</div>
                <div className="text-[10px] text-[#71717A]">Cloud Engineering</div>
              </div>
              <div className="w-36 h-40 sm:w-44 sm:h-48 rounded-2xl overflow-hidden border border-white/10 shadow-xl">
                <img src={p1} alt="Ethera Core Team" className="w-full h-full object-cover" />
              </div>
            </div>

            <div className="text-center md:text-left space-y-4 max-w-md">
              <div className="inline-flex items-center gap-2 text-xs text-[#A1A1AA]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#CFA5F5]" />
                <span>Workflow</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-medium tracking-tight text-white leading-snug">
                Want to know more about our deployment workflow?
              </h3>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-1">
                <NavLink
                  to="/documentation"
                  className="inline-flex items-center gap-2.5 pl-2 pr-5 py-1.5 rounded-full bg-[#CFA5F5] text-[#121214] text-xs font-semibold hover:bg-[#c08ef0] transition-colors"
                >
                  <span className="w-6 h-6 rounded-full bg-[#121214] text-white flex items-center justify-center">
                    <ArrowRight size={12} />
                  </span>
                  <span>View Documentation</span>
                </NavLink>
                <NavLink
                  to="/register"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D4D4D8] hover:text-white transition-colors"
                >
                  <span>Get in touch</span>
                  <ArrowRight size={13} />
                </NavLink>
              </div>
            </div>
          </div>

          {/* 4-Column Stack Cards (Matching Reference 4-Logo Row) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stackCards.map((card) => (
              <div
                key={card.brand}
                className="bg-[#202024] border border-white/[0.06] rounded-2xl p-6 flex flex-col justify-between min-h-[140px]"
              >
                <div className="flex items-center gap-2 text-white font-semibold text-base mb-5">
                  {card.icon}
                  <span>{card.brand}</span>
                </div>
                <p className="text-[11.5px] text-[#A1A1AA] leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default StepsSection;
