import { CALENDAR_SCOPE, oauthClient, stateKey } from '../_lib/google.js';
import { staffEndpoint } from '../_lib/http.js';
import { issueState } from '../_lib/oauthState.js';

export default staffEndpoint({
    async POST(_req, res, { uid }) {
        const { state, cookie } = issueState(uid, stateKey());
        res.setHeader('Set-Cookie', cookie);
        res.status(200).json({
            url: oauthClient().generateAuthUrl({
                access_type: 'offline',
                prompt: 'consent', // sin esto Google no reenvía el refresh_token
                scope: CALENDAR_SCOPE,
                state,
            }),
        });
    },
});
