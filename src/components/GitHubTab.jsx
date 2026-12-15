import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GitHubFolderPush from './GitHubFolderPush';
import {
    GitBranch,
    Bot,
    Sparkles,
    Star,
    GitFork,
    AlertCircle,
    Loader2,
    ExternalLink,
    Code,
    Layers,
    ShieldCheck,
    RefreshCw,
    Unlink,
    FolderUp
} from 'lucide-react';

// Official GitHub Logo (Inline SVG)
function GithubIcon({ className = "w-4 h-4" }) {
    return (
        <svg className={className} fill="currentColor" viewBox="0 0 24 24">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
        </svg>
    );
}

export default function GitHubTab({ onOpenVerify, initialView = 'intelligence' }) {
    const { user, updateUser } = useAuth();
    const verifiedUsername = user?.gitHubUsername || '';

    // Direct initial state calculation avoids cascading render on mount
    const [profile, setProfile] = useState(null);
    const [loadingProfile, setLoadingProfile] = useState(Boolean(verifiedUsername));
    const [profileError, setProfileError] = useState('');

    // Selected Repo Deep-Dive (Bot Noise Meter)
    const [selectedRepo, setSelectedRepo] = useState(null);
    const [excludeBots, setExcludeBots] = useState(true);
    const [repoStats, setRepoStats] = useState(null);
    const [loadingRepoStats, setLoadingRepoStats] = useState(false);

    // Manifest Parser
    const [manifestContent, setManifestContent] = useState(`{\n  "dependencies": {\n    "react": "^19.0.0",\n    "tailwindcss": "^4.0.0",\n    "vite": "^6.0.0"\n  }\n}`);
    const [manifestResult, setManifestResult] = useState(null);
    const [loadingManifest, setLoadingManifest] = useState(false);

    // Sub-view Switcher: 'intelligence' (original analytics) OR 'publisher' (1-click folder push)
    const [subView, setSubView] = useState(initialView);
    const [prevInitialView, setPrevInitialView] = useState(initialView);

    if (initialView !== prevInitialView) {
        setPrevInitialView(initialView);
        setSubView(initialView);
    }

    // Smoothly scroll to top when opening the 1-Click Folder Push view
    useEffect(() => {
        if (subView === 'publisher') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [subView]);

    // 1. Inspect commit stream for a specific repository (Declared first so it can be called safely)
    const inspectRepoCommits = async (ownerName, repoName, botsExcluded) => {
        setSelectedRepo(repoName);
        setLoadingRepoStats(true);
        try {
            const res = await fetch(`/api/github/repo/${ownerName}/${repoName}?excludeBots=${botsExcluded}`);
            if (res.ok) {
                const data = await res.json();
                setRepoStats(data);
            }
        } catch (err) {
            console.error('Failed to load repo commits', err);
        } finally {
            setLoadingRepoStats(false);
        }
    };

    // 2. Fetch Verified Profile on Mount (Asynchronous Subscription Pattern - No cascading setState)
    useEffect(() => {
        if (!verifiedUsername) return;
        let isSubscribed = true;

        fetch(`/api/github/user/${verifiedUsername.trim()}`)
            .then(async (res) => {
                if (!res.ok) throw new Error(`Could not fetch verified profile for '${verifiedUsername}'.`);
                return res.json();
            })
            .then((data) => {
                if (isSubscribed) {
                    setProfile(data);
                    setLoadingProfile(false);
                    if (data.repositories?.length > 0) {
                        inspectRepoCommits(data.username, data.repositories[0].name, true);
                    }
                }
            })
            .catch((err) => {
                if (isSubscribed) {
                    setProfileError(err.message);
                    setProfile(null);
                    setLoadingProfile(false);
                }
            });

        return () => {
            isSubscribed = false;
        };
    }, [verifiedUsername]);

    // 3. Manual Re-Sync Handler (Called on button click - Safe to setState in user events)
    const handleManualReSync = async () => {
        if (!verifiedUsername?.trim()) return;
        setLoadingProfile(true);
        setProfileError('');
        setSelectedRepo(null);
        setRepoStats(null);

        try {
            const res = await fetch(`/api/github/user/${verifiedUsername.trim()}`);
            if (!res.ok) throw new Error(`Could not fetch verified profile for '${verifiedUsername}'.`);
            const data = await res.json();
            setProfile(data);
            if (data.repositories?.length > 0) {
                inspectRepoCommits(data.username, data.repositories[0].name, excludeBots);
            }
        } catch (err) {
            setProfileError(err.message);
            setProfile(null);
        } finally {
            setLoadingProfile(false);
        }
    };

    const handleToggleBots = () => {
        const nextVal = !excludeBots;
        setExcludeBots(nextVal);
        if (profile?.username && selectedRepo) {
            inspectRepoCommits(profile.username, selectedRepo, nextVal);
        }
    };

    // Unlink / Disconnect account to connect another via handshake
    const handleDisconnectAccount = async () => {
        if (!window.confirm(`Are you sure you want to disconnect @${verifiedUsername}? You can connect a different GitHub account using the Bio Handshake.`)) {
            return;
        }

        try {
            await fetch(`/api/user/${user?.id || 1}/handles`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ gitHubUsername: '' })
            });
            updateUser({ gitHubUsername: '' });
            setProfile(null);
        } catch (err) {
            console.error('Error disconnecting handle:', err);
            updateUser({ gitHubUsername: '' });
        }
    };

    // Manifest Parser
    const handleParseManifest = async () => {
        if (!manifestContent.trim()) return;
        setLoadingManifest(true);
        try {
            const res = await fetch('/api/github/parse-manifest', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fileName: 'package.json', content: manifestContent })
            });
            if (res.ok) {
                setManifestResult(await res.json());
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingManifest(false);
        }
    };

    // =========================================================================
    // 🔒 1. UNLINKED VIEW: Prompt for Bio Handshake verification
    // =========================================================================
    if (!verifiedUsername) {
        return (
            <div className="flex flex-col items-center justify-center text-center p-12 bg-zinc-900 border border-zinc-800 rounded-3xl shadow-xl animate-fadeIn">
                <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
                    <GithubIcon className="w-8 h-8 fill-indigo-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">No GitHub Account Synchronized</h3>
                <p className="text-xs text-zinc-400 max-w-md mb-6 leading-relaxed">
                    This is your personal workspace. Complete our 30-second Bio Handshake to link your authentic GitHub profile and start tracking verified repositories.
                </p>
                <button
                    onClick={onOpenVerify}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition flex items-center gap-2 shadow-lg shadow-indigo-600/25 cursor-pointer"
                >
                    <ShieldCheck className="w-4 h-4" /> Connect & Verify GitHub Profile
                </button>
            </div>
        );
    }

    // =========================================================================
    // 👤 2. PERSONAL VERIFIED VIEW
    // =========================================================================
    return (
        <div className="space-y-8 animate-fadeIn">

            {/* Top Workspace Header */}
            <div className="border-b border-zinc-800 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <h2 className="text-2xl font-bold text-white flex items-center gap-2.5">
                            <GitBranch className="w-6 h-6 text-purple-400" />
                            Personal GitHub Intelligence
                        </h2>
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 font-mono">
                            <ShieldCheck className="w-3 h-3" /> VERIFIED OWNER: @{verifiedUsername}
                        </span>
                    </div>
                    <p className="text-xs text-zinc-400">
                        Synchronized with your verified profile. Real-time commit velocity, bot exclusion, and 1-click project publishing.
                    </p>
                </div>

                {/* Personal Actions: Re-Sync and Disconnect/Switch */}
                <div className="flex items-center gap-2 self-start sm:self-auto">
                    <button
                        onClick={handleManualReSync}
                        disabled={loadingProfile}
                        className="px-3.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700/80 border border-zinc-700 text-zinc-200 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        title="Pull latest repositories and commits"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${loadingProfile ? 'animate-spin' : ''}`} />
                        <span>Re-Sync Data</span>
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

            {/* Sub-View Switcher Navigation */}
            <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 p-1.5 rounded-2xl w-fit">
                <button
                    type="button"
                    onClick={() => setSubView('intelligence')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${subView === 'intelligence'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-zinc-400 hover:text-white'
                        }`}
                >
                    <Layers className="w-3.5 h-3.5" /> Repository Intelligence & Audits
                </button>

                <button
                    type="button"
                    onClick={() => setSubView('publisher')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${subView === 'publisher'
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'text-zinc-400 hover:text-white'
                        }`}
                >
                    <FolderUp className="w-3.5 h-3.5" /> 🚀 1-Click Folder Push
                </button>
            </div>

            {/* =====================================================================
                VIEW A: 1-CLICK FOLDER PUBLISHER
               ===================================================================== */}
            {subView === 'publisher' ? (
                <GitHubFolderPush
                    verifiedUsername={verifiedUsername}
                    userRepositories={profile?.repositories || []}
                />
            ) : (
                /* =====================================================================
                   VIEW B: REPOSITORY INTELLIGENCE & AUDITS
                   ===================================================================== */
                <div className="space-y-8 animate-fadeIn">

                    {profileError && (
                        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{profileError}</span>
                        </div>
                    )}

                    {/* Profile Overview Card */}
                    {profile && (
                        <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-900/30 via-zinc-900 to-zinc-900 border border-purple-500/20 shadow-xl space-y-6">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div className="flex items-center gap-4">
                                    <img
                                        src={profile.avatarUrl}
                                        alt={profile.username}
                                        className="w-16 h-16 rounded-2xl border-2 border-purple-500/40 shadow-lg object-cover"
                                    />
                                    <div>
                                        <div className="flex items-center gap-2.5">
                                            <h3 className="text-xl font-extrabold text-white">{profile.name || profile.username}</h3>
                                            <a
                                                href={profile.htmlUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-zinc-400 hover:text-white transition"
                                            >
                                                <ExternalLink className="w-4 h-4" />
                                            </a>
                                        </div>
                                        <p className="text-xs text-purple-300 font-mono mt-0.5">@{profile.username}</p>
                                        {profile.bio && <p className="text-xs text-zinc-400 mt-1 max-w-lg">{profile.bio}</p>}
                                    </div>
                                </div>

                                {/* Quick Metrics */}
                                <div className="flex items-center gap-3">
                                    <div className="p-3 px-4 rounded-xl bg-zinc-950/80 border border-zinc-800 text-center">
                                        <span className="text-[10px] text-zinc-400 uppercase font-bold">Public Repos</span>
                                        <p className="text-lg font-extrabold text-white mt-0.5">{profile.publicReposCount}</p>
                                    </div>

                                    <div className="p-3 px-4 rounded-xl bg-zinc-950/80 border border-zinc-800 text-center">
                                        <span className="text-[10px] text-zinc-400 uppercase font-bold">Total Stars</span>
                                        <p className="text-lg font-extrabold text-amber-400 mt-0.5">★ {profile.totalStarsEarned}</p>
                                    </div>

                                    <div className="p-3 px-4 rounded-xl bg-zinc-950/80 border border-zinc-800 text-center">
                                        <span className="text-[10px] text-zinc-400 uppercase font-bold">Followers</span>
                                        <p className="text-lg font-extrabold text-indigo-400 mt-0.5">{profile.followers}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Top Detected Stack Languages */}
                            {profile.topLanguages?.length > 0 && (
                                <div className="flex items-center gap-2 pt-2 border-t border-zinc-800/80">
                                    <span className="text-xs text-zinc-400 font-medium">Core Tech Stack:</span>
                                    <div className="flex flex-wrap gap-1.5">
                                        {profile.topLanguages.map((lang) => (
                                            <span key={lang} className="px-2.5 py-0.5 rounded-lg bg-zinc-800 text-xs font-mono text-zinc-300 border border-zinc-700/60">
                                                {lang}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Repositories & Bot Meter */}
                    {profile && (
                        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

                            {/* VERIFIED REPOSITORIES LIST (3 columns) */}
                            <div className="lg:col-span-3 space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                                        <Layers className="w-4 h-4 text-purple-400" />
                                        Your Repositories ({profile.repositories?.length || 0})
                                    </h3>
                                    <span className="text-xs text-zinc-500">Click any repo to audit commits</span>
                                </div>

                                <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
                                    {profile.repositories?.map((r) => {
                                        const isSelected = selectedRepo === r.name;
                                        return (
                                            <div
                                                key={r.name}
                                                onClick={() => inspectRepoCommits(profile.username, r.name, excludeBots)}
                                                className={`p-4 rounded-2xl border transition cursor-pointer space-y-2 ${isSelected
                                                    ? 'bg-purple-950/20 border-purple-500/50 shadow-lg'
                                                    : 'bg-zinc-900/80 border-zinc-800 hover:border-zinc-700'
                                                    }`}
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                                            {r.name}
                                                            {r.isFork && (
                                                                <span className="px-1.5 py-0.2 rounded text-[10px] bg-zinc-800 text-zinc-400 border border-zinc-700">
                                                                    Fork
                                                                </span>
                                                            )}
                                                        </h4>
                                                        {r.description ? (
                                                            <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">{r.description}</p>
                                                        ) : (
                                                            <p className="text-xs text-zinc-600 mt-1 italic">No description provided</p>
                                                        )}
                                                    </div>

                                                    <a
                                                        href={r.htmlUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        onClick={(e) => e.stopPropagation()}
                                                        className="text-zinc-500 hover:text-white transition p-1"
                                                    >
                                                        <ExternalLink className="w-3.5 h-3.5" />
                                                    </a>
                                                </div>

                                                <div className="flex items-center justify-between pt-2 border-t border-zinc-800/60 text-xs">
                                                    <div className="flex items-center gap-3">
                                                        <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 font-mono text-[11px]">
                                                            {r.language || 'Code'}
                                                        </span>
                                                        <span className="text-amber-400 font-mono text-[11px] flex items-center gap-1">
                                                            <Star className="w-3 h-3" /> {r.stars}
                                                        </span>
                                                        <span className="text-blue-400 font-mono text-[11px] flex items-center gap-1">
                                                            <GitFork className="w-3 h-3" /> {r.forks}
                                                        </span>
                                                    </div>
                                                    <span className="text-[11px] text-zinc-500 font-mono">
                                                        {new Date(r.updatedAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* COMMIT VELOCITY & BOT FILTER (2 columns) */}
                            <div className="lg:col-span-2 space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                                        <Bot className="w-4 h-4 text-purple-400" />
                                        Commit Velocity & Bot Filter
                                    </h3>

                                    <button
                                        type="button"
                                        onClick={handleToggleBots}
                                        className={`flex items-center gap-2 px-3 py-1 rounded-xl text-xs font-semibold cursor-pointer transition ${excludeBots ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-400'
                                            }`}
                                    >
                                        <Bot className="w-3.5 h-3.5" />
                                        {excludeBots ? 'Bots Excluded' : 'Bots Included'}
                                    </button>
                                </div>

                                {loadingRepoStats ? (
                                    <div className="p-16 text-center text-zinc-500 text-xs bg-zinc-900/60 rounded-2xl border border-zinc-800 flex items-center justify-center gap-2">
                                        <Loader2 className="w-4 h-4 animate-spin text-purple-400" /> Inspecting commits...
                                    </div>
                                ) : repoStats ? (
                                    <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-5 shadow-xl animate-fadeIn">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h4 className="text-sm font-bold text-white">{repoStats.repoName}</h4>
                                                <p className="text-[11px] text-zinc-400">Authentic Human Contributions</p>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-[10px] text-zinc-400 uppercase font-bold">Bot Activity</span>
                                                <p className="text-sm font-bold text-purple-400">{repoStats.botActivityPercentage}%</p>
                                            </div>
                                        </div>

                                        {/* Human vs Bot Counters */}
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-center">
                                                <span className="text-[10px] text-zinc-400 uppercase font-medium">Human Commits</span>
                                                <p className="text-xl font-bold text-emerald-400 mt-0.5">{repoStats.humanCommits}</p>
                                            </div>

                                            <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-center">
                                                <span className="text-[10px] text-zinc-400 uppercase font-medium">Bot Commits</span>
                                                <p className="text-xl font-bold text-purple-400 mt-0.5">{repoStats.botCommits}</p>
                                            </div>
                                        </div>

                                        {/* Recent Commits */}
                                        <div>
                                            <div className="flex items-center justify-between text-xs mb-2">
                                                <span className="font-semibold text-zinc-300">
                                                    Recent Commits ({excludeBots ? 'Clean' : 'All'})
                                                </span>
                                            </div>

                                            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                                                {repoStats.recentCommits?.map((c) => (
                                                    <div key={c.sha} className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800/80 text-xs">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="text-zinc-200 truncate">{c.message}</span>
                                                            <span className="font-mono text-[10px] text-indigo-400 shrink-0">{c.sha}</span>
                                                        </div>
                                                        <div className="flex items-center justify-between text-[10px] text-zinc-500 mt-1">
                                                            <span>@{c.authorLogin}</span>
                                                            {c.isBot && <span className="text-purple-400 font-bold">BOT</span>}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                    </div>
                                ) : (
                                    <div className="p-16 text-center text-zinc-500 text-xs bg-zinc-900/60 rounded-2xl border border-zinc-800">
                                        Select any repository on the left to inspect commit velocity.
                                    </div>
                                )}
                            </div>

                        </div>
                    )}

                    {/* Manifest Parser */}
                    <div className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 shadow-xl space-y-4">
                        <div>
                            <h3 className="text-base font-bold text-white flex items-center gap-2">
                                <Code className="w-4 h-4 text-emerald-400" />
                                Project Stack Auto-Detector (Drop Manifest)
                            </h3>
                            <p className="text-xs text-zinc-400 mt-0.5">
                                Paste your project's <span className="text-zinc-200 font-mono">package.json</span> to auto-tag tech stack badges.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <textarea
                                    rows={4}
                                    value={manifestContent}
                                    onChange={(e) => setManifestContent(e.target.value)}
                                    className="w-full p-3.5 rounded-xl bg-zinc-950 border border-zinc-700/80 text-xs text-zinc-300 font-mono focus:outline-none focus:border-indigo-500 transition"
                                    placeholder="Paste package.json content..."
                                />
                                <button
                                    onClick={handleParseManifest}
                                    disabled={loadingManifest}
                                    className="mt-2.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-600/20 disabled:opacity-50"
                                >
                                    {loadingManifest ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                                    Detect Tech Stack Badges
                                </button>
                            </div>

                            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col justify-between">
                                <div>
                                    <span className="text-xs font-semibold text-zinc-300">Detected Badges</span>
                                    {manifestResult ? (
                                        <div className="mt-3 flex flex-wrap gap-1.5">
                                            {manifestResult.detectedTechStack?.map((tag) => (
                                                <span key={tag} className="px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-zinc-500 mt-3 italic">Click detect to generate badges.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            )}

        </div>
    );
}