import { useState, useEffect } from 'react';
import {
    X,
    ShieldCheck,
    CheckCircle2,
    Copy,
    Check,
    Loader2,
    ExternalLink,
    Terminal,
    Sparkles,
    Trash2
} from 'lucide-react';

const SUPPORTED_PLATFORMS = [
    { id: 'CodeChef', name: 'CodeChef', category: 'Competitive', color: 'text-amber-400 border-amber-500/30' },
    { id: 'GeeksforGeeks', name: 'GeeksforGeeks', category: 'Problem Solving', color: 'text-emerald-400 border-emerald-500/30' },
    { id: 'HackerRank', name: 'HackerRank', category: 'Interview Prep', color: 'text-indigo-400 border-indigo-500/30' },
    { id: 'Codeforces', name: 'Codeforces', category: 'Competitive', color: 'text-sky-400 border-sky-500/30' }
];

function safeParseStats(json) {
    if (!json) return null;
    try {
        return JSON.parse(json);
    } catch {
        return null;
    }
}

function CustomPlatformModalDialog({ onClose, userId, onPlatformUpdated }) {
    const [platforms, setPlatforms] = useState([]);

    // Form State (resets automatically each time modal opens)
    const [selectedType, setSelectedType] = useState('CodeChef');
    const [handle, setHandle] = useState('');
    const [pendingLink, setPendingLink] = useState(null);
    const [initiating, setInitiating] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [copiedToken, setCopiedToken] = useState(false);
    const [statusMessage, setStatusMessage] = useState({ text: '', isError: false });

    // Event-handler refresh helper
    const loadPlatforms = async () => {
        if (!userId) return;
        try {
            const res = await fetch(`/api/platforms/user/${userId}`);
            if (res.ok) setPlatforms(await res.json());
        } catch (err) {
            console.error('Failed to load platforms', err);
        }
    };

    // Mount fetch using async callback (satisfies React 19 lint rules)
    useEffect(() => {
        if (!userId) return;
        let isSubscribed = true;

        fetch(`/api/platforms/user/${userId}`)
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (isSubscribed && data) {
                    setPlatforms(data);
                }
            })
            .catch((err) => console.error('Failed to load platforms', err));

        return () => {
            isSubscribed = false;
        };
    }, [userId]);

    // Step 1: Initiate link to get token
    const handleInitiate = async (e) => {
        e.preventDefault();
        if (!handle.trim() || !userId) return;

        setInitiating(true);
        setStatusMessage({ text: '', isError: false });

        try {
            const res = await fetch('/api/platforms/initiate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, platformType: selectedType, handle: handle.trim() })
            });

            if (res.ok) {
                const data = await res.json();
                setPendingLink(data);
                await loadPlatforms();
            } else {
                const err = await res.json().catch(() => ({}));
                setStatusMessage({ text: err.message || 'Failed to initiate link.', isError: true });
            }
        } catch {
            setStatusMessage({ text: 'Network error.', isError: true });
        } finally {
            setInitiating(false);
        }
    };

    // Step 2: Verify Token
    const handleVerify = async (platformId) => {
        setVerifying(true);
        setStatusMessage({ text: '', isError: false });

        try {
            const res = await fetch('/api/platforms/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ platformId })
            });

            const data = await res.json();
            if (res.ok) {
                setStatusMessage({ text: data.message, isError: false });
                setPendingLink(null);
                setHandle('');
                await loadPlatforms();
                if (onPlatformUpdated) onPlatformUpdated();
            } else {
                setStatusMessage({ text: data.message, isError: true });
            }
        } catch {
            setStatusMessage({ text: 'Verification check failed.', isError: true });
        } finally {
            setVerifying(false);
        }
    };

    // Unlink
    const handleUnlink = async (platformId) => {
        try {
            const res = await fetch(`/api/platforms/${platformId}?userId=${userId}`, { method: 'DELETE' });
            if (res.ok) {
                await loadPlatforms();
                if (onPlatformUpdated) onPlatformUpdated();
            }
        } catch (err) {
            console.error('Failed to unlink platform', err);
        }
    };

    const handleCopy = (token) => {
        navigator.clipboard.writeText(token);
        setCopiedToken(true);
        setTimeout(() => setCopiedToken(false), 2000);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto">
            <div className="relative w-full max-w-xl rounded-3xl bg-zinc-900 border border-zinc-800 p-6 sm:p-8 shadow-2xl text-zinc-100 my-8 animate-fadeIn space-y-6">

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-5 right-5 text-zinc-400 hover:text-white p-2 rounded-xl hover:bg-zinc-800 transition cursor-pointer"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Header */}
                <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-2">
                        <Sparkles className="w-3.5 h-3.5" /> Multi-Platform Verification
                    </div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">
                        Connect Specialized Platforms
                    </h2>
                    <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                        Prove ownership of your CodeChef, GeeksforGeeks, HackerRank, or Codeforces accounts with a 30-second Bio Handshake.
                    </p>
                </div>

                {/* Linked Platforms List */}
                {platforms.length > 0 && (
                    <div className="space-y-3">
                        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider font-mono">Your Linked Accounts</h4>
                        <div className="space-y-2">
                            {platforms.map((p) => {
                                const stats = safeParseStats(p.cachedStatsJson);
                                return (
                                    <div key={p.id} className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-4">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-bold text-white">{p.platformType}</span>
                                                <span className="text-xs text-zinc-400">@{p.handle}</span>
                                                {p.isVerified ? (
                                                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold font-mono flex items-center gap-1">
                                                        <CheckCircle2 className="w-3 h-3" /> VERIFIED
                                                    </span>
                                                ) : (
                                                    <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold font-mono">
                                                        PENDING
                                                    </span>
                                                )}
                                            </div>
                                            {stats && (
                                                <p className="text-[11px] text-zinc-400 font-mono">
                                                    {stats.Summary || stats.Rank}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {!p.isVerified && (
                                                <button
                                                    onClick={() => handleVerify(p.id)}
                                                    disabled={verifying}
                                                    className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition cursor-pointer"
                                                >
                                                    {verifying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Verify'}
                                                </button>
                                            )}
                                            <a href={p.profileUrl} target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-white p-1.5">
                                                <ExternalLink className="w-4 h-4" />
                                            </a>
                                            <button onClick={() => handleUnlink(p.id)} className="text-zinc-500 hover:text-red-400 p-1.5">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Status Message */}
                {statusMessage.text && (
                    <div className={`p-3 rounded-xl text-xs font-medium border ${statusMessage.isError ? 'bg-red-500/10 border-red-500/30 text-red-300' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'}`}>
                        {statusMessage.text}
                    </div>
                )}

                {/* Handshake Verification Instruction Card */}
                {pendingLink && !pendingLink.isVerified ? (
                    <div className="p-5 rounded-2xl bg-zinc-950 border-2 border-indigo-500/40 space-y-4">
                        <div className="flex items-center gap-2 text-indigo-400">
                            <Terminal className="w-4 h-4" />
                            <h4 className="text-xs font-bold uppercase tracking-wider font-mono">Verification Token Generated</h4>
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed">
                            Paste this token into your <strong>{pendingLink.platformType}</strong> public profile bio / status / about me, then click verify:
                        </p>

                        <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-900 border border-zinc-700">
                            <span className="text-lg font-mono font-extrabold text-white tracking-widest">{pendingLink.verificationToken}</span>
                            <button
                                onClick={() => handleCopy(pendingLink.verificationToken)}
                                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                            >
                                {copiedToken ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                <span>{copiedToken ? 'Copied' : 'Copy'}</span>
                            </button>
                        </div>

                        <button
                            onClick={() => handleVerify(pendingLink.id)}
                            disabled={verifying}
                            className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
                        >
                            {verifying ? <Loader2 className="w-4 h-4 animate-spin text-zinc-950" /> : <CheckCircle2 className="w-4 h-4" />}
                            <span>I've Pasted It — Verify Now</span>
                        </button>
                    </div>
                ) : (
                    /* Add Platform Form */
                    <form onSubmit={handleInitiate} className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-4">
                        <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider font-mono">Link New Platform</h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Platform</label>
                                <select
                                    value={selectedType}
                                    onChange={(e) => setSelectedType(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                                >
                                    {SUPPORTED_PLATFORMS.map((p) => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Your Username / Handle</label>
                                <input
                                    type="text"
                                    required
                                    value={handle}
                                    onChange={(e) => setHandle(e.target.value)}
                                    placeholder="e.g. prathik_09"
                                    className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={initiating}
                            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
                        >
                            {initiating ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                            <span>Generate Verification Token</span>
                        </button>
                    </form>
                )}

            </div>
        </div>
    );
}

export default function CustomPlatformModal({ isOpen, onClose, userId, onPlatformUpdated }) {
    if (!isOpen) return null;

    return (
        <CustomPlatformModalDialog
            onClose={onClose}
            userId={userId}
            onPlatformUpdated={onPlatformUpdated}
        />
    );
}