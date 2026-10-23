export function formatRole(role) {
  if (!role) return ''

  return String(role)
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function splitFullName(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  return {
    firstname: parts[0] || '',
    lastname: parts.slice(1).join(' '),
  }
}

export function resolveProfilePhotoUrl(photo) {
  if (!photo) return ''

  const photoPath = String(photo).trim()
  if (!photoPath) return ''

  // Local previews, data urls and fully-qualified urls pass through untouched
  // (the backend already returns e.g. http://host/storage/profile-photos/x.jpg).
  if (/^(blob:|data:)/i.test(photoPath) || /^https?:\/\//i.test(photoPath)) {
    return photoPath
  }

  const apiBaseUrl = import.meta.env.APP_API_BASE_URL || ''
  const appBaseUrl = import.meta.env.APP_BASE_URL || apiBaseUrl
  const normalizedApiBaseUrl = String(apiBaseUrl).replace(/\/+$/, '')
  const normalizedAppBaseUrl = String(appBaseUrl).replace(/\/+$/, '')

  if (!normalizedApiBaseUrl && !normalizedAppBaseUrl) {
    return photoPath
  }

  const normalizedPhotoPath = photoPath.replace(/^\/+/, '')

  // Relative storage path -> served from the backend public/storage directory
  // (e.g. "profile-photos/foo.jpg", "storage/profile-photos/foo.jpg").
  const storageSegmentMatch = normalizedPhotoPath.match(/^storage\/(.+)$/i)
  const relativePath = storageSegmentMatch ? storageSegmentMatch[1] : normalizedPhotoPath

  if (storageSegmentMatch || /^(profile-photos|pds-profile-photo)\//.test(relativePath)) {
    const storageBase = normalizedApiBaseUrl || normalizedAppBaseUrl
    return `${storageBase}/storage/${relativePath}`
  }

  const isPlainFileName = !normalizedPhotoPath.includes('/')
  const baseUrl = isPlainFileName ? normalizedApiBaseUrl : normalizedAppBaseUrl
  const pathPrefix = isPlainFileName ? 'Pics/' : ''

  return `${baseUrl}/${pathPrefix}${normalizedPhotoPath}`
}

export function mapAuthUserToProfile(user) {
  if (!user) {
    return {
      firstname: '',
      lastname: '',
      role: '',
      username: '',
      email: '',
      department: '',
      contactNo: '',
      photo: '',
      status: '',
    }
  }

  const fromName = splitFullName(user.name)

  const photo = user.photo || user.avatar || user.profile_pic || user.profile_picture || ''

  return {
    firstname: user.firstname || user.first_name || fromName.firstname,
    lastname: user.lastname || user.last_name || fromName.lastname,
    role: formatRole(user.role || user.user_role || user.user_position),
    username: user.username || user.email || '',
    email: user.email || '',
    department: user.department || user.office || user.office_name || '',
    contactNo: user.contact_no || user.contactNo || user.phone || user.mobile || '',
    photo: resolveProfilePhotoUrl(photo),
    status: resolveStatus(user),
  }
}

export function resolveStatus(user) {
  if (!user) return ''
  if (user.status) return String(user.status)

  if (user.is_active === false || user.active === false) return 'Inactive'
  if (user.is_active === true || user.active === true) return 'Active'

  return 'Active'
}

export function safeInternalPath(path) {
  if (typeof path !== 'string') return '/'
  if (!path.startsWith('/') || path.startsWith('//') || path.startsWith('/login')) return '/'
  return path
}
