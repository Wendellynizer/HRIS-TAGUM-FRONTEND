import { ref } from 'vue'

const activeFieldId = ref(null)
let activeCancelFn = null

export function useInlineField(id) {
  function setActive(cancelFn) {
    if (activeCancelFn && activeFieldId.value !== id) {
      activeCancelFn()
    }
    activeFieldId.value = id
    activeCancelFn = cancelFn
  }

  function clearActive() {
    if (activeFieldId.value === id) {
      activeCancelFn = null
      activeFieldId.value = null
    }
  }

  return { setActive, clearActive }
}
