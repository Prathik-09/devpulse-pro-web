import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    X,
    Copy,
    Check,
    ShieldCheck,
    AlertCircle,
    Loader2,
    ExternalLink,
    Code2,
    CheckCircle2
} from 'lucide-react';

// GitHub SVG Logo
function GithubIcon({ className = "w-4 h-4" }) {
    return (
        <svg className={className} fill="currentColor" viewBox="0 0 24 24">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
        </svg>
    );
}

function BioVerificationModalDialog({ onClose }) {
    const { user, updateUser } = useAuth();

    // Platform selection: 'leetcode' or 'github'
    const [platform, setPlatform] = useState('leetcode');
    const [handle, setHandle] = useState(() => user?.leetCodeUsername || '');

    // Unique verification token tied to user ID
    const verificationCode = `devpulse-verify-${user?.id || 1}-${user?.username || 'dev'}`;

    const [copied, setCopied] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleCopyCode = () => {
        navigator.clipboard.writeText(verificationCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        if (!handle.trim()) return;

        setVerifying(true);
        setError('');
        setSuccess('');

        try {
            const userId = user?.id || 1;
            const res = await fetch(`/api/user/${userId}/verify-bio`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    platform,
                    username: handle.trim(),
                    verificationCode
                })
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || 'Bio verification failed.');
            }

            if (platform === 'leetcode') {
                updateUser({ leetCodeUsername: handle.trim() });
            } else {
                updateUser({ gitHubUsername: handle.trim() });
            }

            setSuccess(`Ownership 100% verified! Connected to @${handle.trim()}.`);
            setTimeout(() => {
                onClose();
            }, 1400);
        } catch (err) {
            setError(err.message);
        } finally {
            setVerifying(false);
        }
    };

    const settingsUrl = platform === 'leetcode'
        ? 'https://leetcode.com/profile/'
        : 'https://github.com/settings/profile';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
            <div className="relative w-full max-w-xl rounded-3xl bg-zinc-900 border border-zinc-800 p-8 shadow-2xl text-zinc-100 animate-fadeIn">

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-5 right-5 text-zinc-400 hover:text-white transition p-1.5 rounded-lg hover:bg-zinc-800 cursor-pointer"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Modal Header */}
                <div className="text-center mb-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-3">
                        <ShieldCheck className="w-3.5 h-3.5" /> 30-Second Bio Handshake
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                        Verify Profile Ownership
                    </h2>
                    <p className="text-xs text-zinc-400 mt-1.5 max-w-md mx-auto">
                        Prove authentic ownership of your account so nobody else can claim your metrics or snoop on your private dashboard.
                    </p>
                </div>

                {/* Platform Selector */}
                <div className="grid grid-cols-2 gap-3 mb-6 bg-zinc-950 p-1.5 rounded-2xl border border-zinc-800">
                    <button
                        type="button"
                        onClick={() => {
                            setPlatform('leetcode');
                            setHandle(user?.leetCodeUsername || '');
                            setError('');
                        }}
                        className={`py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer ${platform === 'leetcode'
                            ? 'bg-amber-500/15 border border-amber-500/30 text-amber-400 shadow-sm'
                            : 'text-zinc-400 hover:text-white'
                            }`}
                    >
                        <Code2 className="w-4 h-4" /> Verify LeetCode
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setPlatform('github');
                            setHandle(user?.gitHubUsername || '');
                            setError('');
                        }}
                        className={`py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer ${platform === 'github'
                            ? 'bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 shadow-sm'
                            : 'text-zinc-400 hover:text-white'
                            }`}
                    >
                        <GithubIcon className="w-4 h-4 fill-indigo-400" /> Verify GitHub
                    </button>
                </div>

                {/* Success Alert */}
                {success && (
                    <div className="mb-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-center gap-2.5 animate-fadeIn">
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                        <span>{success}</span>
                    </div>
                )}

                {/* Error Alert */}
                {error && (
                    <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium flex items-center gap-2 animate-fadeIn">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Step-by-Step Instructions */}
                <div className="space-y-4 mb-6">
                    <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                            1. Copy Your Verification Key
                        </span>
                        <div className="flex items-center gap-2">
                            <code className="flex-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700/80 text-xs font-mono text-emerald-400 truncate select-all">
                                {verificationCode}
                            </code>
                            <button
                                type="button"
                                onClick={handleCopyCode}
                                className="px-3.5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer shrink-0"
                            >
                                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                <span>{copied ? 'Copied!' : 'Copy'}</span>
                            </button>
                        </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                            {platform === 'leetcode'
                                ? '2. Paste into LeetCode "ReadMe"'
                                : '2. Paste into GitHub "Bio" & Save Profile'}
                        </span>

                        {platform === 'leetcode' ? (
                            <p className="text-xs text-zinc-400 leading-relaxed">
                                Go to LeetCode <strong className="text-white">Settings &gt; General</strong>, scroll down to the bottom row labeled <strong className="text-amber-400">"ReadMe"</strong>, paste your key, and save!
                            </p>
                        ) : (
                            <p className="text-xs text-zinc-400 leading-relaxed">
                                Go to GitHub <strong className="text-white">Settings &gt; Public profile</strong>, paste your key into the <strong className="text-indigo-400">"Bio"</strong> text box, and click <strong className="text-white">Update profile</strong>!
                            </p>
                        )}

                        <a
                            href={settingsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition pt-1"
                        >
                            <span>Open {platform === 'leetcode' ? 'LeetCode Settings' : 'GitHub Profile Settings'}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                    </div>
                </div>

                {/* Step 3: Handle Input and Audit Trigger */}
                <form onSubmit={handleVerify} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                            Your {platform === 'leetcode' ? 'LeetCode' : 'GitHub'} Username
                        </label>
                        <input
                            type="text"
                            required
                            disabled={verifying}
                            value={handle}
                            onChange={(e) => setHandle(e.target.value)}
                            placeholder={platform === 'leetcode' ? 'e.g. your_leetcode_handle' : 'e.g. your_github_handle'}
                            className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 font-mono transition"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={verifying || Boolean(success)}
                        className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-600/25 disabled:opacity-50"
                    >
                        {verifying ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin text-zinc-950" />
                                <span>Verifying {platform === 'leetcode' ? 'ReadMe' : 'Bio'} On-Chain...</span>
                            </>
                        ) : (
                            <>
                                <ShieldCheck className="w-4 h-4" />
                                <span>Verify Ownership & Connect</span>
                            </>
                        )}
                    </button>
                </form>

            </div>
        </div>
    );
}

export default function BioVerificationModal({ isOpen, onClose }) {
    if (!isOpen) return null;
    return <BioVerificationModalDialog onClose={onClose} />;
}