// URL backend FastAPI, diambil dari env NEXT_PUBLIC_API_URL (lihat .env.example)
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/+$/, "");
