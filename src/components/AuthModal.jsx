import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useGoogleLogin } from '@react-oauth/google';
import {
    X,
    Lock,
    Mail,
    User,
    Sparkles,
    ArrowRight,
    Eye,
    EyeOff,
    CheckCircle2,
    Loader2,
    AlertCircle
} from 'lucide-react';

// GitHub SVG Logo
function GithubIcon({ className = "w-4 h-4" }) {
    return (
        <svg className={className} fill="currentColor" viewBox="0 0 24 24">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
        </svg>
    );
}

// Safe Google Button (Adapts text for Login vs Register)
function SafeGoogleButton({ onGoogleSuccess, onError, disabled, isLogin }) {
    const isConfigured = Boolean(
        import.meta.env.VITE_GOOGLE_CLIENT_ID &&
        !import.meta.env.VITE_GOOGLE_CLIENT_ID.includes('your_client_id_here')
    );

    let googleLogin;
    try {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        googleLogin = useGoogleLogin({
            onSuccess: onGoogleSuccess,
            onError: () => onError('Google popup closed or authorization failed.')
        });
    } catch {
        googleLogin = null;
    }

    const handleClick = () => {
        if (!isConfigured) {
            onError('Google Client ID not configured. Please add VITE_GOOGLE_CLIENT_ID in .env!');
            return;
        }
        if (googleLogin) googleLogin();
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            disabled={disabled}
            className="w-full py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700/80 border border-zinc-700 text-xs font-semibold text-white transition flex items-center justify-center gap-3 cursor-pointer shadow-sm disabled:opacity-50"
        >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>{isLogin ? 'Sign in with Google' : 'Sign up with Google'}</span>
        </button>
    );
}

