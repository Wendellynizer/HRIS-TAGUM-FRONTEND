import { defineBoot } from '#q-app'
import axios from 'axios'

// const isLocal = import.meta.env.APP_IS_LOCAL === 'true'
// const localUrl = import.meta.env.APP_API_URL_LOCAL
// const prodUrl = import.meta.env.APP_API_URL || ''

// export const api = axios.create({
//   baseURL: isLocal ? localUrl : prodUrl,
// })

const API_BASE_URL = import.meta.env.APP_API_URL || '/api'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
  },
  // Required for Sanctum's SPA (session-cookie) auth: sends the laravel_session + XSRF-TOKEN cookies on every request.
  withCredentials: true,
})

// Sanctum's csrf-cookie route lives at the app root ('/sanctum/csrf-cookie'),
// not under '/api', so it needs its own request with the '/api' suffix stripped from the base URL.
const ROOT_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, '')

export async function ensureCsrfCookie() {
  await axios.get('/sanctum/csrf-cookie', {
    baseURL: ROOT_BASE_URL,
    withCredentials: true,
  })
}

//! add interceptors

export default defineBoot(({ app }) => {
  app.config.globalProperties.$axios = axios
  app.config.globalProperties.$api = api
})

console.log('API Base URL:', api.defaults.baseURL)
