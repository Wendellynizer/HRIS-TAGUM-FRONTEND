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
    <div
      v-if="loading"
      class="bg-white full-width absolute"
      style="aspect-ratio: 1/1.52; z-index: 8"
    />

    <DocumentPersonalData
      v-if="loading"
      ref="personalDataSheet"
      id="contentPersonalDataSheet"
      class="f-print"
      @loaded="onDataLoaded"
    />
  </div>
</template>

<script>
import DocumentPersonalData from '@/components/pds/DocumentPersonalData.vue'
import { jsPDF } from 'jspdf'
import { ref, nextTick } from 'vue'
import { useQuasar } from 'quasar'

export default {
  components: {
    DocumentPersonalData,
  },

  setup() {
    const pdf = ref({ pds: null })
    const loading = ref(true) // Loading state to show the spinner
    const margin = [2, 0, 2, 0]
    const format = [215.9, 330.2]
    const $q = useQuasar()

    // Show the loading spinner
    $q.loading.show({
      message:
        'Some important <b>process</b> is in progress.<br><span class="text-amber text-italic">Please wait...</span>',
      html: true,
      backgroundColor: 'blue',
    })

    // Function to generate the PDF
    const generatePDF = async () => {
      const pdfGenerator = new jsPDF({ orientation: 'p', format })
      pdfGenerator.setProperties({ title: 'pds' })
      pdfGenerator.setLineHeightFactor(1)

      const content = document.getElementById('contentPersonalDataSheet')

      if (content) {
        // Ensure the content is fully rendered before generating the PDF
        await nextTick()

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

        // Set loading to false after the PDF is generated
        loading.value = false

        // Hide the loading spinner
        $q.loading.hide()
      }
    }

    // Call the PDF generator after the DOM is fully rendered
    const onDataLoaded = () => {
      nextTick(() => {
        generatePDF()
      })
    }

    return {
      pdf,
      loading, // Return the loading state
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
