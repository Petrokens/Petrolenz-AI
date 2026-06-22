const API_URLS = {
  development: 'http://localhost:5000/api',
  production: 'https://petrolenz-ai.onrender.com/api',
};

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? API_URLS.production : API_URLS.development);

export { API_URLS };
