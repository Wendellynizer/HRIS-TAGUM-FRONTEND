import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

const NOSA = '/nosa'
const NOSI = '/nosi'

function dedupeControlNos(controlNos) {
  return [
    ...new Set((controlNos || []).map((controlNo) => String(controlNo).trim()).filter(Boolean)),
  ]
}

export default {
  listNosa(params = {}) {
    return api.get(NOSA, { params })
  },
  getNosaPrintDetails(controlNos) {
    return api.post(`${NOSA}/print`, {
      control_no: dedupeControlNos(controlNos),
    })
  },
  updateAllNosaSalaries(status) {
    return api.post(`${NOSA}/update-all-salary`, {
      status,
    })
  },
  // Backwards-compatible names for callers outside the NOSA page.
  listSalaryAdjustments(params = {}) {
    return this.listNosa(params)
  },
  getSalaryAdjustmentPrintDetails(controlNos) {
    return this.getNosaPrintDetails(controlNos)
  },
  updateAllSalaries(status) {
    return this.updateAllNosaSalaries(status)
  },
  listNosi(params = {}) {
    return api.get(NOSI, { params })
  },
  getNosiDetails(controlNo) {
    return api.post(`${NOSI}/${encodeURIComponent(controlNo)}`)
  },
  async getNosiServiceEmployee(controlNo) {
    const { data } = await api.get(BASEURL.SERVICE_RECORD, {
      params: { control_no: controlNo, perPage: 100 },
    })
    return data.data?.find((item) => String(item.control_no).trim() === String(controlNo).trim())
  },
  async getNosiCurrentService(controlNo) {
    const employee = await this.getNosiServiceEmployee(controlNo)
    if (!employee) return null

    const { data: records } = await api.get(`${BASEURL.SERVICE_RECORD}/${employee.id}`)
    return records.services?.[0] ?? null
  },
  increaseNosiStep(controlNo, payload) {
    return api.post(`${NOSI}/increase-step/${encodeURIComponent(controlNo)}`, payload)
  },
  getNosiPrintDetails(controlNos) {
    return api.post(`${NOSI}/print-notices`, {
      control_no: dedupeControlNos(controlNos),
    })
  },
  // Legacy name retained for callers that use the shared notices page.
  listStepIncrements(params = {}) {
    return this.listNosi(params)
  },
}
