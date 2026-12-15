/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

function normalizeAuthUser(data, fallbackUsername = '', fallbackEmail = '') {
    if (data.user) return data.user;
    return {
        id: data.id || data.userId || 1,
        username: data.username || data.Username || fallbackUsername,
        email: data.email || data.Email || fallbackEmail,
        avatarUrl: data.avatarUrl || data.AvatarUrl || null,
        gitHubUsername: data.gitHubUsername || data.GitHubUsername || '',
        leetCodeUsername: data.leetCodeUsername || data.LeetCodeUsername || '',
        excludeBotCommits: data.excludeBotCommits ?? data.ExcludeBotCommits ?? true,
        targetDailyStudyMinutes: data.targetDailyStudyMinutes ?? data.TargetDailyStudyMinutes ?? 60,
        targetLeetCodeGoal: data.targetLeetCodeGoal ?? data.TargetLeetCodeGoal ?? 500,
        subscriptionTier: data.subscriptionTier || data.SubscriptionTier || 'Pro',
        createdAt: data.createdAt || data.CreatedAt || null
    };
}

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(() => {
        return localStorage.getItem('devpulse_token') || null;
    });

    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('devpulse_user');
        if (!saved) return null;
        try {
            return JSON.parse(saved);
        } catch {
            return null;
        }
    });

    const loginWithToken = useCallback((newToken, newUser) => {
        setToken(newToken);
        setUser(newUser);
        localStorage.setItem('devpulse_token', newToken);
        localStorage.setItem('devpulse_user', JSON.stringify(newUser));
    }, []);

    const login = async (identifier, password) => {
        const payload = {
            emailOrUsername: identifier.trim(),
            password: password
        };

        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || 'Invalid email or password');
        }

        const data = await res.json();
        const nextToken = data.token || data.Token;
        const userObj = normalizeAuthUser(data, identifier, identifier);

        loginWithToken(nextToken, userObj);
        return userObj;
    };

    const register = async (username, email, password) => {
        const res = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: username.trim(), email: email.trim(), password })
        });

        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || 'Could not register');
        }

        const data = await res.json();
        const nextToken = data.token || data.Token;
        const userObj = normalizeAuthUser(data, username, email);

        if (nextToken) {
            loginWithToken(nextToken, userObj);
        }
        return userObj;
    };

    const updateUser = useCallback((updatedFields) => {
        setUser((prev) => {
            const updated = { ...prev, ...updatedFields };
            localStorage.setItem('devpulse_user', JSON.stringify(updated));
            return updated;
        });
    }, []);

    const logout = useCallback(() => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('devpulse_token');
        localStorage.removeItem('devpulse_user');
    }, []);

    // Automatically log out if backend rejects expired/invalid JWT
    useEffect(() => {
        const handleUnauthorized = () => logout();
        window.addEventListener('devpulse:unauthorized', handleUnauthorized);
        return () => window.removeEventListener('devpulse:unauthorized', handleUnauthorized);
    }, [logout]);

    return (
        <AuthContext.Provider value={{ user, token, login, register, logout, updateUser, loginWithToken }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an <AuthProvider>');
    }
    return context;
};