import { defineBoot } from '#q-app'
import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.IS_LOCAL ? import.meta.env.API_URL_LOCAL : import.meta.env.API_URL,
})

//! add interceptors

export default defineBoot(({ app }) => {
  app.config.globalProperties.$axios = axios
  app.config.globalProperties.$api = api
})
