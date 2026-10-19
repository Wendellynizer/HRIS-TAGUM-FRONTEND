import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

export default {
  /**
   * Fetch report schemas, available datasets, categories, and column definitions.
   */
  getSchema() {
    return api.get(BASEURL.REPORTS.SCHEMA)
  },

  /**
   * Fetch report data rows for preview (capped) or full export.
   * @param {Object} params
   * @param {string} params.dataset - 'employees' | 'services' | 'plantilla'
   * @param {string} params.mode - 'preview' | 'export'
   * @param {Object} params.filters - Filter criteria
   * @param {Array<string>} params.columns - Selected column keys
   */
  getData(params = {}) {
    return api.get(BASEURL.REPORTS.DATA, { params })
  },

  /**
   * Fetch user saved report templates
   */
  getTemplates() {
    return api.get(BASEURL.REPORTS.TEMPLATES)
  },

  /**
   * Create a new report template
   * @param {Object} data { name, columns, filters }
   */
  createTemplate(data) {
    return api.post(BASEURL.REPORTS.TEMPLATES, data)
  },

  /**
   * Update an existing report template
   * @param {number|string} id
   * @param {Object} data { name, columns, filters }
   */
  updateTemplate(id, data) {
    return api.put(BASEURL.REPORTS.TEMPLATE(id), data)
  },

  /**
   * Delete a report template
   * @param {number|string} id
   */
  deleteTemplate(id) {
    return api.delete(BASEURL.REPORTS.TEMPLATE(id))
  },
}

