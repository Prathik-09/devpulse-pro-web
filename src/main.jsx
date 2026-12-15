import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { AuthProvider } from './context/AuthContext';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { initApiClient } from './utils/api';
import { logger } from './utils/logger';

// Inject JWT Authorization headers & production API base URL for /api/* requests
initApiClient();
// Activate global client error & telemetry listener
logger.init();

const googleClientId =
    import.meta.env.VITE_GOOGLE_CLIENT_ID ||
    '1234567890-placeholder.apps.googleusercontent.com';

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <GoogleOAuthProvider clientId={googleClientId}>
            <AuthProvider>
                <App />
            </AuthProvider>
        </GoogleOAuthProvider>
    </React.StrictMode>
);