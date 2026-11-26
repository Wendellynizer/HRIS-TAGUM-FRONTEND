<template>
  <div>
    <!-- Display the generated PDF in an iframe -->
    <iframe
      v-if="!loading && pdf['pds']"
      :src="pdf.pds"
      style="width: 100%; height: 100vh; border: none; display: block"
    />
  </div>

  <!-- Container for hidden DocumentPersonalData, but visible in DOM for jsPDF -->
  <div
    class="full-width relative-position"
    :class="{ 'hidden-content': !loading }"
    style="height: fit-content"
  >
    <LoadingScreen v-if="loading" label="Generating PDS..." />

    <DocumentPersonalData
      v-if="ready && loading"
      ref="personalDataSheet"
      id="contentPersonalDataSheet"
      class="f-print"
      :record-id="targetId"
      :skip-fetch="true"
      @loaded="onDataLoaded"
    />
  </div>
</template>

<script>
import DocumentPersonalData from '@/components/pds/DocumentPersonalData.vue'
import LoadingScreen from '@/components/common/LoadingScreen.vue'
import { usePdsStore } from '@/stores/pdsStore'
import { jsPDF } from 'jspdf'
import { ref, nextTick, onMounted, onErrorCaptured } from 'vue'
import { useQuasar } from 'quasar'

function isValidPrintId(value) {
  return Boolean(value) && value !== 'null' && value !== 'undefined'
}

function resolvePrintPdsId() {
  const pendingId = localStorage.getItem('print_pds_id')
  if (isValidPrintId(pendingId)) {
    sessionStorage.setItem('print_pds_id', pendingId)
    localStorage.removeItem('print_pds_id')
    return pendingId
  }

  const tabId = sessionStorage.getItem('print_pds_id')
  return isValidPrintId(tabId) ? tabId : null
}

export default {
  components: {
    DocumentPersonalData,
    LoadingScreen,
  },

  setup() {
    const pdsStore = usePdsStore()
    const pdf = ref({ pds: null })
    const loading = ref(true)
    const ready = ref(false)
    const targetId = ref(null)
    const margin = [2, 0, 2, 0]
    const format = [215.9, 330.2]
    const $q = useQuasar()

    // Function to generate the PDF
    const generatePDF = async () => {
      try {
        const pdfGenerator = new jsPDF({ orientation: 'p', format })
        pdfGenerator.setProperties({ title: 'pds' })
        pdfGenerator.setLineHeightFactor(1)

        const content = document.getElementById('contentPersonalDataSheet')

        if (content) {
          // Ensure the content is fully rendered and painted before generating the PDF
          await nextTick()
          await new Promise((resolve) => setTimeout(resolve, 50))

          // Generate the PDF
          await pdfGenerator.html(content, {
            autoPaging: 'slice',
            width: 216,
            windowWidth: 816,
            x: 0,
            y: 0,
            html2canvas: {
              allowTaint: true,
              letterRendering: true,
              windowWidth: 816,
            },
            margin,
          })

          // Convert the generated PDF to a Blob URL and set it to the iframe src
          pdf.value.pds = pdfGenerator.output('bloburi')
        }
      } catch (error) {
        console.error('Failed to generate PDS PDF:', error)
        $q.notify({
          type: 'negative',
          message: 'Failed to generate PDS PDF.',
          position: 'top',
        })
      } finally {
        loading.value = false
      }
    }

    // Call the PDF generator after the DOM is fully rendered
    const onDataLoaded = () => {
      nextTick(() => {
        generatePDF()
      })
    }

    onMounted(async () => {
      const id = resolvePrintPdsId()
      targetId.value = id

      if (!id) {
        loading.value = false
        $q.notify({
          type: 'negative',
          message: 'No PDS record selected for printing.',
          position: 'top',
        })
        return
      }

      try {
        await pdsStore.fetchRecord(id)
        ready.value = true
      } catch (error) {
        console.error('Failed to load PDS record for printing:', error)
        loading.value = false
        $q.notify({
          type: 'negative',
          message: 'Failed to load PDS record for printing.',
          position: 'top',
        })
      }
    })

    onErrorCaptured((error) => {
      console.error('Error rendering PDS print sheet:', error)
      loading.value = false
      $q.notify({
        type: 'negative',
        message: 'Failed to render PDS print sheet.',
        position: 'top',
      })
      return false
    })

    return {
      pdf,
      loading,
      ready,
      targetId,
      onDataLoaded,
    }
  },
}
</script>

<style scoped>
.f-print {
  font-family: 'Avenir', Arial, sans-serif;
  width: 100%;
}

.hidden-content {
  display: none;
}
</style>
