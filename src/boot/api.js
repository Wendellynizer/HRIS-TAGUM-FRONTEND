import { defineBoot } from '#q-app'
import axios from 'axios'

export const API_BASE_URL = import.meta.env.APP_API_BASE_URL

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
  },

  withCredentials: true,
  withXSRFToken: true, // Required in newer Axios for cross-origin CSRF
})

// ran before login
export async function ensureCsrfCookie() {
  await axios.get('/sanctum/csrf-cookie', {
    baseURL: import.meta.env.APP_BASE_URL,
    withCredentials: true,
  })
}

//! add interceptors

export default defineBoot(({ app }) => {
  app.config.globalProperties.$axios = axios
  app.config.globalProperties.$api = api
})

console.log('API Base URL:', api.defaults.baseURL)
