import { api } from '@/boot/api'

const NOSA = '/nosa'
const NOSI = '/nosi'

export default {
  listNosa(params = {}) {
    return api.get(NOSA, { params })
  },
  getNosaPrintDetails(controlNos, effectivityDate) {
    return api.post(`${NOSA}/print`, {
      control_no: controlNos,
      effectivity_date: effectivityDate || undefined,
    })
  },
  updateAllNosaSalaries(status, effectivityDate) {
    return api.post(`${NOSA}/update-all-salary`, {
      status,
      effectivity_date: effectivityDate || undefined,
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
    const { data } = await api.get('/service-records', {
      params: { control_no: controlNo, per_page: 100 },
    })
    return data.data?.find((item) => String(item.control_no).trim() === String(controlNo).trim())
  },
  async getNosiCurrentService(controlNo) {
    const employee = await this.getNosiServiceEmployee(controlNo)
    if (!employee) return null

    const { data: records } = await api.get(`/service-records/${employee.id}`)
    return records.services?.[0] ?? null
  },
  increaseNosiStep(controlNo, payload) {
    return api.post(`${NOSI}/increase-step/${encodeURIComponent(controlNo)}`, payload)
  },
  getNosiPrintDetails(controlNos) {
    return api.post(`${NOSI}/print-notices`, { control_no: controlNos })
  },
  // Legacy name retained for callers that use the shared notices page.
  listStepIncrements(params = {}) {
    return this.listNosi(params)
  },
}
