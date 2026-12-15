import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    Code2,
    Trophy,
    Target,
    Award,
    CheckCircle2,
    AlertCircle,
    Loader2,
    BarChart3,
    ExternalLink,
    ShieldCheck,
    RefreshCw,
    Unlink
} from 'lucide-react';

export default function LeetCodeTab({ onOpenVerify }) {
    const { user, updateUser } = useAuth();
    const verifiedHandle = user?.leetCodeUsername || '';

    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(Boolean(verifiedHandle));
    const [error, setError] = useState('');

    // Manual Re-Sync Handler (Called on button click)
    const loadVerifiedStats = async (handle) => {
        if (!handle?.trim()) return;

        setLoading(true);
        setError('');

        try {
            const res = await fetch(`/api/leetcode/${handle.trim()}`);
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.message || `LeetCode user '${handle}' not found or profile is private.`);
            }
            const data = await res.json();
            setStats(data);
        } catch (err) {
            setError(err.message);
            setStats(null);
        } finally {
            setLoading(false);
        }
    };

    // Mount / Handle-Change Fetch (Async subscription pattern - React 19 lint-safe)
    useEffect(() => {
        if (!verifiedHandle?.trim()) return;
        let isSubscribed = true;

        fetch(`/api/leetcode/${verifiedHandle.trim()}`)
            .then(async (res) => {
                if (!res.ok) {
                    const err = await res.json().catch(() => ({}));
                    throw new Error(err.message || `LeetCode user '${verifiedHandle}' not found or profile is private.`);
                }
                return res.json();
            })
            .then((data) => {
                if (isSubscribed) {
                    setStats(data);
                    setError('');
                    setLoading(false);
                }
            })
            .catch((err) => {
                if (isSubscribed) {
                    setError(err.message);
                    setStats(null);
                    setLoading(false);
                }
            });

        return () => {
            isSubscribed = false;
        };
    }, [verifiedHandle]);

    // Unlink / Disconnect account to connect another via handshake
    const handleDisconnectAccount = async () => {
        if (!window.confirm(`Are you sure you want to disconnect @${verifiedHandle}? You can connect a different LeetCode account using the Bio Handshake.`)) {
            return;
        }

        try {
            await fetch(`/api/user/${user?.id || 1}/handles`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ leetCodeUsername: '' })
            });
            updateUser({ leetCodeUsername: '' });
            setStats(null);
        } catch (err) {
            console.error('Error disconnecting handle:', err);
            updateUser({ leetCodeUsername: '' });
        }
    };

    const getReadinessLevel = () => {
        if (!stats || stats.totalSolved === 0) return null;
        const hardRatio = stats.hardSolved / stats.totalSolved;
        const medRatio = stats.mediumSolved / stats.totalSolved;

        if (stats.hardSolved >= 20 || (hardRatio > 0.12 && stats.totalSolved > 150)) {
            return { tier: 'FAANG / Tier-1 Ready', color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' };
        }
        if (medRatio > 0.40 || stats.totalSolved > 80) {
            return { tier: 'Core Problem Solver', color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' };
        }
        return { tier: 'Foundation Builder', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' };
    };

    const readiness = getReadinessLevel();

    // =========================================================================
    // 🔒 1. UNLINKED VIEW: Prompt for Bio Handshake verification
    // =========================================================================
    if (!verifiedHandle) {
        return (
            <div className="flex flex-col items-center justify-center text-center p-12 bg-zinc-900 border border-zinc-800 rounded-3xl shadow-xl animate-fadeIn">
                <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-4">
                    <Code2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">No LeetCode Account Synchronized</h3>
                <p className="text-xs text-zinc-400 max-w-md mb-6 leading-relaxed">
                    This is your personal workspace. Complete our 30-second Bio Handshake to link your authentic LeetCode profile and display your verified problem-solving matrix.
                </p>
                <button
                    onClick={onOpenVerify}
                    className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs transition flex items-center gap-2 shadow-lg shadow-amber-600/25 cursor-pointer"
                >
                    <ShieldCheck className="w-4 h-4" /> Connect & Verify LeetCode Profile
                </button>
            </div>
        );
    }

    // =========================================================================
    // 👤 2. PERSONAL VERIFIED VIEW: 100% Locked to Verified Account (NO SEARCH BAR)
    // =========================================================================
    return (
        <div className="space-y-8 animate-fadeIn">

            {/* Top Workspace Header (Replaced search bar with Re-sync & Disconnect) */}
            <div className="border-b border-zinc-800 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <h2 className="text-2xl font-bold text-white flex items-center gap-2.5">
                            <Code2 className="w-6 h-6 text-amber-400" />
                            Personal LeetCode Matrix
                        </h2>
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 font-mono">
                            <ShieldCheck className="w-3 h-3" /> VERIFIED OWNER: @{verifiedHandle}
                        </span>
                    </div>
                    <p className="text-xs text-zinc-400">
                        Live GraphQL analytics tracking your authentic problem-solving mastery.
                    </p>
                </div>

                {/* Personal Actions: Re-Sync and Disconnect/Switch */}
                <div className="flex items-center gap-2 self-start sm:self-auto">
                    <button
                        onClick={() => loadVerifiedStats(verifiedHandle)}
                        disabled={loading}
                        className="px-3.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700/80 border border-zinc-700 text-zinc-200 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        title="Pull latest LeetCode problems and ranking"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                        <span>Re-Sync Stats</span>
                    </button>

                    <button
                        onClick={handleDisconnectAccount}
                        className="px-3.5 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                        title="Disconnect this account and verify a different handle"
                    >
                        <Unlink className="w-3.5 h-3.5" />
                        <span>Disconnect</span>
                    </button>
                </div>
            </div>

            {/* Profile Overview Bar */}
            <div className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                        <Code2 className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-lg font-bold text-white">@{verifiedHandle}</h3>
                            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" /> 100% Authenticated
                            </span>
                        </div>
                        <p className="text-xs text-zinc-400 mt-0.5">Personal LeetCode Matrix</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {readiness && (
                        <div className={`px-3 py-1 rounded-xl border text-xs font-semibold ${readiness.color}`}>
                            ★ {readiness.tier}
                        </div>
                    )}
                    <a
                        href={`https://leetcode.com/u/${verifiedHandle}/`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-xs font-semibold text-amber-400 transition"
                    >
                        <span>View on LeetCode</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                </div>
            </div>

            {/* Loading & Error States */}
            {loading && (
                <div className="p-12 text-center bg-zinc-900/80 border border-zinc-800 rounded-3xl">
                    <Loader2 className="w-8 h-8 text-amber-400 animate-spin mx-auto mb-3" />
                    <p className="text-xs text-zinc-400">Querying LeetCode GraphQL API...</p>
                </div>
            )}

            {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-2xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* Live Stats Results */}
            {stats && !loading && (
                <div className="space-y-6 animate-fadeIn">

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                        <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Total Solved</span>
                                <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                                    <CheckCircle2 className="w-4 h-4" />
                                </div>
                            </div>
                            <p className="text-3xl font-extrabold text-white">{stats.totalSolved}</p>
                            <p className="text-[11px] text-zinc-500 mt-1">out of {stats.totalQuestions} questions</p>
                        </div>

                        <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Global Ranking</span>
                                <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                                    <Trophy className="w-4 h-4" />
                                </div>
                            </div>
                            <p className="text-3xl font-extrabold text-purple-300">
                                {stats.ranking > 0 ? `#${stats.ranking.toLocaleString()}` : 'Top 1%'}
                            </p>
                            <p className="text-[11px] text-zinc-500 mt-1">Worldwide competitive rank</p>
                        </div>

                        <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Acceptance Rate</span>
                                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                                    <Target className="w-4 h-4" />
                                </div>
                            </div>
                            <p className="text-3xl font-extrabold text-emerald-400">{stats.acceptanceRate}%</p>
                            <p className="text-[11px] text-zinc-500 mt-1">Successful submission ratio</p>
                        </div>

                        <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Community Score</span>
                                <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                                    <Award className="w-4 h-4" />
                                </div>
                            </div>
                            <p className="text-3xl font-extrabold text-blue-300">{stats.reputation}</p>
                            <p className="text-[11px] text-zinc-500 mt-1">Discuss & solution points</p>
                        </div>

                    </div>

                    {/* Difficulty Breakdown (Progress Bars) */}
                    <div className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 shadow-xl space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-bold text-white flex items-center gap-2">
                                    <BarChart3 className="w-4 h-4 text-amber-400" />
                                    Difficulty Distribution Matrix
                                </h3>
                                <p className="text-xs text-zinc-400 mt-0.5">
                                    Visual breakdown of accepted problems across difficulty tiers.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-5">

                            <div>
                                <div className="flex items-center justify-between text-xs mb-1.5">
                                    <span className="font-semibold text-emerald-400">Easy</span>
                                    <span className="text-zinc-400 font-mono">
                                        <strong className="text-white">{stats.easySolved}</strong> / {stats.totalEasy} ({stats.easyPercentage}%)
                                    </span>
                                </div>
                                <div className="w-full h-3 rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden">
                                    <div
                                        className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                                        style={{ width: `${Math.min(stats.easyPercentage, 100)}%` }}
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between text-xs mb-1.5">
                                    <span className="font-semibold text-amber-400">Medium</span>
                                    <span className="text-zinc-400 font-mono">
                                        <strong className="text-white">{stats.mediumSolved}</strong> / {stats.totalMedium} ({stats.mediumPercentage}%)
                                    </span>
                                </div>
                                <div className="w-full h-3 rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden">
                                    <div
                                        className="h-full bg-amber-500 rounded-full transition-all duration-500"
                                        style={{ width: `${Math.min(stats.mediumPercentage, 100)}%` }}
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between text-xs mb-1.5">
                                    <span className="font-semibold text-rose-400">Hard</span>
                                    <span className="text-zinc-400 font-mono">
                                        <strong className="text-white">{stats.hardSolved}</strong> / {stats.totalHard} ({stats.hardPercentage}%)
                                    </span>
                                </div>
                                <div className="w-full h-3 rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden">
                                    <div
                                        className="h-full bg-rose-500 rounded-full transition-all duration-500"
                                        style={{ width: `${Math.min(stats.hardPercentage, 100)}%` }}
                                    />
                                </div>
                            </div>

                        </div>
                    </div>

                </div>
            )}

        </div>
    );
}