/**
 * API base URLs — edit here for local vs production (no client/.env required).
 * - `npm run dev`  → development URL (localhost)
 * - `npm run build` → production URL (Render)
 */
export const API_URLS = {
  development: 'http://localhost:5000/',
  production: 'https://petrolenz-ai.onrender.com/',
};

export const API_BASE_URL = import.meta.env.PROD
  ? API_URLS.production
  : API_URLS.development;
