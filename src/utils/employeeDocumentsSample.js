function svgToDataUri(svg) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.trim())}`
}

function escapeXml(text = '') {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function buildSamplePreview({
  variant = 'form',
  title = 'Official Document',
  subtitle = 'Republic of the Philippines · City of Tagum',
  code = 'CS FORM',
  accent = '#1c6b43',
} = {}) {
  const safeTitle = escapeXml(title).slice(0, 38)
  const safeSub = escapeXml(subtitle).slice(0, 48)
  const safeCode = escapeXml(code).slice(0, 18)

  if (variant === 'certificate') {
    return svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480">
        <rect width="640" height="480" fill="#eef2ef"/>
        <rect x="44" y="42" width="552" height="396" rx="6" fill="#d9e0dc" opacity="0.55"/>
        <rect x="40" y="38" width="552" height="396" rx="6" fill="#fffdf9" stroke="#dfe5e1" stroke-width="1.5"/>
        <rect x="58" y="56" width="516" height="360" rx="3" fill="none" stroke="${accent}" stroke-width="1.5" opacity="0.45"/>
        <rect x="64" y="62" width="504" height="348" rx="2" fill="none" stroke="#c9a84c" stroke-width="1" opacity="0.6"/>
        <circle cx="316" cy="112" r="20" fill="${accent}" opacity="0.12"/>
        <circle cx="316" cy="112" r="12" fill="none" stroke="${accent}" stroke-width="1.8" opacity="0.75"/>
        <text x="316" y="156" text-anchor="middle" font-family="Poppins, Segoe UI, sans-serif" font-size="10" fill="#6d7b74" letter-spacing="1.6">${safeSub.toUpperCase()}</text>
        <text x="316" y="192" text-anchor="middle" font-family="Georgia, serif" font-size="20" font-weight="700" fill="#1e2933">${safeTitle}</text>
        <rect x="176" y="214" width="280" height="5" rx="2.5" fill="#dfe6e2"/>
        <rect x="136" y="236" width="360" height="6" rx="3" fill="#cfd8d3"/>
        <rect x="156" y="254" width="320" height="6" rx="3" fill="#dbe2de"/>
        <rect x="196" y="272" width="240" height="6" rx="3" fill="#e3e9e6"/>
        <circle cx="316" cy="342" r="24" fill="#f7eed3" stroke="#c9a84c" stroke-width="1.8"/>
        <circle cx="316" cy="342" r="16" fill="none" stroke="#c9a84c" stroke-width="1" stroke-dasharray="3 2"/>
        <path d="M308 362 L302 388 L316 380 L330 388 L324 362" fill="#c9a84c" opacity="0.75"/>
        <line x1="120" y1="360" x2="224" y2="360" stroke="#9aa7a0" stroke-width="1.2"/>
        <path d="M138 354 Q162 336 176 352 T208 346" fill="none" stroke="#2c3e35" stroke-width="1.6" opacity="0.7"/>
        <rect x="144" y="368" width="64" height="5" rx="2.5" fill="#b7c2bc"/>
        <line x1="408" y1="360" x2="512" y2="360" stroke="#9aa7a0" stroke-width="1.2"/>
        <path d="M430 353 Q452 338 468 353 T496 347" fill="none" stroke="#2c3e35" stroke-width="1.6" opacity="0.7"/>
        <rect x="432" y="368" width="64" height="5" rx="2.5" fill="#b7c2bc"/>
      </svg>
    `)
  }

  if (variant === 'id-card') {
    return svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480">
        <rect width="640" height="480" fill="#eef2ef"/>
        <rect x="86" y="96" width="476" height="296" rx="16" fill="#d4ddd8" opacity="0.6"/>
        <rect x="82" y="90" width="476" height="296" rx="16" fill="#ffffff" stroke="#d8e1dc" stroke-width="1.5"/>
        <path d="M82 106 Q82 90 98 90 L542 90 Q558 90 558 106 L558 148 L82 148 Z" fill="${accent}"/>
        <circle cx="118" cy="119" r="14" fill="#ffffff" opacity="0.22"/>
        <text x="144" y="116" font-family="Poppins, Segoe UI, sans-serif" font-size="11" font-weight="600" fill="#ffffff" letter-spacing="0.8">${safeCode}</text>
        <text x="144" y="133" font-family="Poppins, Segoe UI, sans-serif" font-size="13" font-weight="700" fill="#ffffff">${safeTitle}</text>
        <rect x="112" y="176" width="118" height="142" rx="8" fill="#edf3f0" stroke="#cfd9d4" stroke-width="1.2"/>
        <circle cx="171" cy="226" r="24" fill="#b8c7bf"/>
        <path d="M133 306 C136 274, 206 274, 209 306 Z" fill="#b8c7bf"/>
        <rect x="256" y="182" width="90" height="6" rx="3" fill="#9fb0a7"/>
        <rect x="256" y="196" width="210" height="10" rx="4" fill="#2c3a34" opacity="0.82"/>
        <rect x="256" y="224" width="76" height="6" rx="3" fill="#9fb0a7"/>
        <rect x="256" y="238" width="164" height="9" rx="4" fill="#495851" opacity="0.72"/>
        <rect x="256" y="266" width="110" height="6" rx="3" fill="#9fb0a7"/>
        <rect x="256" y="280" width="136" height="9" rx="4" fill="#495851" opacity="0.72"/>
        <rect x="468" y="262" width="56" height="56" rx="6" fill="#f3f6f4" stroke="#d8e1dc"/>
        <rect x="478" y="272" width="14" height="14" fill="#43534c"/>
        <rect x="500" y="272" width="14" height="14" fill="#43534c"/>
        <rect x="478" y="294" width="14" height="14" fill="#43534c"/>
        <rect x="502" y="296" width="10" height="10" fill="#7c8c84"/>
        <rect x="112" y="342" width="412" height="18" rx="3" fill="#f3f6f4"/>
        <g fill="#51615a" opacity="0.65">
          <rect x="124" y="346" width="3" height="10"/><rect x="131" y="346" width="6" height="10"/>
          <rect x="141" y="346" width="2" height="10"/><rect x="147" y="346" width="5" height="10"/>
          <rect x="157" y="346" width="3" height="10"/><rect x="164" y="346" width="7" height="10"/>
          <rect x="176" y="346" width="2" height="10"/><rect x="182" y="346" width="4" height="10"/>
          <rect x="190" y="346" width="6" height="10"/><rect x="200" y="346" width="3" height="10"/>
          <rect x="208" y="346" width="5" height="10"/><rect x="218" y="346" width="2" height="10"/>
          <rect x="225" y="346" width="7" height="10"/><rect x="236" y="346" width="3" height="10"/>
        </g>
      </svg>
    `)
  }

  if (variant === 'photo') {
    return svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480">
        <rect width="640" height="480" fill="#eef2ef"/>
        <rect x="164" y="54" width="320" height="380" rx="8" fill="#d4ddd8" opacity="0.6"/>
        <rect x="160" y="48" width="320" height="380" rx="8" fill="#ffffff" stroke="#dce3df" stroke-width="1.5"/>
        <rect x="182" y="70" width="276" height="312" rx="4" fill="#e6efea"/>
        <circle cx="320" cy="184" r="54" fill="#9fb5aa"/>
        <path d="M222 382 C228 296, 412 296, 418 382 Z" fill="#274c3b"/>
        <path d="M294 294 L320 338 L346 294 Z" fill="#ffffff"/>
        <text x="320" y="407" text-anchor="middle" font-family="Poppins, Segoe UI, sans-serif" font-size="12" font-weight="600" fill="#46554e">${safeTitle}</text>
      </svg>
    `)
  }

  // Default: Scanned Official Form / Sheet
  return svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480">
      <rect width="640" height="480" fill="#eef2ef"/>
      <rect x="118" y="32" width="412" height="424" rx="5" fill="#d5ded9" opacity="0.6"/>
      <rect x="114" y="26" width="412" height="424" rx="5" fill="#ffffff" stroke="#dce4df" stroke-width="1.5"/>
      <rect x="142" y="52" width="66" height="18" rx="3" fill="${accent}" opacity="0.12"/>
      <text x="175" y="65" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="${accent}">${safeCode}</text>
      <circle cx="482" cy="64" r="14" fill="${accent}" opacity="0.14"/>
      <circle cx="482" cy="64" r="8" fill="none" stroke="${accent}" stroke-width="1.4" opacity="0.7"/>
      <text x="142" y="96" font-family="Poppins, Segoe UI, sans-serif" font-size="14.5" font-weight="700" fill="#1e2933">${safeTitle}</text>
      <text x="142" y="113" font-family="Poppins, Segoe UI, sans-serif" font-size="10" fill="#73827a">${safeSub}</text>
      <line x1="142" y1="126" x2="498" y2="126" stroke="#dce4df" stroke-width="1.4"/>
      <rect x="142" y="140" width="356" height="22" rx="3" fill="#f4f8f5" stroke="#e2e9e5"/>
      <rect x="152" y="148" width="96" height="6" rx="3" fill="${accent}" opacity="0.55"/>
      <g stroke="#e4ebe7" stroke-width="1">
        <rect x="142" y="170" width="172" height="34" rx="2" fill="#ffffff"/>
        <rect x="326" y="170" width="172" height="34" rx="2" fill="#ffffff"/>
        <rect x="142" y="212" width="356" height="34" rx="2" fill="#ffffff"/>
        <rect x="142" y="254" width="112" height="34" rx="2" fill="#ffffff"/>
        <rect x="264" y="254" width="112" height="34" rx="2" fill="#ffffff"/>
        <rect x="386" y="254" width="112" height="34" rx="2" fill="#ffffff"/>
      </g>
      <g fill="#5b6b63" opacity="0.65">
        <rect x="152" y="180" width="54" height="5" rx="2.5" opacity="0.5"/>
        <rect x="152" y="191" width="118" height="6" rx="3"/>
        <rect x="336" y="180" width="64" height="5" rx="2.5" opacity="0.5"/>
        <rect x="336" y="191" width="124" height="6" rx="3"/>
        <rect x="152" y="222" width="84" height="5" rx="2.5" opacity="0.5"/>
        <rect x="152" y="233" width="248" height="6" rx="3"/>
        <rect x="152" y="264" width="46" height="5" rx="2.5" opacity="0.5"/>
        <rect x="152" y="275" width="76" height="6" rx="3"/>
        <rect x="274" y="264" width="52" height="5" rx="2.5" opacity="0.5"/>
        <rect x="274" y="275" width="72" height="6" rx="3"/>
        <rect x="396" y="264" width="48" height="5" rx="2.5" opacity="0.5"/>
        <rect x="396" y="275" width="68" height="6" rx="3"/>
      </g>
      <rect x="142" y="304" width="356" height="58" rx="3" fill="#fafcfb" stroke="#e4ebe7"/>
      <rect x="154" y="316" width="310" height="5" rx="2.5" fill="#ced8d2"/>
      <rect x="154" y="329" width="286" height="5" rx="2.5" fill="#d8e0dc"/>
      <rect x="154" y="342" width="214" height="5" rx="2.5" fill="#e1e8e4"/>
      <circle cx="182" cy="404" r="19" fill="none" stroke="${accent}" stroke-width="1.4" opacity="0.4"/>
      <text x="182" y="407" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7" font-weight="700" fill="${accent}" opacity="0.65">VERIFIED</text>
      <line x1="364" y1="412" x2="492" y2="412" stroke="#9aa8a0" stroke-width="1.2"/>
      <path d="M382 405 Q408 384 424 404 T468 396" fill="none" stroke="#24362d" stroke-width="1.8" opacity="0.78"/>
      <rect x="394" y="420" width="72" height="5" rx="2.5" fill="#b4c0ba"/>
    </svg>
  `)
}

export function createSampleEmployeeDocuments(employeeName = 'Employee') {
  const cleanEmployee = employeeName || 'Employee'

  const folders = [
    {
      id: 'folder-201-appointment',
      name: '201 File & Appointment Papers',
      updated_at: '2026-11-28',
    },
    {
      id: 'folder-gov-ids',
      name: 'Government IDs & Clearances',
      updated_at: '2026-11-24',
    },
    {
      id: 'folder-certificates',
      name: 'Training & Eligibility Certificates',
      updated_at: '2026-11-18',
    },
  ]

  const documents = [
    // Folder 1: 201 File & Appointment Papers
    {
      id: 'doc-101',
      folder_id: 'folder-201-appointment',
      document_name: 'Appointment Form (CS Form 33-B)',
      original_name: 'cs_form_33b_appointment_scan.jpg',
      mime_type: 'image/jpeg',
      size: 942080,
      uploaded_at: 'Nov 28, 2026',
      is_sample: true,
      url: buildSamplePreview({
        variant: 'form',
        code: 'CS FORM 33-B',
        title: 'Appointment Form',
        subtitle: `City Government of Tagum · ${cleanEmployee}`,
        accent: '#006430',
      }),
    },
    {
      id: 'doc-102',
      folder_id: 'folder-201-appointment',
      document_name: 'Oath of Office (CS Form 32)',
      original_name: 'oath_of_office_signed.jpg',
      mime_type: 'image/jpeg',
      size: 786432,
      uploaded_at: 'Nov 28, 2026',
      is_sample: true,
      url: buildSamplePreview({
        variant: 'certificate',
        code: 'CS FORM 32',
        title: 'Oath of Office',
        subtitle: 'Republic of the Philippines · City of Tagum',
        accent: '#006430',
      }),
    },
    {
      id: 'doc-103',
      folder_id: 'folder-201-appointment',
      document_name: 'Position Description Form',
      original_name: 'pdf_dbm_csc_form1.png',
      mime_type: 'image/png',
      size: 864256,
      uploaded_at: 'Nov 26, 2026',
      is_sample: true,
      url: buildSamplePreview({
        variant: 'form',
        code: 'DBM-CSC FORM 1',
        title: 'Position Description Form',
        subtitle: 'Human Resource Management Office',
        accent: '#1f5f43',
      }),
    },
    {
      id: 'doc-104',
      folder_id: 'folder-201-appointment',
      document_name: 'Certification of Assumption to Duty',
      original_name: 'assumption_to_duty_2026.jpg',
      mime_type: 'image/jpeg',
      size: 712704,
      uploaded_at: 'Nov 25, 2026',
      is_sample: true,
      url: buildSamplePreview({
        variant: 'form',
        code: 'CS FORM 4',
        title: 'Assumption to Duty',
        subtitle: `Certified Record · ${cleanEmployee}`,
        accent: '#006430',
      }),
    },

    // Folder 2: Government IDs & Clearances
    {
      id: 'doc-201',
      folder_id: 'folder-gov-ids',
      document_name: 'GSIS UMID Card (Front)',
      original_name: 'gsis_umid_front.jpg',
      mime_type: 'image/jpeg',
      size: 624640,
      uploaded_at: 'Nov 24, 2026',
      is_sample: true,
      url: buildSamplePreview({
        variant: 'id-card',
        code: 'REPUBLIC OF THE PHILIPPINES',
        title: 'Unified Multi-Purpose ID',
        accent: '#0f5c3a',
      }),
    },
    {
      id: 'doc-202',
      folder_id: 'folder-gov-ids',
      document_name: 'PhilHealth & TIN Identification',
      original_name: 'philhealth_tin_card.png',
      mime_type: 'image/png',
      size: 548864,
      uploaded_at: 'Nov 22, 2026',
      is_sample: true,
      url: buildSamplePreview({
        variant: 'id-card',
        code: 'PHILHEALTH · BIR TIN',
        title: 'Member Identification Card',
        accent: '#236947',
      }),
    },
    {
      id: 'doc-203',
      folder_id: 'folder-gov-ids',
      document_name: 'NBI Clearance (2026 Renewal)',
      original_name: 'nbi_clearance_2026.jpg',
      mime_type: 'image/jpeg',
      size: 835584,
      uploaded_at: 'Nov 20, 2026',
      is_sample: true,
      url: buildSamplePreview({
        variant: 'form',
        code: 'NBI CLEARANCE',
        title: 'Multi-Purpose Clearance',
        subtitle: 'National Bureau of Investigation',
        accent: '#2b5843',
      }),
    },

    // Folder 3: Training & Eligibility Certificates
    {
      id: 'doc-301',
      folder_id: 'folder-certificates',
      document_name: 'Civil Service Professional Eligibility',
      original_name: 'csc_prof_eligibility_cert.jpg',
      mime_type: 'image/jpeg',
      size: 1146880,
      uploaded_at: 'Nov 18, 2026',
      is_sample: true,
      url: buildSamplePreview({
        variant: 'certificate',
        code: 'CSC ELIGIBILITY',
        title: 'Certificate of Eligibility',
        subtitle: 'Civil Service Commission · Career Service Professional',
        accent: '#006430',
      }),
    },
    {
      id: 'doc-302',
      folder_id: 'folder-certificates',
      document_name: 'Public Service Leadership Seminar',
      original_name: 'leadership_seminar_32hrs.jpg',
      mime_type: 'image/jpeg',
      size: 921600,
      uploaded_at: 'Nov 14, 2026',
      is_sample: true,
      url: buildSamplePreview({
        variant: 'certificate',
        code: '32 TRAINING HOURS',
        title: 'Certificate of Completion',
        subtitle: 'Supervisory & Public Service Leadership',
        accent: '#1d6844',
      }),
    },
    {
      id: 'doc-303',
      folder_id: 'folder-certificates',
      document_name: 'Records Management & Archiving Workshop',
      original_name: 'records_mgmt_workshop.png',
      mime_type: 'image/png',
      size: 876544,
      uploaded_at: 'Nov 10, 2026',
      is_sample: true,
      url: buildSamplePreview({
        variant: 'certificate',
        code: '16 TRAINING HOURS',
        title: 'Certificate of Participation',
        subtitle: 'Digital Records & Archival Governance',
        accent: '#285e46',
      }),
    },
    {
      id: 'doc-304',
      folder_id: 'folder-certificates',
      document_name: 'Bachelor Degree Diploma',
      original_name: 'university_diploma_scan.jpg',
      mime_type: 'image/jpeg',
      size: 1258291,
      uploaded_at: 'Nov 04, 2026',
      is_sample: true,
      url: buildSamplePreview({
        variant: 'certificate',
        code: 'ACADEMIC RECORD',
        title: 'University Diploma',
        subtitle: 'Official Academic Credentials',
        accent: '#1a5a3c',
      }),
    },

    // Individual / Ungrouped Gallery Images
    {
      id: 'doc-401',
      folder_id: null,
      document_name: 'Personal Data Sheet (CS Form 212) - Page 1',
      original_name: 'pds_2026_page_1.jpg',
      mime_type: 'image/jpeg',
      size: 983040,
      uploaded_at: 'Dec 02, 2026',
      is_sample: true,
      url: buildSamplePreview({
        variant: 'form',
        code: 'CS FORM 212',
        title: 'Personal Data Sheet · Page 1',
        subtitle: `Personal & Family Background · ${cleanEmployee}`,
        accent: '#006430',
      }),
    },
    {
      id: 'doc-402',
      folder_id: null,
      document_name: 'Personal Data Sheet (CS Form 212) - Page 2',
      original_name: 'pds_2026_page_2.jpg',
      mime_type: 'image/jpeg',
      size: 951296,
      uploaded_at: 'Dec 02, 2026',
      is_sample: true,
      url: buildSamplePreview({
        variant: 'form',
        code: 'CS FORM 212',
        title: 'Personal Data Sheet · Page 2',
        subtitle: 'Civil Service Eligibility & Work Experience',
        accent: '#006430',
      }),
    },
    {
      id: 'doc-403',
      folder_id: null,
      document_name: 'Official 2x2 Employee ID Portrait',
      original_name: 'employee_2x2_portrait.png',
      mime_type: 'image/png',
      size: 482304,
      uploaded_at: 'Nov 30, 2026',
      is_sample: true,
      url: buildSamplePreview({
        variant: 'photo',
        code: '2X2 PHOTO',
        title: '2x2 Official ID Photo',
        accent: '#006430',
      }),
    },
    {
      id: 'doc-404',
      folder_id: null,
      document_name: 'Annual Physical & Medical Clearance',
      original_name: 'medical_exam_clearance_2026.jpg',
      mime_type: 'image/jpeg',
      size: 745472,
      uploaded_at: 'Nov 29, 2026',
      is_sample: true,
      url: buildSamplePreview({
        variant: 'form',
        code: 'CS FORM 211',
        title: 'Medical Certificate',
        subtitle: 'Annual Employee Health Examination',
        accent: '#216344',
      }),
    },
  ]

  return { folders, documents }
}
