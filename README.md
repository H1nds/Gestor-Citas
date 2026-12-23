# Luna: Beauty Studio

Agenda, clientes, compras y caja del salón. Las citas se copian a Google Calendar para que avise a su hora.

React + TypeScript + Vite en el navegador, Firebase (Auth y Firestore) para los datos y funciones de Vercel en `api/`.

## Desarrollo

```bash
npm install
npm run dev          # solo la interfaz
npm run dev:vercel   # interfaz y funciones de api/
npm run lint
npm run build        # comprueba tipos y compila
```

## Variables de entorno (Vercel)

| Variable | Para qué |
| --- | --- |
| `FIREBASE_SERVICE_ACCOUNT` | JSON de la cuenta de servicio de Firebase, en una línea |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Credenciales OAuth de Google Calendar |
| `GOOGLE_REDIRECT_URI` | `https://<dominio>/api/auth/callback`, igual que en Google Cloud |
| `FRONTEND_SUCCESS_REDIRECT` | Adónde volver tras conectar el calendario. Por defecto, `/` |
| `DNI_API_KEY` | Token de apiperu.dev |

Ninguna de estas claves debe llegar al repositorio, que es público.

## Quién puede entrar

- La administradora es el correo de `src/config/adminConfig.ts`. El mismo correo está en `firestore.rules` y `api/_lib/staff.ts`: si cambia, hay que cambiarlo en los tres.
- El resto del equipo se agrega en **Ajustes › Equipo**. Cualquier otra cuenta ve un aviso y no puede leer nada.
- Lo que puede hacer el equipo se decide en **Ajustes**. Las reglas de Firestore lo hacen cumplir en el servidor.

Las reglas no se publican con Vercel. Después de cambiarlas:

```bash
npx firebase-tools deploy --only firestore:rules --project lorena-ventas
```

## Estructura

```
api/            funciones de Vercel; _lib/ es código compartido, no se publica como función
src/access/     sesión y permisos
src/agenda/     citas
src/clients/ src/purchases/ src/summary/ src/settings/
src/data/       colecciones de Firestore en vivo
src/components/ piezas comunes
src/lib/        fechas, formato, avisos y llamadas a la API
```

La hora de las citas se guarda como hora local de Perú (`YYYY-MM-DDTHH:mm`), sin zona.

`vercel.json` define las cabeceras de seguridad. Si se agrega un servicio externo, hay que permitir su dominio en `Content-Security-Policy`. Esa política bloquea los scripts en línea que usa Vite en desarrollo: si `npm run dev:vercel` muestra la página en blanco, es por eso.

`overrides` fija `jwks-rsa` en la versión 3: la 4 trae una dependencia que solo existe como módulo ES y tumba las funciones de `api/` donde Node no permite cargarla con `require`.
