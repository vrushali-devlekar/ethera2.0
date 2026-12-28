import { useState } from "react";
import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, GitBranch, Globe, Container, Terminal } from "lucide-react";
import st1 from "../../assets/st1.png";
import stt2 from "../../assets/stt2.png";
import stt3 from "../../assets/stt3.png";
import p1 from "../../assets/p1.jpeg";
import {
  SectionReveal,
  StaggerGroup,
  StaggerItem,
} from "./MotionPrimitives";

const STUDIO_EASE = [0.22, 1, 0.36, 1];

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
          <div className="max-w-[1200px] mx-auto px-5 sm:px-6 md:px-10">
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-t-2xl bg-[#0E0E10] text-xs text-[#A1A1AA]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#CFA5F5]" />
              <span>Active Deployments</span>
            </div>
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 md:px-10 pt-8 pb-20">
          {/* Huge Watermark Background Heading */}
          <div className="select-none pointer-events-none text-4xl sm:text-7xl md:text-[92px] font-semibold tracking-[-0.04em] text-white/[0.04] leading-none mb-[-14px] sm:mb-[-34px]">
            global pipelines
          </div>

          {/* 4-Card Showcase Grid with StaggerGroup */}
          <StaggerGroup className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {showcaseProjects.map((item, idx) => (
              <StaggerItem key={item.name} y={24}>
                <div
                  onClick={() => setActiveSlide(idx)}
                  className="group cursor-pointer flex flex-col h-full"
                >
                  {/* Uniform Tall Rounded Image Container */}
                  <div
                    className={`relative aspect-[4/4.4] w-full rounded-2xl bg-gradient-to-b ${item.bg} border transition-colors duration-300 overflow-hidden flex items-center justify-center p-6 ${
                      activeSlide === idx
                        ? "border-[#CFA5F5]/60"
                        : "border-white/[0.06] group-hover:border-[#CFA5F5]/40"
                    }`}
                  >
                    {/* Top-Right Pill Tags */}
                    <div className="absolute top-3.5 right-3.5 flex flex-wrap gap-1.5 justify-end z-10">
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
                      className="w-36 h-36 sm:w-40 sm:h-40 object-contain drop-shadow-2xl transition-transform duration-500 ease-out group-hover:scale-[1.04]"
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
              </StaggerItem>
            ))}
          </StaggerGroup>

          {/* Bottom-Right Carousel Arrows */}
          <div className="flex items-center justify-end gap-2 mt-6">
            <button
              type="button"
              onClick={() =>
                setActiveSlide((prev) => (prev - 1 + showcaseProjects.length) % showcaseProjects.length)
              }
              className="w-8 h-8 rounded-full bg-[#1B1B1E] border border-white/[0.08] flex items-center justify-center text-[#A1A1AA] hover:text-white hover:border-white/25 transition-colors"
              aria-label="Previous"
            >
              <ArrowLeft size={14} />
            </button>
            <button
              type="button"
              onClick={() => setActiveSlide((prev) => (prev + 1) % showcaseProjects.length)}
              className="w-8 h-8 rounded-full bg-[#1B1B1E] border border-white/[0.08] flex items-center justify-center text-[#A1A1AA] hover:text-white hover:border-white/25 transition-colors"
              aria-label="Next"
            >
              <ArrowRight size={14} />
            </button>
          </div>

          {/* Compact Live Cluster Table with Staggered Row Reveals */}
          <SectionReveal className="mt-10">
            <div className="bg-[#161619] border border-white/[0.06] rounded-2xl overflow-hidden">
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
                    {activeDeployments.map((row, index) => (
                      <motion.tr
                        key={row.name}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.4, delay: index * 0.05, ease: STUDIO_EASE }}
                        className="hover:bg-white/[0.03] transition-colors"
                      >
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
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </SectionReveal>
        </div>
      </section>

      {/* 2. WHY ETHERA? (2x3 Asymmetric Grid) + WORKFLOW SPLIT + 4 STACK CARDS (#18181B) */}
      <section className="w-full bg-[#18181B] py-20">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 md:px-10">
          {/* 2x3 Asymmetric Grid */}
          <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-24 items-stretch">
            {/* Top-Left Title Cell */}
            <StaggerItem y={20} className="p-4 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 text-xs text-[#A1A1AA] mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#CFA5F5]" />
                <span>Why</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.12] text-white">
                Why Ethera?
              </h2>
            </StaggerItem>

            {/* 5 Spotlight Bento Cards */}
            {benefits.map((b) => (
              <StaggerItem key={b.title} y={20}>
                <div className="group h-full bg-[#202024] border border-white/[0.06] hover:border-[#CFA5F5]/35 hover:bg-[#232328] rounded-2xl p-7 flex flex-col justify-between transition-colors duration-300">
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-[17px] font-medium text-white group-hover:text-[#CFA5F5] transition-colors">
                      {b.title}
                    </h3>
                    <span className="w-6 h-6 rounded-full bg-white/[0.04] text-[#A1A1AA] group-hover:text-[#CFA5F5] group-hover:translate-x-0.5 flex items-center justify-center transition-all">
                      <ArrowRight size={12} />
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[#A1A1AA] leading-relaxed">{b.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>

          {/* Portrait Highlight Row (Workflow Split) */}
          <SectionReveal>
            <div className="flex flex-col md:flex-row items-center justify-center gap-10 md:gap-14 mb-20 max-w-4xl mx-auto">
              <div className="flex items-center gap-5">
                <div className="hidden sm:block text-right">
                  <div className="text-xs font-medium text-white">Ethera Core</div>
                  <div className="text-[10px] text-[#71717A]">Cloud Engineering</div>
                </div>
                <div className="relative w-36 h-40 sm:w-44 sm:h-48 rounded-2xl overflow-hidden border border-white/10 shadow-xl">
                  <img src={p1} alt="Ethera Core Team" className="w-full h-full object-cover" />
                </div>
                <svg className="hidden md:block w-10 h-20 text-white/25 shrink-0" viewBox="0 0 40 80" fill="none">
                  <path d="M2 10 L32 40 L2 70" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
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
          </SectionReveal>

          {/* 4-Column Stack Cards with Quick Staggered Pop-in */}
          <StaggerGroup stagger={0.07} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stackCards.map((card) => (
              <StaggerItem key={card.brand} y={16}>
                <motion.div
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2, ease: STUDIO_EASE }}
                  className="h-full bg-[#202024] border border-white/[0.06] hover:border-[#CFA5F5]/35 rounded-2xl p-6 flex flex-col justify-between min-h-[140px] transition-colors"
                >
                  <div className="flex items-center gap-2 text-white font-semibold text-base mb-5">
                    <span className="text-[#CFA5F5]">{card.icon}</span>
                    <span>{card.brand}</span>
                  </div>
                  <p className="text-[11.5px] text-[#A1A1AA] leading-relaxed">{card.desc}</p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>
    </div>
  );
};

export default StepsSection;
