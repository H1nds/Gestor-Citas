import { staffEndpoint } from '../_lib/http.js';
import { getRefreshToken } from '../_lib/tokenStore.js';

export default staffEndpoint({
    async GET(_req, res, { uid }) {
        res.status(200).json({ connected: Boolean(await getRefreshToken(uid)) });
    },
});
