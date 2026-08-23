import { defineBoot } from '#q-app'
import axios from 'axios'

const isLocal = import.meta.env.APP_IS_LOCAL === 'true'
const localUrl = import.meta.env.APP_API_URL_LOCAL
const prodUrl = import.meta.env.APP_API_URL || ''

export const api = axios.create({
  baseURL: isLocal ? localUrl : prodUrl,
})

//! add interceptors

export default defineBoot(({ app }) => {
  app.config.globalProperties.$axios = axios
  app.config.globalProperties.$api = api
})

console.log('API Base URL:', api.defaults.baseURL)
