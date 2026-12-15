import { useState, useEffect, useRef } from 'react';
import {
    Sparkles,
    ArrowRight,
    ShieldCheck,
    Code2,
    CheckCircle2,
    Bot,
    Search,
    Layers,
    Zap
} from 'lucide-react';

// Official GitHub Logo (Crash-proof inline SVG)
function GithubIcon({ className = "w-4 h-4" }) {
    return (
        <svg className={className} fill="currentColor" style={{ width: '1em', height: '1em' }} viewBox="0 0 24 24">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
        </svg>
    );
}

// Reusable Scroll-Reveal Hook & Component
function RevealOnScroll({ children, className = '', delay = 0 }) {
    const [isVisible, setIsVisible] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(entry.target);
                }
            },
            { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
        );

        const currentRef = ref.current;
        if (currentRef) observer.observe(currentRef);

        return () => {
            if (currentRef) observer.unobserve(currentRef);
        };
    }, []);

    return (
        <div
            ref={ref}
            style={{ transitionDelay: `${delay}ms` }}
            className={`transition-all duration-700 ease-out transform ${isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.98]'
                } ${className}`}
        >
            {children}
        </div>
    );
}

export default function LandingPage({ onOpenAuth }) {
    const scrollToSection = (id) => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="space-y-28 py-8">

            {/* =========================================================================
                SECTION 1: HERO SECTION (The Hook & Value Proposition)
               ========================================================================= */}
            <section className="relative flex flex-col items-center justify-center text-center px-4 pt-10 pb-12 overflow-hidden">
                {/* Glow Background Gradient with subtle pulse */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[380px] bg-indigo-600/20 blur-[130px] rounded-full pointer-events-none animate-glow" />

                {/* Badge */}
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-6 shadow-sm hover:border-indigo-500/40 hover:bg-indigo-500/15 transition-all duration-300 cursor-default">
                    <Sparkles className="w-3.5 h-3.5 animate-spin-slow" /> Next-Gen Developer Intelligence Platform
                </div>

                {/* Main Headline */}
                <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight max-w-4xl leading-[1.15]">
                    Stop Guessing Engineering Skill.{' '}
                    <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-amber-300 bg-clip-text text-transparent">
                        Prove It With Verified Code.
                    </span>
                </h1>

                {/* Subtitle */}
                <p className="text-zinc-400 text-sm sm:text-base max-w-2xl mt-6 leading-relaxed">
                    Connect your real GitHub repositories and LeetCode profile using our 30-second cryptographic Bio Handshake. Filter automated bot commits, track algorithmic mastery, and build an audit-proof developer portfolio.
                </p>

                {/* Action CTA Buttons */}
                <div className="flex flex-col sm:flex-row items-center gap-4 mt-8 w-full sm:w-auto">
                    <button
                        onClick={onOpenAuth}
                        className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-[0.98] text-white font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-xl shadow-indigo-600/30 cursor-pointer"
                    >
                        <span>Claim & Verify Your Profile (Free)</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </button>

                    <button
                        onClick={() => scrollToSection('features')}
                        className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-300 text-sm font-semibold transition-all duration-200 cursor-pointer"
                    >
                        Explore Features
                    </button>
                </div>

                {/* Floating Metric Preview Card with micro-lift on each metric */}
                <div className="mt-14 w-full max-w-4xl p-4 sm:p-5 rounded-3xl bg-zinc-900/90 border border-zinc-800/80 shadow-2xl backdrop-blur-md grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                    <div className="p-3.5 rounded-2xl bg-zinc-950/40 border border-zinc-800/40 hover:border-emerald-500/40 hover:bg-zinc-900/90 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group cursor-default">
                        <span className="text-[11px] text-zinc-500 uppercase font-bold tracking-wider group-hover:text-zinc-400 transition-colors">Human Authenticity</span>
                        <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 mt-1 group-hover:scale-105 transition-transform origin-left">98.4%</div>
                        <span className="text-[11px] text-zinc-400">Bot commits filtered</span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-zinc-950/40 border border-zinc-800/40 hover:border-amber-500/40 hover:bg-zinc-900/90 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group cursor-default">
                        <span className="text-[11px] text-zinc-500 uppercase font-bold tracking-wider group-hover:text-zinc-400 transition-colors">LeetCode Benchmark</span>
                        <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 mt-1 group-hover:scale-105 transition-transform origin-left">340+ Solved</div>
                        <span className="text-[11px] text-zinc-400">Easy / Med / Hard live</span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-zinc-950/40 border border-zinc-800/40 hover:border-indigo-500/40 hover:bg-zinc-900/90 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group cursor-default">
                        <span className="text-[11px] text-zinc-500 uppercase font-bold tracking-wider group-hover:text-zinc-400 transition-colors">Verification Speed</span>
                        <div className="text-2xl sm:text-3xl font-extrabold text-indigo-400 mt-1 group-hover:scale-105 transition-transform origin-left">30 Sec</div>
                        <span className="text-[11px] text-zinc-400">Cryptographic handshake</span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-zinc-950/40 border border-zinc-800/40 hover:border-emerald-500/40 hover:bg-zinc-900/90 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group cursor-default">
                        <span className="text-[11px] text-zinc-500 uppercase font-bold tracking-wider group-hover:text-zinc-400 transition-colors">Tamper-Proof Badge</span>
                        <div className="text-2xl sm:text-3xl font-extrabold text-white mt-1 flex items-center gap-1 group-hover:scale-105 transition-transform origin-left">
                            <ShieldCheck className="w-6 h-6 text-emerald-400" /> 100%
                        </div>
                        <span className="text-[11px] text-zinc-400">Ownership certified</span>
                    </div>
                </div>
            </section>

            {/* =========================================================================
                SECTION 2: CORE PILLARS & FEATURES ("Why Use DevPulse Pro?")
               ========================================================================= */}
            <section id="features" className="scroll-mt-20 space-y-12 max-w-6xl mx-auto px-4">
                <RevealOnScroll className="text-center space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold">
                        <Layers className="w-3.5 h-3.5" /> What You Get
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                        Built for Engineers Who Take Their Craft Seriously
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto">
                        Traditional resumes are filled with fluff. DevPulse gives you live, undeniable proof of your daily engineering discipline.
                    </p>
                </RevealOnScroll>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    {/* Feature 1: GitHub Intelligence */}
                    <RevealOnScroll delay={100}>
                        <div className="group relative p-8 rounded-3xl bg-zinc-900/90 border border-zinc-800 hover:border-purple-500/50 shadow-xl hover:shadow-2xl hover:shadow-purple-500/10 hover:-translate-y-2 transition-all duration-300 space-y-4 overflow-hidden">
                            {/* Ambient backlight glow on hover */}
                            <div className="absolute -top-24 -right-24 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl group-hover:bg-purple-500/25 group-hover:scale-125 transition-all duration-500 pointer-events-none" />

                            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">
                                <GithubIcon className="w-6 h-6 fill-purple-400" />
                            </div>
                            <h3 className="text-xl font-bold text-white group-hover:text-purple-300 transition-colors">GitHub Intelligence & Bot Noise Meter</h3>
                            <p className="text-xs text-zinc-400 leading-relaxed">
                                Automatically exclude automated commits created by Dependabot, GitHub Actions, and Renovate. Highlight your authentic human commit cadence, detect your primary tech stack, and audit your real project velocity.
                            </p>
                            <ul className="text-xs text-zinc-300 space-y-2 pt-2">
                                <li className="flex items-center gap-2 group-hover:translate-x-0.5 transition-transform">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <span>Real human vs. bot commit percentage filter</span>
                                </li>
                                <li className="flex items-center gap-2 group-hover:translate-x-0.5 transition-transform">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <span>Automated package.json / requirements.txt stack badge detector</span>
                                </li>
                            </ul>
                        </div>
                    </RevealOnScroll>

                    {/* Feature 2: LeetCode Algorithmic Matrix */}
                    <RevealOnScroll delay={200}>
                        <div className="group relative p-8 rounded-3xl bg-zinc-900/90 border border-zinc-800 hover:border-amber-500/50 shadow-xl hover:shadow-2xl hover:shadow-amber-500/10 hover:-translate-y-2 transition-all duration-300 space-y-4 overflow-hidden">
                            {/* Ambient backlight glow on hover */}
                            <div className="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl group-hover:bg-amber-500/25 group-hover:scale-125 transition-all duration-500 pointer-events-none" />

                            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                                <Code2 className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold text-white group-hover:text-amber-300 transition-colors">Real-Time LeetCode Mastery Matrix</h3>
                            <p className="text-xs text-zinc-400 leading-relaxed">
                                Direct GraphQL connection to LeetCode tracks your solved problems across Easy, Medium (core interview benchmark), and Hard tiers. Shows worldwide ranking and calculates an instant interview readiness tier.
                            </p>
                            <ul className="text-xs text-zinc-300 space-y-2 pt-2">
                                <li className="flex items-center gap-2 group-hover:translate-x-0.5 transition-transform">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <span>Visual difficulty ratio progress bars (Easy / Medium / Hard)</span>
                                </li>
                                <li className="flex items-center gap-2 group-hover:translate-x-0.5 transition-transform">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <span>Global ranking percentile and acceptance rate calculation</span>
                                </li>
                            </ul>
                        </div>
                    </RevealOnScroll>

                    {/* Feature 3: Anti-Spoofing Bio Handshake */}
                    <RevealOnScroll delay={300}>
                        <div className="group relative p-8 rounded-3xl bg-zinc-900/90 border border-zinc-800 hover:border-emerald-500/50 shadow-xl hover:shadow-2xl hover:shadow-emerald-500/10 hover:-translate-y-2 transition-all duration-300 space-y-4 overflow-hidden">
                            {/* Ambient backlight glow on hover */}
                            <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/25 group-hover:scale-125 transition-all duration-500 pointer-events-none" />

                            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">
                                <ShieldCheck className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold text-white group-hover:text-emerald-300 transition-colors">30-Second Cryptographic Bio Handshake</h3>
                            <p className="text-xs text-zinc-400 leading-relaxed">
                                Anyone can claim a famous GitHub username on paper. Our two-way Bio Handshake generates a unique one-time token you paste into your LeetCode "ReadMe" or GitHub "Bio", proving 100% authentic ownership.
                            </p>
                            <ul className="text-xs text-zinc-300 space-y-2 pt-2">
                                <li className="flex items-center gap-2 group-hover:translate-x-0.5 transition-transform">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <span>Zero password risk: verification happens via public bio read</span>
                                </li>
                                <li className="flex items-center gap-2 group-hover:translate-x-0.5 transition-transform">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <span>Seals your account with a permanent, tamper-proof Verified Badge</span>
                                </li>
                            </ul>
                        </div>
                    </RevealOnScroll>

                    {/* Feature 4: AI Standup Copilot & Journal */}
                    <RevealOnScroll delay={400}>
                        <div className="group relative p-8 rounded-3xl bg-zinc-900/90 border border-zinc-800 hover:border-indigo-500/50 shadow-xl hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-2 transition-all duration-300 space-y-4 overflow-hidden">
                            {/* Ambient backlight glow on hover */}
                            <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/25 group-hover:scale-125 transition-all duration-500 pointer-events-none" />

                            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                                <Bot className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold text-white group-hover:text-indigo-300 transition-colors">AI Standup Copilot & Study Journal</h3>
                            <p className="text-xs text-zinc-400 leading-relaxed">
                                Stop wasting 15 minutes every morning writing your daily standup. Our AI analyzes your actual Git commits from the past 24 hours and synthesizes a professional, bulleted standup ready for Slack or Jira.
                            </p>
                            <ul className="text-xs text-zinc-300 space-y-2 pt-2">
                                <li className="flex items-center gap-2 group-hover:translate-x-0.5 transition-transform">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <span>1-click daily standup generator formatted for engineering teams</span>
                                </li>
                                <li className="flex items-center gap-2 group-hover:translate-x-0.5 transition-transform">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <span>Intentional study session logger tracking time and "Today I Learned"</span>
                                </li>
                            </ul>
                        </div>
                    </RevealOnScroll>

                </div>
            </section>

            {/* =========================================================================
                SECTION 3: THE RECRUITER & TECH LEAD ADVANTAGE (Candidate Scout)
               ========================================================================= */}
            <section className="max-w-6xl mx-auto px-4">
                <RevealOnScroll>
                    <div className="group relative p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-zinc-900 via-indigo-950/20 to-zinc-900 border border-indigo-500/30 hover:border-indigo-500/60 shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500 space-y-8 overflow-hidden">
                        {/* Ambient Glow on hover */}
                        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl group-hover:bg-indigo-500/15 transition-all duration-500 pointer-events-none" />

                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="space-y-3">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-bold font-mono">
                                    <Search className="w-3.5 h-3.5" /> CANDIDATE SCOUT • INCLUDED FREE
                                </div>
                                <h2 className="text-3xl font-extrabold text-white tracking-tight">
                                    Auditing Talent? Spot Real Builders in 10 Seconds.
                                </h2>
                                <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl leading-relaxed">
                                    Hiring managers and tech leads use DevPulse Scout to audit any applicant's GitHub and LeetCode. Our algorithmic engine filters bot noise, measures real commit velocity, and generates tailored technical hiring verdicts.
                                </p>
                            </div>

                            <button
                                onClick={onOpenAuth}
                                className="self-start md:self-auto px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all duration-200 cursor-pointer shadow-lg shadow-indigo-500/20 hover:scale-[1.03] active:scale-[0.98] shrink-0 flex items-center gap-2"
                            >
                                <Search className="w-4 h-4" /> Try Candidate Scout
                            </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-zinc-800">
                            <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 hover:border-indigo-500/50 hover:bg-zinc-900/90 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group/item">
                                <span className="text-xs font-semibold text-indigo-400 flex items-center gap-1.5">
                                    🤖 Bot Commit Detection
                                </span>
                                <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">Expose automated bot pull requests vs genuine human problem-solving.</p>
                            </div>

                            <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 hover:border-purple-500/50 hover:bg-zinc-900/90 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group/item">
                                <span className="text-xs font-semibold text-purple-400 flex items-center gap-1.5">
                                    📊 Algorithmic Difficulty Ratio
                                </span>
                                <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">Check whether a candidate can solve real Hard/Medium problems or only simple Easies.</p>
                            </div>

                            <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 hover:border-emerald-500/50 hover:bg-zinc-900/90 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group/item">
                                <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                                    🧠 AI Hiring Verdict & Questions
                                </span>
                                <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">Instant senior/mid-level evaluation with custom interview signals based on real code.</p>
                            </div>
                        </div>
                    </div>
                </RevealOnScroll>
            </section>

            {/* =========================================================================
                SECTION 4: ALL CAPABILITIES INCLUDED FREE (ZERO RESTRICTIONS)
               ========================================================================= */}
            <section id="included" className="scroll-mt-20 space-y-10 max-w-5xl mx-auto px-4">
                <RevealOnScroll className="text-center space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold">
                        <Sparkles className="w-3.5 h-3.5" /> 100% Free • Zero Paywalls
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                        Every Capability Unlocked for Every Developer
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-400 max-w-lg mx-auto">
                        No subscriptions, no push limits, and no locked analytics. Get full access to every DevPulse Pro tool from day one.
                    </p>
                </RevealOnScroll>

                <RevealOnScroll delay={150}>
                    <div className="p-8 rounded-3xl bg-zinc-900/90 border border-zinc-800 shadow-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-xs text-zinc-300">
                        <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/70">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span><strong>Unlimited 1-Click Folder Pushes:</strong> Publish full project folders & private repos with smart auto-ignore</span>
                        </div>
                        <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/70">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span><strong>Full Candidate Scout:</strong> Audit any developer's GitHub commits & LeetCode scores in seconds</span>
                        </div>
                        <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/70">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span><strong>Deep Commit History:</strong> Inspect complete repository commit logs with bot noise isolation</span>
                        </div>
                        <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/70">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span><strong>Unlimited AI Daily Standups:</strong> Synthesize commits, LeetCode & study notes for Slack/Jira</span>
                        </div>
                        <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/70">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span><strong>Multi-Platform Proof Hub:</strong> Verify & cache CodeChef, GeeksforGeeks, HackerRank & Codeforces</span>
                        </div>
                        <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/70">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span><strong>Pomodoro Study Journal:</strong> Track study streaks, domain badges & daily learning goals</span>
                        </div>
                    </div>
                </RevealOnScroll>
            </section>

            {/* =========================================================================
                SECTION 5: FINAL HIGH-IMPACT CTA & FOOTER
               ========================================================================= */}
            <section className="max-w-5xl mx-auto px-4 text-center space-y-8">
                <RevealOnScroll>
                    <div className="group relative p-10 sm:p-16 rounded-3xl bg-gradient-to-b from-zinc-900 to-zinc-950 border border-zinc-800 hover:border-indigo-500/50 shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500 space-y-6 overflow-hidden">
                        {/* Ambient glow behind CTA */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[200px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none group-hover:bg-indigo-500/20 transition-all duration-500" />

                        <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                            <Zap className="w-7 h-7" />
                        </div>

                        <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight max-w-2xl mx-auto leading-tight">
                            Ready to Build Your Verified Engineering Portfolio?
                        </h2>

                        <p className="text-xs sm:text-sm text-zinc-400 max-w-lg mx-auto leading-relaxed">
                            Join thousands of verified software engineers. Log in with Google or GitHub, link your profiles in 30 seconds, and let your code speak for itself.
                        </p>

                        <div className="pt-2">
                            <button
                                onClick={onOpenAuth}
                                className="px-8 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-[0.98] text-white font-bold text-sm transition-all duration-200 shadow-xl shadow-indigo-600/30 cursor-pointer inline-flex items-center gap-2"
                            >
                                <span>Get Started in 30 Seconds</span>
                                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                            </button>
                        </div>
                    </div>
                </RevealOnScroll>

                {/* Footer */}
                <footer className="pt-8 border-t border-zinc-900 text-xs text-zinc-600 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <span className="font-bold text-zinc-400">DevPulse Pro</span>
                        <span>•</span>
                        <span>Verified Developer Intelligence</span>
                    </div>
                    <p>© 2026 DevPulse Pro. Built for authentic software developers.</p>
                </footer>
            </section>

        </div>
    );
}