import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import {
  SectionReveal,
  StaggerGroup,
  StaggerItem,
} from "./MotionPrimitives";

const STUDIO_EASE = [0.22, 1, 0.36, 1];

const FeaturesSection = () => {
  const corePillars = [
    {
      step: "01",
      title: "Connect Repository",
      description:
        "Connect your GitHub or GitLab repository. Ethera automatically detects your framework and settings.",
      to: "/register",
    },
    {
      step: "02",
      title: "Configure Build",
      description:
        "Set environment variables, build commands, and output directories. Override defaults as needed.",
      to: "/documentation",
    },
    {
      step: "03",
      title: "Deploy Globally",
      description:
        "Push code to deploy instantly to our global edge network. Enjoy zero downtime and instant rollbacks.",
      to: "/register",
    },
  ];

  return (
    <section className="relative w-full bg-[#18181B] text-white font-studio">
      {/* Stepped Folder Tab Transition from #0E0E10 Hero */}
      <div className="w-full bg-[#0E0E10]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 md:px-10">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-t-2xl bg-[#18181B] text-xs text-[#A1A1AA]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#CFA5F5]" />
            <span>From Code to Live</span>
          </div>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 md:px-10 pt-10 pb-20">
        {/* Heading */}
        <SectionReveal className="mb-12">
          <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.025em] leading-[1.15] text-white max-w-xl">
            Deploy your application in three simple steps
          </h2>
          <p className="text-[14px] text-[#A1A1AA] max-w-lg mt-3 leading-relaxed">
            We handle the complex infrastructure so you can focus on writing code.
          </p>
        </SectionReveal>

        {/* 3-Step Flow with Animated Desktop Connecting Line */}
        <div className="relative mb-20">
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.75, ease: STUDIO_EASE }}
            className="hidden md:block absolute top-1/2 left-8 right-8 h-px bg-gradient-to-r from-[#CFA5F5]/10 via-[#CFA5F5]/45 to-[#CFA5F5]/10 origin-left pointer-events-none z-0"
          />

          <StaggerGroup className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-5">
            {corePillars.map((pillar) => (
              <StaggerItem key={pillar.step} y={24}>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25, ease: STUDIO_EASE }}
                  className="h-full"
                >
                  <NavLink
                    to={pillar.to}
                    className="group bg-[#202024] border border-white/[0.06] hover:border-[#CFA5F5]/40 hover:shadow-[0_14px_40px_rgba(207,165,245,0.08)] rounded-2xl p-7 flex flex-col justify-between min-h-[220px] h-full transition-colors duration-300"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#141416] border border-white/[0.08] text-[10.5px] font-semibold tracking-widest text-[#CFA5F5]">
                          {pillar.step}
                        </span>
                        <span className="w-2 h-2 rounded-full bg-white/10 group-hover:bg-[#CFA5F5] transition-colors" />
                      </div>
                      <h3 className="text-xl sm:text-2xl font-medium text-white mb-3 tracking-tight">
                        {pillar.title}
                      </h3>
                      <p className="text-[13px] text-[#A1A1AA] leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>

                    <div className="mt-8 flex justify-end">
                      <span className="w-8 h-8 rounded-full bg-[#2A2A2F] text-white group-hover:bg-[#CFA5F5] group-hover:text-[#121214] flex items-center justify-center transition-colors">
                        <ArrowRight size={14} />
                      </span>
                    </div>
                  </NavLink>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>

        {/* Light Off-White Stepped Cutout Card (Primary Global Cluster) */}
        <SectionReveal>
          <div className="relative rounded-[28px] bg-[#F3F3F5] text-[#121214] p-8 md:p-12 overflow-hidden">
            {/* Bottom-right stepped cutout into #18181B */}
            <div className="hidden lg:block absolute bottom-0 right-0 w-64 h-12 bg-[#18181B] rounded-tl-[24px]" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left Copy */}
              <div className="lg:col-span-6 space-y-5">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#52525B]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#121214]" />
                  <span>Infrastructure Overview</span>
                </div>

                <h2 className="text-3xl sm:text-4xl md:text-[42px] font-medium tracking-[-0.03em] leading-[1.1] text-[#121214]">
                  Primary Global <br /> Cluster
                </h2>

                <p className="text-[13.5px] sm:text-[14px] text-[#52525B] leading-relaxed max-w-md">
                  A comprehensive look at your global deployment network, worker nodes, and active pipeline statuses. All systems are currently operating within nominal parameters with 99.99% Uptime SLA over the last 30 days.
                </p>

                <div className="pt-2">
                  <NavLink
                    to="/dashboard"
                    className="inline-flex items-center gap-2.5 pl-2 pr-5 py-1.5 rounded-full bg-[#CFA5F5] text-[#121214] text-xs font-semibold hover:bg-[#c08ef0] transition-colors"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#121214] text-white flex items-center justify-center">
                      <ArrowRight size={13} />
                    </span>
                    <span>Explore Dashboard</span>
                  </NavLink>
                </div>
              </div>

              {/* Right Interlocking Stepped Dark Status Pills sliding sequentially from right */}
              <div className="lg:col-span-6 flex flex-col items-end">
                <StaggerGroup stagger={0.09} className="w-full max-w-md space-y-1.5">
                  <StaggerItem x={20} y={0} className="flex justify-start pl-6 sm:pl-14">
                    <div className="bg-[#18181B] text-white rounded-t-2xl rounded-br-2xl px-6 py-4 shadow-md">
                      <div className="text-sm font-semibold">42 Nodes</div>
                      <div className="text-[10px] text-[#A1A1AA]">Compute</div>
                    </div>
                  </StaggerItem>

                  <StaggerItem x={20} y={0} className="flex justify-end">
                    <div className="bg-[#18181B] text-white rounded-2xl px-7 py-5 w-64 sm:w-72 shadow-md">
                      <div className="text-lg font-semibold">99.99% Uptime SLA</div>
                      <div className="text-[11px] text-[#A1A1AA]">2.4 Tbps Network · 12ms avg</div>
                    </div>
                  </StaggerItem>

                  <StaggerItem x={20} y={0} className="flex justify-start">
                    <div className="bg-[#18181B] text-white rounded-2xl px-7 py-5 w-60 sm:w-64 shadow-md">
                      <div className="text-base font-semibold">1.2M Req / Min</div>
                      <div className="text-[11px] text-[#A1A1AA]">24 Edge Regions · 48% Load</div>
                    </div>
                  </StaggerItem>

                  <StaggerItem x={20} y={0} className="flex justify-end pr-2 pt-1 relative z-10">
                    <div className="bg-[#18181B] text-[#4ADE80] rounded-2xl px-6 py-3.5 shadow-md">
                      <div className="text-sm font-semibold">0 Active Threats</div>
                    </div>
                  </StaggerItem>
                </StaggerGroup>
              </div>
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
};

export default FeaturesSection;
