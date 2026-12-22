const FIRST_EMPLOYEE_ROW = 25
const TEMPLATE_EMPLOYEE_ROWS = 10
const FIRST_FOOTER_ROW = FIRST_EMPLOYEE_ROW + TEMPLATE_EMPLOYEE_ROWS

function shiftRange(range, offset) {
  return range.replace(/\d+/g, (row) => String(Number(row) + offset))
}

// Populate the original form, preserving its header, receipt box, widths,
// row heights, borders and certification layout. This is independent of whether
// appointment data comes from the sample adapter or the real backend.
export async function buildRaiWorkbook(template, options) {
  const { default: ExcelJS } = await import('exceljs')
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.load(template)
  const worksheet = workbook.getWorksheet('RAI')
  if (!worksheet) throw new Error('The RAI template is missing its RAI worksheet.')
  const checklistWorksheet = workbook.getWorksheet('Checklist')

  // The source file contains example employees and an extra duplicate sheet (RAI2).
  // Keep only the populated RAI form and its Checklist sheet in this download.
  const keepSheetIds = new Set([worksheet.id, checklistWorksheet?.id].filter(Boolean))
  workbook.worksheets
    .filter((sheet) => !keepSheetIds.has(sheet.id))
    .forEach((sheet) => workbook.removeWorksheet(sheet.id))
  workbook.creator = 'LGU Tagum City HRIS'
  workbook.created = new Date()
  // ExcelJS omits an explicit width of 9 when serializing. Use that same
  // default so the ITEM NO. column does not inherit the template's wider default.
  worksheet.properties.defaultColWidth = 9
  // Replace the template's space-padded line breaks with explicit line breaks
  // so these wrapped headings remain readable across spreadsheet viewers.
  for (const address of ['B21', 'J21', 'L21', 'U22']) {
    const cell = worksheet.getCell(address)
    cell.value = cell.value.replace(/[ \t]{3,}/g, '\n')
  }
  for (const address of ['A14', 'A16']) worksheet.getCell(address).value = null

  const rowCount = Math.max(TEMPLATE_EMPLOYEE_ROWS, options.employees.length)
  const extraRows = rowCount - TEMPLATE_EMPLOYEE_ROWS
  const employeeStyles = Array.from({ length: 22 }, (_, index) =>
    structuredClone(worksheet.getCell(FIRST_EMPLOYEE_ROW, index + 1).style),
  )
  if (extraRows) {
    // ExcelJS does not move merged ranges reliably when inserting rows.
    // Unmerge the footer first, then restore every range at its new location.
    const footerMerges = worksheet.model.merges.filter(
      (range) => Number(range.match(/\d+/)[0]) >= FIRST_FOOTER_ROW,
    )
    footerMerges.forEach((range) => worksheet.unMergeCells(range))
    worksheet.spliceRows(FIRST_FOOTER_ROW, 0, ...Array.from({ length: extraRows }, () => []))
    footerMerges.forEach((range) => worksheet.mergeCells(shiftRange(range, extraRows)))
  }

  const monthFont = structuredClone(worksheet.getCell('A5').font)
  worksheet.getCell('A5').value = {
    richText: [
      { text: 'For the month of ', font: monthFont },
      { text: options.reportMonth.padEnd(35, ' '), font: { ...monthFont, underline: true } },
    ],
  }
  for (let index = 0; index < rowCount; index += 1) {
    const excelRow = worksheet.getRow(FIRST_EMPLOYEE_ROW + index)
    const employee = options.employees[index]
    // Clear all template values, including unused employee rows and CSC fields.
    for (let column = 1; column <= 22; column += 1) {
      const cell = excelRow.getCell(column)
      cell.value = null
      cell.style = structuredClone(employeeStyles[column - 1])
    }
    if (!employee) continue
    const date = options.issuedDate
      ? new Date(`${options.issuedDate.slice(0, 10)}T00:00:00Z`)
      : null
    const values = [
      index + 1,
      date && !Number.isNaN(date.getTime()) ? date : null,
      employee.surname || '',
      employee.firstname || '',
      employee.name_extension || '',
      employee.middlename || '',
      employee.sex || '',
      employee.pwd || 'N',
      employee.level_of_position || '',
      employee.designation || '',
      employee.item_no || '',
      employee.grade || employee.salary_grade || '',
      employee.rate_month == null || employee.rate_month === ''
        ? null
        : Number(employee.rate_month),
      'CASUAL',
      employee.period || '',
      employee.nature_of_appointment || 'APPOINTMENT',
    ]
    values.forEach((value, column) => {
      excelRow.getCell(column + 1).value = value === '' ? null : value
    })
    excelRow.getCell(2).numFmt = 'mm/dd/yyyy'
    excelRow.getCell(13).numFmt = '#,##0.00'

    // Keep the reference's column widths; grow only populated rows for wrapped
    // names, titles and date ranges so long entries are not cut off.
    let lines = 1
    values.forEach((value, index) => {
      const cell = excelRow.getCell(index + 1)
      cell.alignment = { ...cell.alignment, vertical: 'middle', wrapText: true }
      const text = value instanceof Date ? options.issuedDate : String(value ?? '')
      const capacity = Math.max(1, Math.floor(worksheet.getColumn(index + 1).width - 2))
      lines = Math.max(lines, Math.ceil(text.length / capacity))
    })
    excelRow.height = Math.max(28, lines * 12 + 4)
  }

  worksheet.getCell(`A${42 + extraRows}`).value = options.hrmoName || ''
  worksheet.getCell(`K${42 + extraRows}`).value = options.mayorName || ''
  worksheet.getCell(`A${43 + extraRows}`).value = options.hrmoPosition || ''
  worksheet.getCell(`K${43 + extraRows}`).value = options.mayorPosition || ''
  worksheet.pageSetup.printArea = `A1:V${51 + extraRows}`
  worksheet.pageSetup.fitToWidth = 1
  worksheet.pageSetup.fitToHeight = 0
  worksheet.pageSetup.paperSize = 5 // Legal landscape, independent of the template's printer.
  worksheet.views = [{ ...worksheet.views[0], activeCell: 'A1' }]
  if (checklistWorksheet) {
    checklistWorksheet.pageSetup.paperSize = 5 // Legal landscape, independent of the template's printer.
    checklistWorksheet.views = [{ ...(checklistWorksheet.views?.[0] || {}), activeCell: 'A1' }]
  }
  return workbook
}
