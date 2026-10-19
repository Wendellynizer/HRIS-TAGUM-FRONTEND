import * as XLSX from 'xlsx'

/**
 * Generate and trigger download of styled Excel (.xlsx) file.
 *
 * @param {Object} options
 * @param {Array<Object>} options.rows - Raw data objects
 * @param {Array<{key: string, label: string, type: string}>} options.columns - Ordered column definitions
 * @param {string} options.title - Report Title
 * @param {string} [options.datasetName] - 'employees' | 'services' | 'plantilla'
 */
export function exportToExcel({
  rows = [],
  columns = [],
  title = '',
  datasetName = 'report',
}) {
  if (!rows || rows.length === 0) {
    throw new Error('No records available for export.')
  }
  if (!columns || columns.length === 0) {
    throw new Error('At least one column must be selected.')
  }

  const sheetData = []

  // Report Title Header
  if (title) {
    sheetData.push([title.toUpperCase()])
    sheetData.push([]) // Spacer row
  }

  // Column Headers
  const headerLabels = columns.map((col) => {
    if (col.key === 'id') return ''
    if (/^name[1-4]$/i.test(col.key)) return 'Name'
    return col.label || col.key
  })
  sheetData.push(headerLabels)

  // Map Data Rows
  rows.forEach((row, index) => {
    const rowValues = columns.map((col) => {
      let val = row[col.key]
      if (col.key === 'id') {
        return Number(val) || index + 1
      }
      if (val === null || val === undefined) {
        return ''
      }
      if (col.type === 'currency') {
        const num = parseFloat(val)
        return isNaN(num) ? 0 : num
      }
      return String(val)
    })
    sheetData.push(rowValues)
  })

  // Create worksheet from AOA
  const worksheet = XLSX.utils.aoa_to_sheet(sheetData)

  // Explicitly enforce string formatting on IDs, TIN, GSIS, ControlNo to prevent leading-zero truncation
  const headerRowIndex = title ? 2 : 0
  const totalRows = sheetData.length

  columns.forEach((col, colIdx) => {
    const isCodeOrId =
      col.key.toLowerCase().includes('no') ||
      col.key.toLowerCase().includes('code') ||
      col.key === 'tin_no' ||
      col.key === 'gsis_no' ||
      col.key === 'sss_no' ||
      col.key === 'pagibig_no' ||
      col.key === 'phealth_no'

    if (isCodeOrId) {
      for (let r = headerRowIndex + 1; r < totalRows; r++) {
        const cellAddress = XLSX.utils.encode_cell({ r, c: colIdx })
        const cell = worksheet[cellAddress]
        if (cell && cell.v !== undefined && cell.v !== '') {
          cell.t = 's'
          cell.z = '@' // Text format
        }
      }
    } else if (col.type === 'currency') {
      for (let r = headerRowIndex + 1; r < totalRows; r++) {
        const cellAddress = XLSX.utils.encode_cell({ r, c: colIdx })
        const cell = worksheet[cellAddress]
        if (cell && typeof cell.v === 'number') {
          cell.t = 'n'
          cell.z = '#,##0.00'
        }
      }
    }
  })

  // Auto-fit column widths
  const colWidths = columns.map((col, colIdx) => {
    let maxLen = (col.label || col.key).length
    for (let r = headerRowIndex + 1; r < Math.min(totalRows, headerRowIndex + 100); r++) {
      const cellAddress = XLSX.utils.encode_cell({ r, c: colIdx })
      const cell = worksheet[cellAddress]
      if (cell && cell.v) {
        const valLen = String(cell.v).length
        if (valLen > maxLen) {
          maxLen = valLen
        }
      }
    }
    return { wch: Math.min(Math.max(maxLen + 3, 12), 45) }
  })
  worksheet['!cols'] = colWidths

  // Create workbook and export
  const workbook = XLSX.utils.book_new()
  const sheetName = (title.replace(/[\\/?*[\]]/g, '').slice(0, 31) || 'Report').trim()
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName)

  let fileName = (datasetName || 'Report').trim()
  if (fileName.toLowerCase().endsWith('.xlsx')) {
    fileName = fileName.slice(0, -5)
  }
  const finalFileName = `${fileName}.xlsx`

  XLSX.writeFile(workbook, finalFileName)
  return finalFileName
}
