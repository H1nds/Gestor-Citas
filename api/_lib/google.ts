import { OAuth2Client } from 'google-auth-library';

export const CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar.events';

function env(name: string): string {
    const value = process.env[name];
    if (!value) throw new Error(`Falta la variable ${name}`);
    return value;
}

export const oauthClient = () => new OAuth2Client({
    clientId: env('GOOGLE_CLIENT_ID'),
    clientSecret: env('GOOGLE_CLIENT_SECRET'),
    redirectUri: env('GOOGLE_REDIRECT_URI'),
});

export const stateKey = () => env('GOOGLE_CLIENT_SECRET');
