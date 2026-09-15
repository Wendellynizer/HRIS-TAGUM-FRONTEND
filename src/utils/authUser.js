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

  return {
    firstname: user.firstname || user.first_name || fromName.firstname,
    lastname: user.lastname || user.last_name || fromName.lastname,
    role: formatRole(user.role || user.user_role),
    username: user.username || user.email || '',
    email: user.email || '',
    department: user.department || user.office || user.office_name || '',
    contactNo: user.contact_no || user.contactNo || user.phone || user.mobile || '',
    photo: user.photo || user.avatar || user.profile_pic || user.profile_picture || '',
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
