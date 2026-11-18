import { api } from '@/boot/api'

const NOSA = '/nosa'
const STEP_INCREMENT_NOTICES = '/step-increment-notices'

export default {
  listNosa(params = {}) {
    return api.get(NOSA, { params })
  },
  getNosaPrintDetails(controlNos) {
    return api.post(`${NOSA}/print`, { control_no: controlNos })
  },
  updateAllNosaSalaries(status) {
    return api.post(`${NOSA}/update-all-salary`, { status })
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
  listStepIncrements(params) {
    return api.get(STEP_INCREMENT_NOTICES, { params })
  },
}
