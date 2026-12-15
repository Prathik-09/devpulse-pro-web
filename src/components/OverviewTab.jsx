import { useState, useEffect } from 'react';
import {
    GitBranch,
    Code2,
    BookOpen,
    Sparkles,
    ShieldCheck,
    ArrowUpRight,
    Check,
    KeyRound,
    Plus,
    CheckCircle2,
    ExternalLink,
    Trophy,
    FolderUp
} from 'lucide-react';
import CustomPlatformModal from './CustomPlatformModal';

function safeParseStats(json) {
    if (!json) return null;
    try {
        return JSON.parse(json);
    } catch {
        return null;
    }
}

export default function OverviewTab({ user, setActiveTab, onOpenVerify }) {
    const isVerified = Boolean(user?.gitHubUsername && user?.leetCodeUsername);

    // State for Custom Platforms (CodeChef, GFG, HackerRank, Codeforces)
    const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
    const [customPlatforms, setCustomPlatforms] = useState([]);

    // Fetch user's linked platforms
    const loadCustomPlatforms = async () => {
        if (!user?.id) return;
        try {
            const res = await fetch(`/api/platforms/user/${user.id}`);
            if (res.ok) {
                const data = await res.json();
                setCustomPlatforms(data);
            }
        } catch (err) {
            console.error('Failed to load custom platforms', err);
        }
    };

    useEffect(() => {
        let isMounted = true;
        if (!user?.id) return;

        const fetchPlatforms = async () => {
            try {
                const res = await fetch(`/api/platforms/user/${user.id}`);
                if (res.ok && isMounted) {
                    const data = await res.json();
                    setCustomPlatforms(data);
                }
            } catch (err) {
                console.error('Failed to load platforms', err);
            }
        };

        fetchPlatforms();

        return () => {
            isMounted = false;
        };
    }, [user?.id]);

    const verifiedCustomPlatforms = customPlatforms.filter((p) => p.isVerified);

    return (
        <div className="space-y-8 animate-fadeIn">

            {/* 1. Welcome Banner */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900/40 via-zinc-900 to-zinc-900 border border-indigo-500/20 p-8 shadow-xl">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-3">
                            <ShieldCheck className="w-3.5 h-3.5" /> Verified Developer Workspace
                        </div>
                        <h2 className="text-3xl font-bold text-white tracking-tight">
                            Welcome back, {user?.username || 'Developer'}! 👋
                        </h2>
                        <p className="text-sm text-zinc-400 mt-2 max-w-xl leading-relaxed">
                            Your real-time productivity command center is operational. Authenticate ownership of your coding accounts, push local folders straight to GitHub, and generate daily standups in one click.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            onClick={() => setActiveTab('github', 'publisher')}                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-200 font-medium text-sm transition cursor-pointer"
                        >
                            <FolderUp className="w-4 h-4 text-purple-400" /> 1-Click Folder Push
                        </button>
                        <button
                            onClick={() => setActiveTab('ai')}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition shadow-lg shadow-indigo-600/25 cursor-pointer"
                        >
                            <Sparkles className="w-4 h-4" /> Generate Standup
                        </button>
                    </div>
                </div>

                <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
            </div>

            {/* 2. Cryptographic Bio Handshake Verification Card */}
            <div className="p-6 rounded-3xl bg-gradient-to-r from-zinc-900 to-zinc-950 border border-emerald-500/30 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-base font-bold text-white flex items-center gap-2">
                                <KeyRound className="w-5 h-5 text-emerald-400" />
                                Account Ownership Bio Handshake
                            </h3>
                            {isVerified ? (
                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold font-mono flex items-center gap-1">
                                    <Check className="w-3 h-3" /> 100% VERIFIED OWNER
                                </span>
                            ) : (
                                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold font-mono">
                                    ACTION REQUIRED
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-zinc-400 mt-1 max-w-xl leading-relaxed">
                            Connect your personal LeetCode and GitHub profiles using our 30-second Bio Handshake. This guarantees true ownership so nobody can claim your metrics or snoop on your private accounts.
                        </p>
                    </div>

                    <button
                        onClick={onOpenVerify}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-zinc-950 font-extrabold text-xs transition flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20 shrink-0 self-start sm:self-auto"
                    >
                        <ShieldCheck className="w-4 h-4" />
                        {isVerified ? 'Manage Verified Handles' : 'Verify Ownership Handshake'}
                    </button>
                </div>

                {/* Display Verified Badges if linked */}
                {isVerified && (
                    <div className="pt-3 border-t border-zinc-800/80 flex flex-wrap items-center gap-4 text-xs font-mono">
                        <span className="text-zinc-400">Verified Profiles:</span>
                        <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-purple-300">
                            <GitBranch className="w-3.5 h-3.5 text-purple-400" />
                            <span>github.com/{user.gitHubUsername}</span>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-amber-300">
                            <Code2 className="w-3.5 h-3.5 text-amber-400" />
                            <span>leetcode.com/u/{user.leetCodeUsername}</span>
                        </div>
                    </div>
                )}
            </div>

            {/* 3. Specialized Multi-Platform Proof Hub (CodeChef, GFG, HackerRank, Codeforces) */}
            <div className="p-6 rounded-3xl bg-zinc-900/90 border border-zinc-800 shadow-xl space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-1">
                            <Trophy className="w-3.5 h-3.5" /> Specialized Problem-Solving Hub
                        </div>
                        <h3 className="text-lg font-bold text-white tracking-tight">
                            Verified Competitive & Practice Telemetry
                        </h3>
                        <p className="text-xs text-zinc-400 mt-0.5">
                            Showcase verified ratings and badges from CodeChef, GeeksforGeeks, HackerRank, and Codeforces.
                        </p>
                    </div>

                    <button
                        onClick={() => setIsCustomModalOpen(true)}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition flex items-center gap-1.5 shadow-md shadow-indigo-600/20 self-start sm:self-auto cursor-pointer"
                    >
                        <Plus className="w-4 h-4" /> Connect Platform
                    </button>
                </div>

                {/* Display Cards or Empty State */}
                {verifiedCustomPlatforms.length === 0 ? (
                    <div className="p-6 text-center border border-dashed border-zinc-800 rounded-2xl bg-zinc-950/40 space-y-2">
                        <p className="text-xs text-zinc-400 font-medium">No specialized platforms linked yet.</p>
                        <p className="text-[11px] text-zinc-500 max-w-md mx-auto">
                            Click &quot;+ Connect Platform&quot; to link and verify your CodeChef, GeeksforGeeks, HackerRank, or Codeforces accounts via our 30-second token handshake.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {verifiedCustomPlatforms.map((p) => {
                            const stats = safeParseStats(p.cachedStatsJson);
                            const badgeTheme =
                                p.platformType === 'CodeChef'
                                    ? 'border-amber-500/30 text-amber-400'
                                    : p.platformType === 'GeeksforGeeks'
                                        ? 'border-emerald-500/30 text-emerald-400'
                                        : p.platformType === 'HackerRank'
                                            ? 'border-indigo-500/30 text-indigo-400'
                                            : 'border-sky-500/30 text-sky-400';

                            return (
                                <div
                                    key={p.id}
                                    className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800/80 hover:border-zinc-700 transition flex flex-col justify-between space-y-3"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className={`text-xs font-bold uppercase tracking-wider ${badgeTheme}`}>
                                                {p.platformType}
                                            </span>
                                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold font-mono flex items-center gap-1">
                                                <CheckCircle2 className="w-3 h-3" /> VERIFIED
                                            </span>
                                        </div>

                                        <h4 className="text-sm font-bold text-white mt-2 truncate">@{p.handle}</h4>

                                        <p className="text-xs font-mono text-zinc-300 mt-1">
                                            {stats?.Summary || stats?.Rank || 'Profile Active'}
                                        </p>
                                    </div>

                                    <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-[11px]">
                                        <span className="text-zinc-500 font-mono">6h RAM Cache</span>
                                        <a
                                            href={p.profileUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-zinc-400 hover:text-white flex items-center gap-1 transition"
                                        >
                                            <span>Profile</span>
                                            <ExternalLink className="w-3 h-3" />
                                        </a>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* 4. The 4 Interactive Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">

                {/* GitHub Velocity Card */}
                <div
                    onClick={() => setActiveTab('github')}
                    className="group p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-indigo-500/40 transition-all duration-300 shadow-lg cursor-pointer flex flex-col justify-between"
                >
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition">
                                <GitBranch className="w-5 h-5" />
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-purple-400 transition" />
                        </div>
                        <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">GitHub Intelligence</p>
                        <h3 className="text-xl font-bold text-white mt-1">
                            {user?.gitHubUsername ? `@${user.gitHubUsername}` : 'My Repositories'}
                        </h3>
                        <p className="text-xs text-zinc-400 mt-2">Filter Dependabot & Actions to view authentic human commit velocity.</p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-zinc-800/80 flex items-center justify-between text-xs">
                        <span className="text-purple-400 font-medium">Curated Collections</span>
                        <span className="text-zinc-500">Live API</span>
                    </div>
                </div>

                {/* LeetCode Matrix Card */}
                <div
                    onClick={() => setActiveTab('leetcode')}
                    className="group p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-amber-500/40 transition-all duration-300 shadow-lg cursor-pointer flex flex-col justify-between"
                >
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition">
                                <Code2 className="w-5 h-5" />
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-amber-400 transition" />
                        </div>
                        <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">LeetCode Matrix</p>
                        <h3 className="text-xl font-bold text-white mt-1">
                            {user?.leetCodeUsername ? `@${user.leetCodeUsername}` : 'Live Telemetry'}
                        </h3>
                        <p className="text-xs text-zinc-400 mt-2">Track Easy, Medium, and Hard completion rates directly from LeetCode.</p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-zinc-800/80 flex items-center justify-between text-xs">
                        <span className="text-amber-400 font-medium">Interview Readiness</span>
                        <span className="text-zinc-500">Verified</span>
                    </div>
                </div>

                {/* Study Journal Card */}
                <div
                    onClick={() => setActiveTab('study')}
                    className="group p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-emerald-500/40 transition-all duration-300 shadow-lg cursor-pointer flex flex-col justify-between"
                >
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition">
                                <BookOpen className="w-5 h-5" />
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-emerald-400 transition" />
                        </div>
                        <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Study Journal</p>
                        <h3 className="text-xl font-bold text-white mt-1">TIL Notes</h3>
                        <p className="text-xs text-zinc-400 mt-2">Log intentional study hours and retain what you learn every single day.</p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-zinc-800/80 flex items-center justify-between text-xs">
                        <span className="text-emerald-400 font-medium">Hours Recalculator</span>
                        <span className="text-zinc-500">Auto Streak</span>
                    </div>
                </div>

                {/* AI Copilot Card */}
                <div
                    onClick={() => setActiveTab('ai')}
                    className="group p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-indigo-500/40 transition-all duration-300 shadow-lg cursor-pointer flex flex-col justify-between"
                >
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition">
                                <Sparkles className="w-5 h-5" />
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-indigo-400 transition" />
                        </div>
                        <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">AI Copilot</p>
                        <h3 className="text-xl font-bold text-white mt-1">Daily Standup</h3>
                        <p className="text-xs text-zinc-400 mt-2">Synthesizes commits, LeetCode, and study logs into Slack/Teams updates.</p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-zinc-800/80 flex items-center justify-between text-xs">
                        <span className="text-indigo-400 font-medium">1-Click Clipboard</span>
                        <span className="text-zinc-500">AI Powered</span>
                    </div>
                </div>
            </div>

            {/* 5. Featured Tool Spotlight: 1-Click GitHub Folder Push */}
            <div className="relative overflow-hidden p-6 rounded-3xl bg-gradient-to-r from-purple-950/40 via-zinc-900 to-zinc-950 border border-purple-500/30 shadow-xl">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
                    <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-semibold">
                                <FolderUp className="w-3.5 h-3.5" /> Featured Tool • Zero-Terminal Git Push
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[11px] font-bold font-mono">
                                AUTO-IGNORES .env &amp; node_modules
                            </span>
                        </div>
                        <h3 className="text-lg font-bold text-white tracking-tight">
                            1-Click GitHub Project Folder Push
                        </h3>
                        <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">
                            Select any local project folder and push clean commits directly to a new or existing GitHub repository right from your browser — heavy build artifacts (<code className="text-purple-300 font-mono">node_modules</code>, <code className="text-purple-300 font-mono">bin/obj</code>) and secrets (<code className="text-purple-300 font-mono">.env</code>) are filtered out automatically.
                        </p>
                    </div>

                    <button
                        onClick={() => setActiveTab('github', 'publisher')}                        className="px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs transition flex items-center gap-2 shadow-lg shadow-purple-600/25 cursor-pointer shrink-0 self-start md:self-auto"
                    >
                        <FolderUp className="w-4 h-4" />
                        <span>Launch 1-Click Push</span>
                        <ArrowUpRight className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* 6. Custom Platform Verification Modal */}
            <CustomPlatformModal
                isOpen={isCustomModalOpen}
                onClose={() => setIsCustomModalOpen(false)}
                userId={user?.id}
                onPlatformUpdated={loadCustomPlatforms}
            />

        </div>
    );
}