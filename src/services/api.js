import axios from 'axios'

// In dev: empty base URL → Vite proxy handles /api/* → localhost:3001
// In production build (APK): VITE_API_BASE_URL = https://your-backend.railway.app
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '',
  timeout: 15000,
})

export default api