export default function AuthModal({ isOpen, onClose }) {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const { login, register, loginWithToken } = useAuth();
    if (!isOpen) return null;

    const resetForm = () => {
        setUsername('');
        setEmail('');
        setPassword('');
        setShowPassword(false);
        setError('');
        setSuccess('');
        setLoading(false);
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const toggleMode = () => {
        setIsLogin(!isLogin);
        resetForm();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const cleanIdentifier = email.trim();
            if (isLogin) {
                await login(cleanIdentifier, password);
                setSuccess('Successfully logged in! Opening workspace...');
            } else {
                await register(username.trim(), cleanIdentifier, password);
                setSuccess('Account created successfully! Welcome to DevPulse Pro.');
            }

            setTimeout(() => {
                handleClose();
            }, 600);

        } catch (err) {
            setError(err.message || 'Authentication failed. Please verify your credentials.');
            setLoading(false);
        }
    };

    // Google OAuth Handler
    // Google OAuth Handler (Verified securely on backend)
    const handleGoogleSuccess = async (tokenResponse) => {
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/auth/google', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ accessToken: tokenResponse.access_token })
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || 'Google authentication failed.');
            }

            loginWithToken(data.token, data.user);
            setSuccess(`Welcome, ${data.user.username}! Signed in via Google.`);
            setTimeout(() => handleClose(), 700);
        } catch (err) {
            setError(err.message || 'Google authentication failed.');
            setLoading(false);
        }
    };

    // GitHub OAuth Handler
    const handleGitHubAuth = () => {
        const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
        if (!clientId || clientId.includes('your_github_client_id')) {
            setError('GitHub Client ID not configured. Please add VITE_GITHUB_CLIENT_ID in your .env file!');
            return;
        }

        const redirectUri = encodeURIComponent(window.location.origin);
        window.location.href = `https://github.com/login/oauth/authorize?client_id=${clientId}&scope=read:user,user:email&redirect_uri=${redirectUri}`;
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="relative w-full max-w-md rounded-3xl bg-zinc-900 border border-zinc-800 p-8 shadow-2xl text-zinc-100 animate-fadeIn">

                {/* Close Button */}
                <button
                    onClick={handleClose}
                    disabled={loading}
                    className="absolute top-5 right-5 text-zinc-400 hover:text-white transition cursor-pointer p-1 rounded-lg hover:bg-zinc-800 disabled:opacity-40"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Modal Header */}
                <div className="text-center mb-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-3">
                        <Sparkles className="w-3.5 h-3.5" /> DevPulse Pro SaaS
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-white">
                        {isLogin ? 'Welcome back' : 'Create your account'}
                    </h2>
                    <p className="text-xs text-zinc-400 mt-1.5">
                        {isLogin
                            ? 'Sign in to access your verified developer portfolio'
                            : 'Sign up with GitHub or Google for instant verification'}
                    </p>
                </div>

                {/* Success Alert Banner */}
                {success && (
                    <div className="mb-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-center gap-2.5 animate-fadeIn">
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                        <span>{success}</span>
                    </div>
                )}

                {/* Error Alert Banner */}
                {error && (
                    <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {/* 1-Click Social Auth Options (Both for Login & Register) */}
                <div className="space-y-2.5 mb-5">
                    <SafeGoogleButton
                        onGoogleSuccess={handleGoogleSuccess}
                        onError={(msg) => setError(msg)}
                        disabled={loading}
                        isLogin={isLogin}
                    />

                    <button
                        type="button"
                        onClick={handleGitHubAuth}
                        disabled={loading}
                        className="w-full py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700/80 border border-zinc-700 text-xs font-semibold text-white transition flex items-center justify-center gap-3 cursor-pointer shadow-sm disabled:opacity-50"
                    >
                        <GithubIcon className="w-4 h-4 fill-white shrink-0" />
                        <span>{isLogin ? 'Sign in with GitHub' : 'Sign up with GitHub'}</span>
                    </button>
                </div>

                {/* Divider */}
                <div className="relative flex items-center justify-center mb-5">
                    <div className="border-t border-zinc-800 w-full" />
                    <span className="bg-zinc-900 px-3 text-[11px] uppercase tracking-wider text-zinc-500 font-semibold absolute">
                        or with email
                    </span>
                </div>

                {/* Email/Password Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <div>
                            <label className="block text-xs font-medium text-zinc-300 mb-1.5">Username</label>
                            <div className="relative">
                                <User className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500" />
                                <input
                                    type="text"
                                    required
                                    disabled={loading}
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="prathik_dev"
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-800/80 border border-zinc-700/80 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition disabled:opacity-50"
                                />
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                            {isLogin ? 'Email or Username' : 'Email Address'}
                        </label>
                        <div className="relative">
                            <Mail className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500" />
                            <input
                                type={isLogin ? 'text' : 'email'}
                                required
                                disabled={loading}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder={isLogin ? 'you@gmail.com or username' : 'name@company.com'}
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-800/80 border border-zinc-700/80 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition disabled:opacity-50"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500" />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                disabled={loading}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-zinc-800/80 border border-zinc-700/80 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition disabled:opacity-50"
                            />
                            <button
                                type="button"
                                disabled={loading}
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3.5 top-2.5 text-zinc-500 hover:text-zinc-300 transition cursor-pointer p-0.5"
                                title={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading || Boolean(success)}
                        className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/25 disabled:opacity-50 mt-2"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin text-white" />
                                <span>{isLogin ? 'Signing In...' : 'Creating Account...'}</span>
                            </>
                        ) : (
                            <>
                                <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                                <ArrowRight className="w-4 h-4" />
                            </>
                        )}
                    </button>
                </form>

                {/* Switch Login / Register Toggle */}
                <div className="mt-6 text-center text-xs text-zinc-400">
                    {isLogin ? "Don't have an account? " : 'Already have an account? '}
                    <button
                        type="button"
                        disabled={loading}
                        onClick={toggleMode}
                        className="text-indigo-400 hover:underline font-semibold cursor-pointer disabled:opacity-50"
                    >
                        {isLogin ? 'Sign up' : 'Sign in'}
                    </button>
                </div>

            </div>
        </div>
    );
}