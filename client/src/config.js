export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD
    ? 'https://petrolenz-ai.onrender.com/api'
    : 'http://localhost:5000/api');
