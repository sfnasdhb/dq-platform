import axios from 'axios'

// Base URL of the serving API (FastAPI, Milestone 1).
// dev: Vite proxies or direct localhost; prod (GCP): set VITE_API_URL to the
// master node's public IP, e.g. http://34.142.170.37:8000
export const API_BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:8000'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
})
