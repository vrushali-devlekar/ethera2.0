import { useState } from "react";
import { NavLink } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import etheraLogo from "../../assets/ethera-logo.png";
import p1 from "../../assets/p1.jpeg";
import p2 from "../../assets/p2.jpeg";
import p5 from "../../assets/p5.jpeg";
import { SectionReveal, StaggerGroup, StaggerItem } from "./MotionPrimitives";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !agreed) return;
    setSubscribed(true);
    setName("");
    setEmail("");
  };

  const testimonials = [
    {
      quote:
        "Switching our core APIs to Ethera cut our deployment times in half. Zero-downtime rollbacks and real-time build logs make every release effortless.",
      name: "Aarav Mehta",
      role: "Staff Platform Engineer",
      avatar: p1,
    },
    {
      quote:
        "Ethera automatically detected our monorepo setup and deployed across 24 edge regions in seconds. The 12ms average latency is unreal.",
      name: "Elena Rostova",
      role: "Lead Frontend Architect",
      avatar: p2,
    },
    {
      quote:
        "We replaced a fragile CI/CD pipeline with Ethera. Environment management, preview branches, and cluster metrics all live in one clean place.",
      name: "Marcus Vance",
      role: "CTO, StackPulse",
      avatar: p5,
    },
  ];

  const footerLinks = [
    {
      title: "Resources",
      links: [
        { label: "Docs", to: "/documentation" },
        { label: "Guides", to: "/documentation" },
        { label: "API Reference", to: "/documentation" },
        { label: "Blog", to: "/documentation" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", to: "/#hero" },
        { label: "Careers", to: "/register" },
        { label: "Contact", to: "/register" },
        { label: "Press", to: "/documentation" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy", to: "/documentation" },
        { label: "Terms", to: "/documentation" },
        { label: "Security", to: "/documentation" },
      ],
    },
  ];

  return (
    <div className="w-full bg-[#18181B] text-white font-studio">
      {/* 1. LIGHT TESTIMONIALS CARD SECTION */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-6 md:px-10 pb-16">
        <SectionReveal>
          <div className="relative rounded-[28px] bg-[#F3F3F5] text-[#121214] p-8 sm:p-12 md:p-14 overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left Heading */}
              <div className="lg:col-span-4 space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#52525B]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#121214]" />
                  <span>Testimonials</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.08] text-[#121214]">
                  Don&apos;t just <br /> take our <br /> word for it.
                </h2>
                <p className="text-xs text-[#52525B] pt-1">
                  Read what engineers shipping on Ethera say.
                </p>
              </div>

              {/* Right Staggered Masonry White Cards */}
              <StaggerGroup stagger={0.1} className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                <StaggerItem y={22} className="md:mt-8">
                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-black/[0.04] hover:shadow-md transition-shadow">
                    <p className="text-[12.5px] text-[#27272A] leading-relaxed mb-5">
                      &ldquo;{testimonials[0].quote}&rdquo;
                    </p>
                    <div className="flex items-center gap-3">
                      <img
                        src={testimonials[0].avatar}
                        alt={testimonials[0].name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-xs font-semibold text-[#121214]">{testimonials[0].name}</div>
                        <div className="text-[10.5px] text-[#71717A]">{testimonials[0].role}</div>
                      </div>
                    </div>
                  </div>
                </StaggerItem>

                <div className="space-y-4">
                  {testimonials.slice(1).map((t) => (
                    <StaggerItem key={t.name} y={22}>
                      <div className="bg-white rounded-2xl p-6 shadow-sm border border-black/[0.04] hover:shadow-md transition-shadow">
                        <p className="text-[12.5px] text-[#27272A] leading-relaxed mb-5">
                          &ldquo;{t.quote}&rdquo;
                        </p>
                        <div className="flex items-center gap-3">
                          <img
                            src={t.avatar}
                            alt={t.name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <div>
                            <div className="text-xs font-semibold text-[#121214]">{t.name}</div>
                            <div className="text-[10.5px] text-[#71717A]">{t.role}</div>
                          </div>
                        </div>
                      </div>
                    </StaggerItem>
                  ))}
                </div>
              </StaggerGroup>
            </div>
          </div>
        </SectionReveal>
      </section>

      {/* 2. DEVELOPER COMMUNITY SECTION */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-6 md:px-10 py-14 md:py-20">
        <SectionReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs text-[#A1A1AA]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#CFA5F5]" />
              <span>Developer Community</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.025em] leading-[1.12] text-white">
              Join thousands of developers shipping faster with Ethera
            </h2>
            <p className="text-[13px] text-[#A1A1AA] leading-relaxed">
              Connect your repository, configure your build in seconds, and deploy globally with zero downtime. Built for builders who value speed and reliability.
            </p>
            <div className="pt-1">
              <NavLink
                to="/register"
                className="inline-flex items-center gap-2.5 pl-2 pr-5 py-1.5 rounded-full bg-[#CFA5F5] text-[#121214] text-xs font-semibold hover:bg-[#c08ef0] transition-colors"
              >
                <span className="w-6 h-6 rounded-full bg-[#121214] text-white flex items-center justify-center">
                  <ArrowRight size={12} />
                </span>
                <span>Get Started Free</span>
              </NavLink>
            </div>
          </div>

          {/* Right Dotted Grid Network Visual */}
          <div className="lg:col-span-7">
            <div className="relative rounded-2xl bg-[#111113] border border-white/[0.06] studio-grid-bg p-8 sm:p-12 min-h-[260px] flex items-center justify-center overflow-hidden">
              <img
                src={p1}
                alt="Developer"
                className="absolute top-7 left-10 w-10 h-10 rounded-lg object-cover border border-white/15"
              />
              <img
                src={p2}
                alt="Developer"
                className="absolute bottom-7 left-20 w-10 h-10 rounded-lg object-cover border border-white/15"
              />
              <img
                src={p5}
                alt="Developer"
                className="hidden sm:block absolute bottom-8 right-12 w-10 h-10 rounded-lg object-cover border border-white/15"
              />
              <div className="absolute top-7 right-12 px-2.5 py-1.5 rounded-lg bg-[#161619] border border-white/15 inline-flex items-center gap-1.5 text-white text-xs font-semibold">
                <img src={etheraLogo} alt="Ethera" className="w-4 h-4 object-contain" />
                <span>ethera</span>
              </div>

              <div className="relative z-10 max-w-xs bg-[#CFA5F5] text-[#121214] rounded-xl p-4 shadow-2xl">
                <p className="text-[12px] font-medium leading-snug">
                  <span className="font-mono font-semibold">$ git push origin main</span>
                  <br />
                  Deployed to 24 edge regions in 12ms.
                </p>
              </div>
            </div>
          </div>
        </div>
        </SectionReveal>
      </section>

      {/* 3. FULL-WIDTH LAVENDER CTA MARQUEE BANNER (pauses gently on hover) */}
      <div className="group relative w-full bg-[#CFA5F5] text-[#121214] py-4 overflow-hidden">
        <div className="animate-marquee group-hover:[animation-play-state:paused] flex items-center gap-10 whitespace-nowrap select-none">
          {[...Array(8)].map((_, idx) => (
            <div key={idx} className="flex items-center gap-10">
              <span className="text-2xl sm:text-3xl font-medium tracking-tight">
                + Ready to deploy?
              </span>
            </div>
          ))}
        </div>

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <NavLink
            to="/register"
            className="pointer-events-auto inline-flex items-center gap-2 pl-2 pr-4 py-1.5 rounded-full bg-[#121214] text-white text-xs font-semibold hover:bg-[#27272A] transition-all shadow-xl"
          >
            <span className="w-5 h-5 rounded-full bg-white text-[#121214] flex items-center justify-center">
              <ArrowRight size={11} />
            </span>
            <span>Deploy free</span>
          </NavLink>
        </div>
      </div>

      {/* 4. DARK STUDIO FOOTER */}
      <footer className="relative w-full bg-[#0B0B0D] text-white pt-14 pb-8">
        {/* Stepped Center Notch from Lavender Marquee */}
        <div className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-5 h-10 bg-[#CFA5F5] rounded-b-full" />

        <div className="max-w-[1200px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-12 border-b border-white/[0.06]">
            {/* Left: Brand & Updates Form */}
            <div className="lg:col-span-5 space-y-5">
              <NavLink to="/" className="inline-flex items-center gap-2.5">
                <img src={etheraLogo} alt="Ethera" className="w-7 h-7 object-contain" />
                <span className="text-xl font-semibold tracking-tight text-white hover:text-[#CFA5F5] transition-colors">
                  ethera
                </span>
              </NavLink>

              <p className="text-xs text-[#A1A1AA] max-w-xs leading-relaxed">
                The modern deployment platform for developers. Scale infrastructure, ship faster, and stay in control.
              </p>

              <form onSubmit={handleSubscribe} className="space-y-2.5 max-w-xs pt-1">
                <p className="text-[11.5px] font-medium text-white">
                  Want to receive Ethera release notes and updates?
                </p>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Name"
                  className="w-full px-3.5 py-2 rounded-lg bg-[#161619] border border-white/[0.08] text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-[#CFA5F5]"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E-mail"
                  required
                  className="w-full px-3.5 py-2 rounded-lg bg-[#161619] border border-white/[0.08] text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-[#CFA5F5]"
                />
                <label className="flex items-center gap-2 text-[10.5px] text-[#71717A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="rounded border-white/20 bg-[#161619] accent-[#CFA5F5]"
                  />
                  <span>I agree to the privacy policy</span>
                </label>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 pl-1.5 pr-4 py-1.5 rounded-full bg-[#CFA5F5] text-[#121214] text-[11px] font-semibold hover:bg-[#c08ef0] transition-colors"
                >
                  <span className="w-5 h-5 rounded-full bg-[#121214] text-white flex items-center justify-center">
                    {subscribed ? <Check size={11} /> : <ArrowRight size={11} />}
                  </span>
                  <span>{subscribed ? "Subscribed!" : "Get the latest updates"}</span>
                </button>
              </form>
            </div>

            {/* Right: Link Columns & Colorful Pill Badges */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-10">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
                {footerLinks.map((col) => (
                  <div key={col.title} className="space-y-3">
                    <h4 className="text-[10.5px] font-semibold uppercase tracking-widest text-[#71717A]">
                      {col.title}
                    </h4>
                    <ul className="space-y-2">
                      {col.links.map((item) => (
                        <li key={item.label}>
                          <NavLink
                            to={item.to}
                            className="text-xs text-[#D4D4D8] hover:text-[#CFA5F5] transition-colors"
                          >
                            {item.label}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-4">
                <a
                  href="#hero"
                  className="px-6 py-2 rounded-full bg-[#F87171] text-[#121214] text-[11px] font-semibold hover:opacity-90 transition-opacity"
                >
                  GitHub
                </a>
                <span className="px-6 py-2 rounded-full bg-[#86EFAC] text-[#121214] text-[11px] font-semibold inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#121214]" />
                  All systems operational
                </span>
                <NavLink
                  to="/documentation"
                  className="px-6 py-2 rounded-full bg-[#CFA5F5] text-[#121214] text-[11px] font-semibold hover:opacity-90 transition-opacity"
                >
                  ethera.dev
                </NavLink>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10.5px] text-[#71717A]">
            <p>© {currentYear} ethera. All rights reserved.</p>
            <p>Made with 💚 by Ethera Team</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Footer;
