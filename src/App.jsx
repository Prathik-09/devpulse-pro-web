import { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import OverviewTab from './components/OverviewTab';
import GitHubTab from './components/GitHubTab';
import LeetCodeTab from './components/LeetCodeTab';
import StudyTab from './components/StudyTab';
import AiCopilotTab from './components/AiCopilotTab';
import CandidateScoutTab from './components/CandidateScoutTab';
import AuthModal from './components/AuthModal';
import BioVerificationModal from './components/BioVerificationModal';
import LandingPage from './components/LandingPage';
import ProfileModal from './components/ProfileModal';
import {
    Activity,
    Code2,
    BookOpen,
    Bot,
    Search,
    LogOut,
    LogIn,
    ShieldCheck,
    Loader2,
    AlertCircle,
    Settings,
} from 'lucide-react';

// Official GitHub Logo (Crash-proof inline SVG)
function GithubIcon({ className = "w-4 h-4" }) {
    return (
        <svg className={className} fill="currentColor" viewBox="0 0 24 24">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
        </svg>
    );
}

export default function App() {
    const { user, logout, loginWithToken, updateUser } = useAuth();
    const [activeTab, setActiveTab] = useState('overview');
    const [githubSubView, setGithubSubView] = useState('intelligence');
    const [showLanding, setShowLanding] = useState(false);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [isBioModalOpen, setIsBioModalOpen] = useState(false);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

    // GitHub OAuth Exchange States
    const [isExchangingGitHub, setIsExchangingGitHub] = useState(false);
    const [githubAuthError, setGithubAuthError] = useState('');

    const handleSelectTab = (tab, subView = 'intelligence') => {
        if (tab === 'github') {
            setGithubSubView(subView);
        }
        setActiveTab(tab);
        setShowLanding(false);
    };

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const githubCode = urlParams.get('code');

        if (githubCode) {
            window.history.replaceState({}, document.title, window.location.pathname);

            const exchangeCode = async () => {
                setIsExchangingGitHub(true);
                setGithubAuthError('');

                try {
                    const response = await fetch('/api/auth/github', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ code: githubCode })
                    });

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.message || 'GitHub OAuth failed.');
                    }

                    if (loginWithToken) {
                        loginWithToken(data.token, data.user);
                    } else {
                        localStorage.setItem('devpulse_token', data.token);
                        localStorage.setItem('devpulse_user', JSON.stringify(data.user));
                        updateUser?.(data.user);
                    }
                } catch (err) {
                    console.error('GitHub authentication error:', err);
                    setGithubAuthError(err.message || 'Failed to authenticate with GitHub.');
                } finally {
                    setIsExchangingGitHub(false);
                }
            };

            exchangeCode();
        }
    }, [loginWithToken, updateUser]);

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">

            {/* GitHub OAuth Loading Overlay */}
            {isExchangingGitHub && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md">
                    <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl flex flex-col items-center gap-4 text-center max-w-sm shadow-2xl">
                        <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
                        <div>
                            <h3 className="text-white font-bold text-lg">Signing in with GitHub...</h3>
                            <p className="text-xs text-zinc-400 mt-1">Exchanging your secure authorization token with DevPulse Pro API.</p>
                        </div>
                    </div>
                </div>
            )}

            {/* GitHub OAuth Error Banner */}
            {githubAuthError && (
                <div className="fixed top-5 right-5 z-50 max-w-md bg-red-950/90 border border-red-500/40 text-red-200 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-fadeIn">
                    <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                    <div className="text-xs">{githubAuthError}</div>
                    <button onClick={() => setGithubAuthError('')} className="ml-auto text-zinc-400 hover:text-white cursor-pointer">✕</button>
                </div>
            )}

            {/* Top Navigation Bar */}
            <header className="sticky top-0 z-40 bg-zinc-900/80 backdrop-blur-md border-b border-zinc-800 px-6 py-3.5 flex items-center justify-between">

                {/* Brand (Click to go to Home / Landing Page) */}
                <button
                    type="button"
                    onClick={() => setShowLanding(true)}
                    className="flex items-center gap-3 cursor-pointer hover:opacity-90 transition text-left"
                    title="Go to Home / Landing Page"
                >
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                        <Activity className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="font-bold text-base tracking-tight text-white">DevPulse Pro</span>
                            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                                Workspace
                            </span>
                        </div>
                    </div>
                </button>

                {/* Tab Switcher (Only visible when logged in) */}
                {user && (
                    <nav className="hidden md:flex items-center gap-1 bg-zinc-900 border border-zinc-800 p-1 rounded-2xl">
                        <button
                            onClick={() => handleSelectTab('overview')}
                            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${!showLanding && activeTab === 'overview' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
                                }`}
                        >
                            <Activity className="w-3.5 h-3.5" /> Overview
                        </button>

                        <button
                            onClick={() => handleSelectTab('github')}
                            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${!showLanding && activeTab === 'github' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
                                }`}
                        >
                            <GithubIcon className="w-3.5 h-3.5" /> GitHub
                        </button>

                        <button
                            onClick={() => handleSelectTab('leetcode')}
                            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${!showLanding && activeTab === 'leetcode' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
                                }`}
                        >
                            <Code2 className="w-3.5 h-3.5" /> LeetCode
                        </button>

                        <button
                            onClick={() => handleSelectTab('study')}
                            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${!showLanding && activeTab === 'study' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
                                }`}
                        >
                            <BookOpen className="w-3.5 h-3.5" /> Study Log
                        </button>

                        <button
                            onClick={() => handleSelectTab('ai')}
                            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${!showLanding && activeTab === 'ai' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
                                }`}
                        >
                            <Bot className="w-3.5 h-3.5" /> AI Copilot
                        </button>

                        <button
                            onClick={() => handleSelectTab('scout')}
                            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${!showLanding && activeTab === 'scout' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
                                }`}
                        >
                            <Search className="w-3.5 h-3.5" />
                            <span>Candidate Scout</span>
                        </button>
                    </nav>
                )}

                {/* Right Actions */}
                <div className="flex items-center gap-3">
                    {user ? (
                        <>
                            <button
                                onClick={() => setIsBioModalOpen(true)}
                                className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-3 py-1.5 rounded-xl transition cursor-pointer"
                                title="Verify your GitHub and LeetCode profiles"
                            >
                                <ShieldCheck className="w-3.5 h-3.5" />
                                <span>Verify Bio</span>
                            </button>

                            {/* User Profile Pill */}
                            <div className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 p-1 pl-1.5 rounded-2xl hover:border-zinc-700 transition">
                                <button
                                    onClick={() => setIsProfileModalOpen(true)}
                                    className="flex items-center gap-2 px-2 py-1 rounded-xl hover:bg-zinc-800 transition cursor-pointer text-left"
                                    title="View and edit profile details"
                                >
                                    <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white text-[11px] font-bold overflow-hidden shrink-0">
                                        {user.avatarUrl ? (
                                            <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            (user.username || user.email || 'U').charAt(0).toUpperCase()
                                        )}
                                    </div>
                                    <span className="text-xs font-semibold text-zinc-200 hover:text-white transition">
                                        {user.username || user.email?.split('@')[0]}
                                    </span>
                                    <Settings className="w-3.5 h-3.5 text-zinc-400 hover:text-white transition" />
                                </button>

                                <button
                                    onClick={() => {
                                        setShowLanding(false);
                                        logout();
                                    }}
                                    className="text-zinc-400 hover:text-red-400 transition p-1.5 rounded-lg hover:bg-zinc-800 cursor-pointer"
                                    title="Sign Out"
                                >
                                    <LogOut className="w-4 h-4" />
                                </button>
                            </div>
                        </>
                    ) : (
                        <button
                            onClick={() => setIsAuthModalOpen(true)}
                            className="flex items-center gap-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-xl transition cursor-pointer shadow-md shadow-indigo-600/20"
                        >
                            <LogIn className="w-4 h-4" /> Sign In
                        </button>
                    )}
                </div>
            </header>

            {/* Mobile Tab Bar */}
            {user && (
                <div className="md:hidden flex overflow-x-auto bg-zinc-900 border-b border-zinc-800 p-2 gap-1.5">
                    {['overview', 'github', 'leetcode', 'study', 'ai', 'scout'].map((t) => (
                        <button
                            key={t}
                            onClick={() => handleSelectTab(t)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize whitespace-nowrap ${!showLanding && activeTab === t ? 'bg-indigo-600 text-white' : 'text-zinc-400'
                                }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            )}

            {/* Main Content */}
            <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8">
                {(!user || showLanding) ? (
                    <LandingPage
                        onOpenAuth={() => {
                            if (user) {
                                handleSelectTab('overview');
                            } else {
                                setIsAuthModalOpen(true);
                            }
                        }}
                    />
                ) : (
                    <>
                        {activeTab === 'overview' && (
                            <OverviewTab
                                user={user}
                                setActiveTab={handleSelectTab}
                                onOpenVerify={() => setIsBioModalOpen(true)}
                                onOpenBioModal={() => setIsBioModalOpen(true)}
                                onOpenProfile={() => setIsProfileModalOpen(true)}
                            />
                        )}
                        {activeTab === 'github' && (
                            <GitHubTab
                                onOpenVerify={() => setIsBioModalOpen(true)}
                                initialView={githubSubView}
                            />
                        )}
                        {activeTab === 'leetcode' && <LeetCodeTab onOpenVerify={() => setIsBioModalOpen(true)} />}
                        {activeTab === 'study' && <StudyTab />}
                        {activeTab === 'ai' && <AiCopilotTab user={user} />}
                        {activeTab === 'scout' && <CandidateScoutTab />}
                    </>
                )}
            </main>

            {/* Modals */}
            <AuthModal
                isOpen={isAuthModalOpen}
                onClose={() => setIsAuthModalOpen(false)}
            />

            <BioVerificationModal
                isOpen={isBioModalOpen}
                onClose={() => setIsBioModalOpen(false)}
            />

            <ProfileModal
                isOpen={isProfileModalOpen}
                onClose={() => setIsProfileModalOpen(false)}
                onOpenVerify={() => setIsBioModalOpen(true)}
            />

        </div>
    );
}