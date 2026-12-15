const RAW_API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const API_BASE = RAW_API_BASE.replace(/\/+$/, '');

export function resolveApiUrl(url) {
    if (typeof url === 'string' && url.startsWith('/api/')) {
        return `${API_BASE}${url}`;
    }
    return url;
}

let isInitialized = false;

export function initApiClient() {
    if (isInitialized || typeof window === 'undefined') return;
    isInitialized = true;

    const originalFetch = window.fetch.bind(window);

    window.fetch = async (input, init = {}) => {
        const rawUrl = typeof input === 'string' ? input : input?.url || '';

        // Leave external third-party URLs (GitHub API, Google OAuth, etc.) untouched
        if (!rawUrl.startsWith('/api/')) {
            return originalFetch(input, init);
        }

        const resolvedUrl = resolveApiUrl(rawUrl);
        const headers = new Headers(
            init.headers || (input instanceof Request ? input.headers : undefined)
        );

        const token = localStorage.getItem('devpulse_token');
        if (token && !headers.has('Authorization')) {
            headers.set('Authorization', `Bearer ${token}`);
        }

        const nextInput = typeof input === 'string'
            ? resolvedUrl
            : new Request(resolvedUrl, input);

        const response = await originalFetch(nextInput, {
            ...init,
            headers
        });

        // Auto-clear expired JWT sessions (skip login/register endpoints)
        if (response.status === 401 && !rawUrl.startsWith('/api/auth/')) {
            localStorage.removeItem('devpulse_token');
            localStorage.removeItem('devpulse_user');
            window.dispatchEvent(new CustomEvent('devpulse:unauthorized'));
        }

        return response;
    };
}