import { OAuth2Client } from 'google-auth-library';
import { env } from './env.js';

export const CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar.events';

export const oauthClient = () => new OAuth2Client({
    clientId: env('GOOGLE_CLIENT_ID'),
    clientSecret: env('GOOGLE_CLIENT_SECRET'),
    redirectUri: env('GOOGLE_REDIRECT_URI'),
});

export const stateKey = () => env('GOOGLE_CLIENT_SECRET');
