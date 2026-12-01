import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'

export async function buildAppointmentPdf(pages, landscape = false) {
  await document.fonts.ready
  const pdf = new jsPDF({
    unit: 'mm',
    format: landscape ? 'legal' : 'a4',
    orientation: landscape ? 'landscape' : 'portrait',
  })
  for (const [index, page] of Array.from(pages).entries()) {
    await Promise.all(Array.from(page.querySelectorAll('img'), (img) => img.decode()))
    const canvas = await html2canvas(page, {
      scale: 2,
      backgroundColor: '#fff',
      useCORS: true,
      // Preview zoom must never affect PDF text metrics or capture dimensions.
      // Reset only the cloned document, leaving the visible preview untouched.
      onclone: (_clonedDocument, clonedPage) => {
        for (let element = clonedPage; element; element = element.parentElement) {
          element.style.zoom = '1'
          element.style.transform = 'none'
          element.style.overflow = 'visible'
        }
        clonedPage.style.boxShadow = 'none'
      },
    })
    if (index) pdf.addPage()
    const fit = Math.min(
      pdf.internal.pageSize.getWidth() / canvas.width,
      pdf.internal.pageSize.getHeight() / canvas.height,
    )
    const width = canvas.width * fit
    const height = canvas.height * fit
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, width, height, undefined, 'FAST')
  }
  return pdf
}
