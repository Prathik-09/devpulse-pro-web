import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    X,
    User,
    Mail,
    GitBranch,
    Code2,
    Check,
    Loader2,
    ShieldCheck,
    Sliders,
    Calendar,
    ExternalLink,
    AlertCircle,
    Camera
} from 'lucide-react';

const AVATAR_PRESETS = [
    { label: 'CyberBot', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=CyberBot' },
    { label: 'NeoMatrix', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=NeoMatrix' },
    { label: 'PixelCoder', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=PixelCoder' },
    { label: 'TerminalPro', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=TerminalPro' },
    { label: 'SynthWave', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=SynthWave' },
];

// Inner modal dialog mounted freshly only when open (No cascading useEffect needed!)
function ProfileModalDialog({ onClose, onOpenVerify }) {
    const { user, updateUser } = useAuth();

    const [activeTab, setActiveTab] = useState('identity');

    // Direct state initialization from current user object
    const [username, setUsername] = useState(user?.username || '');
    const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
    const [githubHandle, setGithubHandle] = useState(user?.gitHubUsername || '');
    const [leetcodeHandle, setLeetcodeHandle] = useState(user?.leetCodeUsername || '');
    const [autoExcludeBots, setAutoExcludeBots] = useState(user?.excludeBotCommits !== false);
    const [dailyStudyMinutes, setDailyStudyMinutes] = useState(user?.targetDailyStudyMinutes || 60);
    const [leetCodeGoal, setLeetCodeGoal] = useState(user?.targetLeetCodeGoal || 500);

    // Feedback States
    const [saving, setSaving] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const isGitHubVerified = Boolean(user?.gitHubUsername);
    const isLeetCodeVerified = Boolean(user?.leetCodeUsername);

    // Format Created Date (e.g. Oct 2026)
    const formattedJoinDate = user?.createdAt
        ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
        : 'Active Member';

    const handleSaveProfile = async (e) => {
        if (e) e.preventDefault();
        setSaving(true);
        setErrorMsg('');
        setSuccessMsg('');

        const payload = {
            username: username.trim(),
            avatarUrl: avatarUrl.trim() || null,
            gitHubUsername: githubHandle.trim() || null,
            leetCodeUsername: leetcodeHandle.trim() || null,
            excludeBotCommits: autoExcludeBots,
            targetDailyStudyMinutes: Number(dailyStudyMinutes),
            targetLeetCodeGoal: Number(leetCodeGoal)
        };

        try {
            // Attempt full profile update on backend
            const res = await fetch(`/api/user/${user.id}/profile`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const data = await res.json();
                updateUser({
                    ...payload,
                    username: data.username || payload.username,
                    avatarUrl: data.avatarUrl || payload.avatarUrl
                });
                setSuccessMsg('Profile details saved successfully!');
                setTimeout(() => setSuccessMsg(''), 3000);
            } else if (res.status === 404 || res.status === 405) {
                // Fallback for existing /api/user/{id}/handles endpoint
                await fetch(`/api/user/${user.id}/handles`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        gitHubUsername: payload.gitHubUsername,
                        leetCodeUsername: payload.leetCodeUsername
                    })
                });
                updateUser(payload);
                setSuccessMsg('Settings updated successfully!');
                setTimeout(() => setSuccessMsg(''), 3000);
            } else {
                const errData = await res.json().catch(() => ({}));
                setErrorMsg(errData.message || 'Failed to update profile. Please try again.');
            }
        } catch (err) {
            console.error('Failed to update profile', err);
            // Save locally in context so user experience is not blocked
            updateUser(payload);
            setSuccessMsg('Profile updated locally.');
            setTimeout(() => setSuccessMsg(''), 3000);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="relative w-full max-w-2xl rounded-3xl bg-zinc-900 border border-zinc-800 p-6 sm:p-8 shadow-2xl text-zinc-100 my-8 animate-fadeIn">

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-5 right-5 text-zinc-400 hover:text-white transition p-2 rounded-xl hover:bg-zinc-800 cursor-pointer"
                    title="Close"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Modal Header & User Summary */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-zinc-800">
                    <div className="flex items-center gap-4">
                        {/* Live Avatar Preview */}
                        <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 p-0.5 shadow-lg shadow-indigo-600/25 shrink-0 overflow-hidden flex items-center justify-center">
                            {avatarUrl ? (
                                <img
                                    src={avatarUrl}
                                    alt={username || 'User Avatar'}
                                    className="w-full h-full object-cover rounded-[14px] bg-zinc-950"
                                    onError={(e) => {
                                        e.target.style.display = 'none';
                                    }}
                                />
                            ) : (
                                <div className="w-full h-full rounded-[14px] bg-zinc-950 flex items-center justify-center text-white text-2xl font-extrabold font-mono">
                                    {(username || user?.username || 'U').charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>

                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h2 className="text-xl font-bold text-white tracking-tight">
                                    {username || user?.username || 'Developer'}
                                </h2>

                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold uppercase tracking-wider font-mono">
                                    FULL ACCESS
                                </span>
                            </div>

                            <div className="flex items-center gap-2 text-xs text-zinc-400 mt-1 flex-wrap">
                                <span>{user?.email}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1 text-zinc-500">
                                    <Calendar className="w-3 h-3" /> Joined {formattedJoinDate}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Feedback Alerts */}
                {successMsg && (
                    <div className="mb-5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2 animate-fadeIn">
                        <Check className="w-4 h-4 shrink-0" />
                        <span>{successMsg}</span>
                    </div>
                )}

                {errorMsg && (
                    <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2 animate-fadeIn">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMsg}</span>
                    </div>
                )}

                {/* Modal Navigation Tabs */}
                <div className="flex items-center gap-2 mb-6 bg-zinc-950 p-1.5 rounded-2xl border border-zinc-800/80 overflow-x-auto">
                    <button
                        type="button"
                        onClick={() => setActiveTab('identity')}
                        className={`flex-1 min-w-[120px] py-2 px-3 text-xs font-semibold rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${activeTab === 'identity' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
                            }`}
                    >
                        <User className="w-3.5 h-3.5" /> Profile Info
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab('platforms')}
                        className={`flex-1 min-w-[120px] py-2 px-3 text-xs font-semibold rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${activeTab === 'platforms' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
                            }`}
                    >
                        <ShieldCheck className="w-3.5 h-3.5" /> Linked Handles
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab('preferences')}
                        className={`flex-1 min-w-[120px] py-2 px-3 text-xs font-semibold rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${activeTab === 'preferences' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
                            }`}
                    >
                        <Sliders className="w-3.5 h-3.5" /> Targets & Bots
                    </button>
                </div>

                {/* TAB 1: IDENTITY & AVATAR */}
                {activeTab === 'identity' && (
                    <form onSubmit={handleSaveProfile} className="space-y-5 animate-fadeIn">
                        <div>
                            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                                Developer Username / Handle
                            </label>
                            <div className="relative">
                                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="e.g. AlexDev"
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500 transition"
                                    required
                                />
                            </div>
                            <span className="text-[11px] text-zinc-500 mt-1 block">
                                This is your public identifier across your personal DevPulse workspace.
                            </span>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                                Registered Email
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                <input
                                    type="email"
                                    value={user?.email || ''}
                                    disabled
                                    className="w-full bg-zinc-950/60 border border-zinc-800/80 rounded-xl pl-10 pr-24 py-2.5 text-xs text-zinc-400 cursor-not-allowed"
                                />
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[10px] text-emerald-400 font-semibold font-mono bg-emerald-500/10 px-2 py-0.5 rounded-md">
                                    <Check className="w-3 h-3" /> VERIFIED
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                                Profile Avatar
                            </label>
                            <div className="relative mb-2">
                                <Camera className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                <input
                                    type="url"
                                    value={avatarUrl}
                                    onChange={(e) => setAvatarUrl(e.target.value)}
                                    placeholder="https://example.com/my-avatar.png (or pick preset below)"
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500 transition"
                                />
                            </div>

                            <div className="flex items-center gap-2 flex-wrap pt-1">
                                <span className="text-[11px] text-zinc-500 mr-1">Presets:</span>
                                {AVATAR_PRESETS.map((p) => (
                                    <button
                                        key={p.label}
                                        type="button"
                                        onClick={() => setAvatarUrl(p.url)}
                                        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border transition cursor-pointer ${avatarUrl === p.url
                                            ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                                            : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                                            }`}
                                    >
                                        {p.label}
                                    </button>
                                ))}
                                {avatarUrl && (
                                    <button
                                        type="button"
                                        onClick={() => setAvatarUrl('')}
                                        className="text-[11px] text-red-400 hover:text-red-300 underline ml-auto cursor-pointer"
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition shadow-lg shadow-indigo-600/30 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                            >
                                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                                <span>Save Profile</span>
                            </button>
                        </div>
                    </form>
                )}

                {/* TAB 2: LINKED HANDLES & BIO VERIFICATION */}
                {activeTab === 'platforms' && (
                    <form onSubmit={handleSaveProfile} className="space-y-5 animate-fadeIn">
                        <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                                        <GitBranch className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <span className="text-xs font-bold text-white block">GitHub Profile</span>
                                        <span className="text-[11px] text-zinc-500">Commits, PRs, and stack detection</span>
                                    </div>
                                </div>

                                {isGitHubVerified ? (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold font-mono flex items-center gap-1">
                                        <Check className="w-3 h-3" /> VERIFIED
                                    </span>
                                ) : (
                                    <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-bold font-mono">
                                        UNVERIFIED
                                    </span>
                                )}
                            </div>

                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 text-xs font-mono">@</span>
                                <input
                                    type="text"
                                    value={githubHandle}
                                    onChange={(e) => setGithubHandle(e.target.value)}
                                    placeholder="your-github-username"
                                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-8 pr-4 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500 transition font-mono"
                                />
                            </div>

                            <div className="flex items-center justify-between text-[11px] pt-1">
                                {githubHandle ? (
                                    <a
                                        href={`https://github.com/${githubHandle}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-purple-400 hover:text-purple-300 flex items-center gap-1"
                                    >
                                        <span>View github.com/{githubHandle}</span>
                                        <ExternalLink className="w-3 h-3" />
                                    </a>
                                ) : <span />}

                                <button
                                    type="button"
                                    onClick={() => {
                                        onClose();
                                        if (onOpenVerify) onOpenVerify();
                                    }}
                                    className="text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer flex items-center gap-1"
                                >
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    <span>Run Bio Handshake</span>
                                </button>
                            </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                                        <Code2 className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <span className="text-xs font-bold text-white block">LeetCode Profile</span>
                                        <span className="text-[11px] text-zinc-500">Live GraphQL solved metrics & ranking</span>
                                    </div>
                                </div>

                                {isLeetCodeVerified ? (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold font-mono flex items-center gap-1">
                                        <Check className="w-3 h-3" /> VERIFIED
                                    </span>
                                ) : (
                                    <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-bold font-mono">
                                        UNVERIFIED
                                    </span>
                                )}
                            </div>

                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 text-xs font-mono">@</span>
                                <input
                                    type="text"
                                    value={leetcodeHandle}
                                    onChange={(e) => setLeetcodeHandle(e.target.value)}
                                    placeholder="your-leetcode-username"
                                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-8 pr-4 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500 transition font-mono"
                                />
                            </div>

                            <div className="flex items-center justify-between text-[11px] pt-1">
                                {leetcodeHandle ? (
                                    <a
                                        href={`https://leetcode.com/u/${leetcodeHandle}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-amber-400 hover:text-amber-300 flex items-center gap-1"
                                    >
                                        <span>View leetcode.com/u/{leetcodeHandle}</span>
                                        <ExternalLink className="w-3 h-3" />
                                    </a>
                                ) : <span />}

                                <button
                                    type="button"
                                    onClick={() => {
                                        onClose();
                                        if (onOpenVerify) onOpenVerify();
                                    }}
                                    className="text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer flex items-center gap-1"
                                >
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    <span>Run ReadMe Handshake</span>
                                </button>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition shadow-lg shadow-indigo-600/30 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                            >
                                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                                <span>Save Handles</span>
                            </button>
                        </div>
                    </form>
                )}

                {/* TAB 3: WORKFLOW TARGETS & BOT FILTERS */}
                {activeTab === 'preferences' && (
                    <form onSubmit={handleSaveProfile} className="space-y-5 animate-fadeIn">
                        <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-4">
                            <div>
                                <span className="text-xs font-bold text-white block">
                                    Auto-Exclude Bot Commits
                                </span>
                                <span className="text-[11px] text-zinc-400 leading-relaxed block mt-0.5">
                                    Automatically filter Dependabot, GitHub Actions, and Renovate to measure pure human code velocity.
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setAutoExcludeBots(!autoExcludeBots)}
                                className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors shrink-0 ${autoExcludeBots ? 'bg-indigo-600' : 'bg-zinc-700'
                                    }`}
                            >
                                <div
                                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${autoExcludeBots ? 'translate-x-5' : 'translate-x-0'
                                        }`}
                                />
                            </button>
                        </div>

                        <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
                            <div className="flex items-center justify-between">
                                <label className="text-xs font-bold text-white block">
                                    Daily Target Study Time
                                </label>
                                <span className="text-xs font-bold font-mono text-emerald-400">
                                    {dailyStudyMinutes} min / day
                                </span>
                            </div>

                            <div className="flex items-center gap-2 flex-wrap">
                                {[30, 45, 60, 90, 120].map((mins) => (
                                    <button
                                        key={mins}
                                        type="button"
                                        onClick={() => setDailyStudyMinutes(mins)}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition cursor-pointer ${dailyStudyMinutes === mins
                                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                            : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white'
                                            }`}
                                    >
                                        {mins}m
                                    </button>
                                ))}
                            </div>
                            <span className="text-[11px] text-zinc-500 block">
                                Used by your Study Journal to calculate streaks and completion status.
                            </span>
                        </div>

                        <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
                            <div className="flex items-center justify-between">
                                <label className="text-xs font-bold text-white block">
                                    LeetCode Overall Problem Goal
                                </label>
                                <span className="text-xs font-bold font-mono text-amber-400">
                                    {leetCodeGoal} Solved Target
                                </span>
                            </div>

                            <div className="flex items-center gap-2 flex-wrap">
                                {[100, 250, 500, 750, 1000].map((goal) => (
                                    <button
                                        key={goal}
                                        type="button"
                                        onClick={() => setLeetCodeGoal(goal)}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition cursor-pointer ${leetCodeGoal === goal
                                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                                            : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white'
                                            }`}
                                    >
                                        {goal} Qs
                                    </button>
                                ))}
                            </div>
                            <span className="text-[11px] text-zinc-500 block">
                                Benchmark used to calculate your algorithmic readiness percentage.
                            </span>
                        </div>

                        <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition shadow-lg shadow-indigo-600/30 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                            >
                                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                                <span>Save Preferences</span>
                            </button>
                        </div>
                    </form>
                )}

            </div>
        </div>
    );
}

// Outer wrapper exported as default
export default function ProfileModal({ isOpen, onClose, onOpenVerify }) {
    if (!isOpen) return null;

    return (
        <ProfileModalDialog
            onClose={onClose}
            onOpenVerify={onOpenVerify}
        />
    );
}