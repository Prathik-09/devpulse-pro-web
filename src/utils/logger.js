/**
 * DevPulse Pro Production UI Logger & Telemetry Client
 * Automatically forwards uncaught frontend errors & warnings to the backend file system.
 */
import { resolveApiUrl } from './api';

class ClientLogger {
    constructor() {
        this.endpoint = '/api/logs/client';
        this.initialized = false;
    }

    init() {
        if (this.initialized || typeof window === 'undefined') return;

        // 1. Capture Uncaught JavaScript Runtime Errors
        window.addEventListener('error', (event) => {
            this.error(
                event.message || 'Uncaught Error',
                event.error || new Error(event.message),
                `${event.filename || 'unknown'}:${event.lineno || 0}`
            );
        });

        // 2. Capture Unhandled Promise Rejections (e.g. failed fetch calls)
        window.addEventListener('unhandledrejection', (event) => {
            const reason = event.reason;
            const msg = typeof reason === 'string' ? reason : reason?.message || 'Unhandled Promise Rejection';
            this.error(msg, reason instanceof Error ? reason : null, 'PromiseRejection');
        });

        this.initialized = true;
        this.info('DevPulse Client Logger initialized', 'AppBootstrap');
    }

    _send(payload) {
        try {
            const body = JSON.stringify(payload);
            const targetUrl = resolveApiUrl(this.endpoint);

            if (navigator.sendBeacon) {
                const blob = new Blob([body], { type: 'application/json' });
                navigator.sendBeacon(targetUrl, blob);
            } else {
                fetch(this.endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body,
                    keepalive: true
                }).catch(() => {
                    // Suppress network retry loops if backend is unreachable
                });
            }
        } catch {
            // Fail silently on the client
        }
    }

    _getUserId() {
        try {
            const saved = localStorage.getItem('devpulse_user');
            if (saved) {
                const u = JSON.parse(saved);
                return u.id ? String(u.id) : u.username || 'Anonymous';
            }
        } catch {
            // Ignore parse errors
        }
        return 'Anonymous';
    }

    info(message, source = 'UI') {
        console.info(`[DevPulse UI] ${message}`);
        this._send({
            level: 'INFO',
            source,
            message,
            url: window.location.href,
            userId: this._getUserId()
        });
    }

    warn(message, source = 'UI') {
        console.warn(`[DevPulse UI] ${message}`);
        this._send({
            level: 'WARN',
            source,
            message,
            url: window.location.href,
            userId: this._getUserId()
        });
    }

    error(message, error = null, source = 'UI') {
        console.error(`[DevPulse UI] ${message}`, error);
        this._send({
            level: 'ERROR',
            source,
            message,
            stackTrace: error?.stack || null,
            url: window.location.href,
            userId: this._getUserId()
        });
    }
}

export const logger = new ClientLogger();