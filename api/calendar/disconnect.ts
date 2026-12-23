import { oauthClient } from '../_lib/google.js';
import { staffEndpoint } from '../_lib/http.js';
import { deleteRefreshToken, getRefreshToken } from '../_lib/tokenStore.js';

export default staffEndpoint({
    async POST(_req, res, { uid }) {
        const token = await getRefreshToken(uid);
        if (token) {
            // Si Google ya lo había anulado, igual hay que olvidarlo aquí.
            await oauthClient().revokeToken(token).catch(() => console.warn('El permiso ya no era válido en Google'));
            await deleteRefreshToken(uid);
        }
        res.status(200).json({ connected: false });
    },
});
