import { date } from 'quasar'

function formatDateLong(val) {
  if (!val) return ''
  const parsed = date.extractDate(val, 'YYYY-MM-DD')
  if (date.isValid(parsed)) {
    return date.formatDate(parsed, 'MMMM D, YYYY')
  }
  const d = new Date(val)
  if (!isNaN(d.getTime())) {
    return date.formatDate(d, 'MMMM D, YYYY')
  }
  return val
}

function formatDateSlash(val) {
  if (!val) return ''
  const parsed = date.extractDate(val, 'YYYY-MM-DD')
  if (date.isValid(parsed)) {
    return date.formatDate(parsed, 'MM/DD/YYYY')
  }
  const d = new Date(val)
  if (!isNaN(d.getTime())) {
    return date.formatDate(d, 'MM/DD/YYYY')
  }
  return val
}

function formatCurrency(val) {
  if (val === null || val === undefined || val === '') return '₱0.00'
  const num = Number(val)
  if (isNaN(num)) return `₱${val}`
  return '₱' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function formatTrainingDates(training) {
  if (!training) return '—'
  const from = formatDateSlash(training.date_from)
  const to = formatDateSlash(training.date_to)
  if (from && to) return `${from} - ${to}`
  if (from) return from
  if (training.dates) return training.dates
  return '—'
}

function escapeHtml(str) {
  if (str === null || str === undefined) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

export function buildEmployeeProfileHtml(profile = {}) {
  const p = profile || {}

  // Name, Designation, Office & Status (Exact resource keys)
  const name = p.fullname ? String(p.fullname).toUpperCase() : '—'
  const designation = p.position || '—'
  const status = p.appointment_status || '—'
  const office = p.office || '—'
  const monthlyRate = p.service_record_summary?.rate_monthly
    ? formatCurrency(p.service_record_summary.rate_monthly)
    : '—'
  const photo = p.profile_picture || p.Photo || null
  const rawSeparationDate = p.service_record_summary?.separation_date || null
  const isInactive = Boolean(rawSeparationDate)
  const recordStatus = isInactive ? 'Inactive' : 'Active'
  const separationDate = formatDateLong(rawSeparationDate) || '—'
  const statusBadgeHtml = `
    <span class="status-badge ${isInactive ? 'status-badge-inactive' : 'status-badge-active'}">
      ${recordStatus}
    </span>
  `

  // Personal Info (Exact resource keys)
  const gender = p.sex || '—'
  const civilStatus = p.civil_status || '—'
  const birthDate = formatDateLong(p.birth_date) || '—'
  const bloodType = p.blood_type || '—'
  const birthPlace = p.birth_place || '—'
  const address = p.address || '—'
  const father = p.father_fullname || '—'
  const mother = p.mother_fullname || '—'

  // Service Records (Exact resource keys)
  const serviceAssumption = formatDateLong(p.service_record_summary?.assumption_date) || '—'
  const serviceLength = p.service_record_summary?.length_of_service || '—'
  const govAssumption = formatDateLong(p.government_record_summary?.assumption_date) || '—'
  const govLength = p.government_record_summary?.length_of_service || '—'

  // Eligibilities (Exact resource array of { id, control_no, civil_serve })
  const eligibilities = Array.isArray(p.civil_services)
    ? p.civil_services.map((item) => item.civil_serve).filter(Boolean)
    : []

  // Educations (Exact resource array of { id, control_no, education, school, degree, graduated })
  const educations = Array.isArray(p.educations)
    ? p.educations.map((edu) => ({
        level: edu.education || '—',
        school: edu.school || '—',
        degree: edu.degree || '—',
        status:
          edu.graduated && String(edu.graduated).trim().toUpperCase() === 'YES'
            ? 'Graduated'
            : edu.graduated || '—',
      }))
    : []

  // Trainings - Dynamic Pagination (Exact resource array of { id, control_no, training, dates, date_from, date_to })
  const trainings = Array.isArray(p.trainings)
    ? p.trainings.map((t) => ({
        title: t.training || '—',
        dates: formatTrainingDates(t),
      }))
    : []

  const TRAININGS_PER_PAGE = 15
  const trainingChunks = []
  if (trainings.length === 0) {
    trainingChunks.push([])
  } else {
    for (let i = 0; i < trainings.length; i += TRAININGS_PER_PAGE) {
      trainingChunks.push(trainings.slice(i, i + TRAININGS_PER_PAGE))
    }
  }

  const totalPages = 1 + trainingChunks.length

  return `
    <!-- PAGE 1: Personnel Record -->
    <div class="employee-print-page page-1">
      <div class="page-body">
        <div class="print-header">
          <div class="header-photo-box">
            ${
              photo
                ? `<img src="${escapeHtml(photo)}" alt="${escapeHtml(name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><div class="photo-placeholder" style="display:none;"><span class="photo-placeholder-text">PHOTO</span></div>`
                : `<div class="photo-placeholder"><span class="photo-placeholder-text">PHOTO</span></div>`
            }
          </div>
          <div class="header-details">
            <h1 class="emp-name">${escapeHtml(name)}</h1>
            <div class="emp-position">${escapeHtml(designation)}</div>
            <div class="emp-office">${escapeHtml(office)}</div>
          </div>
        </div>

        <div class="section-bar">PERSONAL INFORMATION</div>
        <table class="data-table">
          <tbody>
            <tr>
              <td class="label-cell" style="width: 17%;">Gender</td>
              <td class="val-cell" style="width: 33%;">${escapeHtml(gender)}</td>
              <td class="label-cell" style="width: 17%;">Civil Status</td>
              <td class="val-cell" style="width: 33%;">${escapeHtml(civilStatus)}</td>
            </tr>
            <tr>
              <td class="label-cell">Birth Date</td>
              <td class="val-cell">${escapeHtml(birthDate)}</td>
              <td class="label-cell">Blood Type</td>
              <td class="val-cell">${escapeHtml(bloodType)}</td>
            </tr>
            <tr>
              <td class="label-cell">Birth Place</td>
              <td class="val-cell">${escapeHtml(birthPlace)}</td>
              <td class="label-cell">Home Address</td>
              <td class="val-cell">${escapeHtml(address)}</td>
            </tr>
            <tr>
              <td class="label-cell">Father</td>
              <td class="val-cell">${escapeHtml(father)}</td>
              <td class="label-cell">Mother</td>
              <td class="val-cell">${escapeHtml(mother)}</td>
            </tr>
          </tbody>
        </table>

        <div class="section-bar">EMPLOYMENT INFORMATION</div>
        <table class="data-table">
          <tbody>
            <tr>
              <td class="label-cell" style="width: 17%;">Designation</td>
              <td class="val-cell" style="width: 33%;">${escapeHtml(designation)}</td>
              <td class="label-cell" style="width: 17%;">Employment Status</td>
              <td class="val-cell" style="width: 33%;">${escapeHtml(status)}</td>
            </tr>
            <tr>
              <td class="label-cell">Office</td>
              <td class="val-cell">${escapeHtml(office)}</td>
              <td class="label-cell">Monthly Rate</td>
              <td class="val-cell font-mono">${escapeHtml(monthlyRate)}</td>
            </tr>
            <tr>
              <td class="label-cell">Status</td>
              <td class="val-cell" ${isInactive ? '' : 'colspan="3"'}>${statusBadgeHtml}</td>
              ${
                isInactive
                  ? `<td class="label-cell">Separation Date</td><td class="val-cell val-negative">${escapeHtml(separationDate)}</td>`
                  : ''
              }
            </tr>
          </tbody>
        </table>

        <div class="section-bar">SERVICE RECORD</div>
        <table class="data-table">
          <thead>
            <tr class="teal-row">
              <th style="width: 30%;">SERVICE TYPE</th>
              <th style="width: 30%;">DATE OF ASSUMPTION</th>
              <th style="width: 40%;">LENGTH OF SERVICE</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="val-cell">Service Record</td>
              <td class="val-cell">${escapeHtml(serviceAssumption)}</td>
              <td class="val-cell">${escapeHtml(serviceLength)}</td>
            </tr>
            <tr>
              <td class="val-cell">Government Service Record</td>
              <td class="val-cell">${escapeHtml(govAssumption)}</td>
              <td class="val-cell">${escapeHtml(govLength)}</td>
            </tr>
          </tbody>
        </table>

        <div class="section-bar">ELIGIBILITY</div>
        <table class="data-table">
          <tbody>
            ${
              eligibilities.length
                ? eligibilities
                    .map((item) => `<tr><td class="val-cell">${escapeHtml(item)}</td></tr>`)
                    .join('')
                : `<tr><td class="val-cell text-muted">None recorded</td></tr>`
            }
          </tbody>
        </table>

        <div class="section-bar">EDUCATION ATTAINMENT</div>
        <table class="data-table">
          <thead>
            <tr class="teal-row">
              <th style="width: 18%;">LEVEL</th>
              <th style="width: 34%;">SCHOOL</th>
              <th style="width: 36%;">DEGREE / COURSE</th>
              <th style="width: 12%;">STATUS</th>
            </tr>
          </thead>
          <tbody>
            ${
              educations.length
                ? educations
                    .map(
                      (edu) => `
                        <tr>
                          <td class="val-cell">${escapeHtml(edu.level)}</td>
                          <td class="val-cell">${escapeHtml(edu.school)}</td>
                          <td class="val-cell">${escapeHtml(edu.degree)}</td>
                          <td class="val-cell">${escapeHtml(edu.status)}</td>
                        </tr>
                      `,
                    )
                    .join('')
                : `<tr><td colspan="4" class="val-cell text-muted">No education records</td></tr>`
            }
          </tbody>
        </table>
      </div>

      <div class="print-footer">
        <span class="footer-left">EMPLOYEE PERSONNEL INFORMATION</span>
        <span class="footer-right">Page 1 of ${totalPages}</span>
      </div>
    </div>

    ${trainingChunks
      .map((chunk, chunkIdx) => {
        const pageNum = chunkIdx + 2
        const startIdx = chunkIdx * TRAININGS_PER_PAGE
        const sectionTitle =
          chunkIdx === 0 ? 'TRAININGS & SEMINARS' : 'TRAININGS & SEMINARS (CONTINUED)'

        return `
          <!-- PAGE ${pageNum}: Training History -->
          <div class="employee-print-page page-${pageNum}">
            <div class="page-body">
              <div class="print-header no-photo">
                <div class="header-details">
                  <h1 class="emp-name">${escapeHtml(name)}</h1>
                  <div class="emp-position">${escapeHtml(designation)}</div>
                  <div class="emp-office">${escapeHtml(office)}</div>
                </div>
              </div>

              <div class="section-bar">${sectionTitle}</div>
              <table class="data-table training-table">
                <thead>
                  <tr class="teal-row">
                    <th style="width: 6%; text-align: center;">NO.</th>
                    <th style="width: 68%;">TRAINING / SEMINAR TITLE</th>
                    <th style="width: 26%;">INCLUSIVE DATES</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    chunk.length
                      ? chunk
                          .map(
                            (t, idx) => `
                              <tr>
                                <td class="val-cell" style="text-align: center;">${startIdx + idx + 1}</td>
                                <td class="val-cell text-uppercase">${escapeHtml(t.title)}</td>
                                <td class="val-cell">${escapeHtml(t.dates)}</td>
                              </tr>
                            `,
                          )
                          .join('')
                      : `<tr><td colspan="3" class="val-cell text-center text-muted">No trainings or seminars recorded</td></tr>`
                  }
                </tbody>
              </table>
            </div>

            <div class="print-footer">
              <span class="footer-left">EMPLOYEE PERSONNEL INFORMATION</span>
              <span class="footer-right">Page ${pageNum} of ${totalPages}</span>
            </div>
          </div>
        `
      })
      .join('')}
  `
}

export const EMPLOYEE_PROFILE_PRINT_CSS = `
  @page {
    size: A4 portrait;
    margin: 0;
  }

  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
    font-family: Arial, Helvetica, sans-serif !important;
    color: #0f172a !important;
    overflow: visible !important;
  }

  .employee-print-page {
    width: 210mm;
    min-height: 297mm;
    height: 297mm;
    max-height: 297mm;
    padding: 12mm 15mm 10mm 15mm;
    box-sizing: border-box;
    margin: 0 auto;
    background: #ffffff;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    page-break-after: always;
    break-after: page;
    page-break-inside: avoid;
    break-inside: avoid;
  }

  .employee-print-page:last-child {
    page-break-after: auto;
    break-after: auto;
  }

  .page-body {
    width: 100%;
  }

  .print-header {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 18px;
    margin-bottom: 14px;
  }

  .print-header.no-photo {
    margin-bottom: 14px;
    display: block;
  }

  .header-photo-box {
    width: 150px;
    height: 150px;
    aspect-ratio: 1 / 1;
    border: 1px solid #94a3b8;
    background: #f8fafc;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .header-photo-box img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .photo-placeholder-text {
    font-size: 14px;
    font-weight: 700;
    color: #94a3b8;
    letter-spacing: 1px;
  }

  .header-details {
    flex: 1;
    min-width: 0;
  }

  .header-left {
    flex: 1;
    padding-right: 16px;
  }

  .emp-name {
    font-size: 26px;
    font-weight: 800;
    color: #1e293b;
    text-transform: uppercase;
    letter-spacing: 0.3px;
    line-height: 1.15;
    margin: 0 0 4px 0;
  }

  .emp-position {
    font-size: 16px;
    color: #334155;
    font-weight: 600;
    line-height: 1.3;
    margin-bottom: 3px;
  }

  .emp-office {
    font-size: 14px;
    color: #64748b;
    font-weight: 500;
    line-height: 1.3;
  }

  .header-status-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 7px;
  }

  .status-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    border-radius: 9999px;
    font-size: 12px;
    font-weight: 700;
    line-height: 1.25;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    display: inline-block;
  }

  // .status-badge-active {
  //   background-color: #ecfdf3 !important;
  //   color: #065f46 !important;
  //   border: 1px solid #a7f3d0;
  // }

  // .status-badge-active .status-dot {
  //   background-color: #10b981 !important;
  // }

  // .status-badge-inactive {
  //   color: #991b1b !important;
  // }

  .separation-tag {
    display: inline-flex;
    align-items: center;
    padding: 2.5px 9px;
    border-radius: 9999px;
    font-size: 11.5px;
    font-weight: 600;
    line-height: 1.25;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  // .val-negative {
  //   color: #991b1b !important;
  //   font-weight: 700 !important;
  // }

  .emp-subtitle {
    font-size: 15px;
    color: #475569;
    font-weight: 500;
    margin-bottom: 3px;
  }

  .emp-document-title {
    font-size: 13px;
    font-weight: 600;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.8px;
  }

  .section-bar {
    background-color: #1b5e20 !important;
    color: #ffffff !important;
    font-size: 13px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    padding: 7px 10px;
    border: 1px solid #1b5e20;
    margin-top: 10px;
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .data-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12.5px;
    table-layout: fixed;
    box-sizing: border-box;
    margin-bottom: 2px;
  }

  .data-table th,
  .data-table td {
    border: 1px solid #cbd5e1;
    padding: 5.5px 8px;
    vertical-align: middle;
    box-sizing: border-box;
    word-break: break-word;
    line-height: 1.35;
  }

  .data-table .label-cell {
    background-color: #f8fafc !important;
    color: #334155;
    font-weight: 700;
    font-size: 12px;
    letter-spacing: 0.2px;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .data-table .val-cell {
    background-color: #ffffff !important;
    color: #0f172a;
    font-size: 12.5px;
    font-weight: 500;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .data-table thead tr.teal-row th,
  .data-table tr.teal-row th {
    background-color: #2e7d32 !important;
    color: #ffffff !important;
    font-weight: 700;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    padding: 6px 8px;
    text-align: left;
    border: 1px solid #2e7d32;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .training-table thead {
    display: table-header-group;
  }

  .training-table tr {
    page-break-inside: avoid;
    break-inside: avoid;
  }

  .training-table td {
    padding: 5px 8px;
    font-size: 11.5px;
  }

  .text-uppercase {
    text-transform: uppercase;
  }

  .text-muted {
    color: #94a3b8;
    font-style: italic;
  }

  .font-mono {
    font-family: monospace;
  }

  .print-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 11px;
    color: #94a3b8;
    font-weight: 500;
    letter-spacing: 0.4px;
    border-top: 1px solid #f1f5f9;
    padding-top: 6px;
    margin-top: auto;
  }
`

export function printEmployeeProfile(profile) {
  let iframe = document.getElementById('employee-profile-print-frame')
  if (!iframe) {
    iframe = document.createElement('iframe')
    iframe.id = 'employee-profile-print-frame'
    iframe.style.position = 'fixed'
    iframe.style.right = '0'
    iframe.style.bottom = '0'
    iframe.style.width = '0'
    iframe.style.height = '0'
    iframe.style.border = '0'
    iframe.style.opacity = '0'
    iframe.style.pointerEvents = 'none'
    document.body.appendChild(iframe)
  }

  const contentHtml = buildEmployeeProfileHtml(profile)
  const doc = iframe.contentWindow.document
  doc.open()
  doc.write(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>Employee Profile Record</title>
        <style>
          ${EMPLOYEE_PROFILE_PRINT_CSS}
        </style>
      </head>
      <body>
        ${contentHtml}
      </body>
    </html>
  `)
  doc.close()

  const executePrint = () => {
    try {
      iframe.contentWindow.focus()
      iframe.contentWindow.print()
    } catch (e) {
      console.error('Iframe print error, falling back to window.print():', e)
      window.print()
    }
  }

  // Ensure any photo inside iframe is loaded before triggering print setup
  const imgs = doc.images
  if (imgs && imgs.length > 0) {
    let loadedCount = 0
    let printed = false
    const onImgComplete = () => {
      loadedCount++
      if (loadedCount >= imgs.length && !printed) {
        printed = true
        setTimeout(executePrint, 50)
      }
    }
    for (let i = 0; i < imgs.length; i++) {
      if (imgs[i].complete) {
        onImgComplete()
      } else {
        imgs[i].onload = onImgComplete
        imgs[i].onerror = onImgComplete
      }
    }
    // Safety fallback timeout
    setTimeout(() => {
      if (!printed) {
        printed = true
        executePrint()
      }
    }, 250)
  } else {
    setTimeout(executePrint, 60)
  }
}

export default {
  buildEmployeeProfileHtml,
  printEmployeeProfile,
  EMPLOYEE_PROFILE_PRINT_CSS,
}
