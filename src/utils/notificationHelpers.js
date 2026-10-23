export function normalizeNotification(raw, index = 0) {
  const data = raw?.data || {}

  return {
    id: raw?.id ?? `${data.type ?? 'notification'}-${index}`,
    type: data.type || raw?.type || null,
    title: data.title || 'Notification',
    message: data.message || '',
    url: data.url || null,
    status: data.status || null,
    readAt: raw?.read_at || null,
    createdAt: raw?.created_at || null,
    rawData: data,
  }
}

export function isUnread(notification) {
  return !notification?.readAt
}

export function notificationIcon(type) {
  switch (type) {
    case 'pds_update':
      return 'description'
    case 'service_record':
    case 'service_record_request':
      return 'folder_special'
    default:
      return 'notifications'
  }
}

export function notificationPath(url) {
  if (!url || typeof url !== 'string') return null

  try {
    const parsed = new URL(url, window.location.origin)
    return `${parsed.pathname}${parsed.search}${parsed.hash}` || null
  } catch {
    return url.startsWith('/') ? url : null
  }
}
