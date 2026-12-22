import { API_BASE_URL, api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

function getBackendOrigin() {
  const baseUrl = import.meta.env.APP_BASE_URL
  if (baseUrl) return String(baseUrl).replace(/\/+$/, '')
  if (API_BASE_URL)
    return String(API_BASE_URL)
      .replace(/\/api\/?$/, '')
      .replace(/\/+$/, '')
  return ''
}

export function resolveDocumentUrl(doc) {
  if (!doc) return ''
  if (doc.url && /^(https?:|blob:|data:)/i.test(doc.url)) return doc.url
  const filePath = doc.file_path || doc.url
  if (!filePath) return ''
  if (/^(https?:|blob:|data:)/i.test(filePath)) return filePath
  const origin = getBackendOrigin()
  const cleanPath = String(filePath)
    .replace(/^\/+/, '')
    .replace(/^storage\/+/i, '')
  return origin ? `${origin}/storage/${cleanPath}` : `/storage/${cleanPath}`
}

export default {
  getCategories() {
    return api.get(BASEURL.LOOKUP.DOCUMENT_CATEGORIES)
  },

  getRoot(controlNo) {
    return api.get(BASEURL.DOCUMENTS.EMPLOYEE_ROOT(controlNo))
  },

  getCategoryDocuments(controlNo, categoryId) {
    return api.get(BASEURL.DOCUMENTS.EMPLOYEE_CATEGORY(controlNo, categoryId))
  },

  uploadSingle(controlNo, formData) {
    return api.post(BASEURL.DOCUMENTS.UPLOAD(controlNo), formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  uploadBatch(controlNo, formData) {
    return api.post(BASEURL.DOCUMENTS.BATCH_UPLOAD(controlNo), formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  getDocumentDetails(documentId) {
    return api.get(BASEURL.DOCUMENTS.DETAIL(documentId))
  },

  renameDocument(documentId, title) {
    return api.post(BASEURL.DOCUMENTS.RENAME(documentId), { title })
  },

  deleteDocument(documentId) {
    return api.post(BASEURL.DOCUMENTS.DELETE(documentId))
  },

  batchDeleteDocuments(documentIds) {
    return api.post(BASEURL.DOCUMENTS.BATCH_DELETE, { document_ids: documentIds })
  },

  moveToCategory(documentIds, documentCategoryId) {
    return api.post(BASEURL.DOCUMENTS.MOVE_TO_CATEGORY, {
      document_ids: documentIds,
      document_category_id: documentCategoryId,
    })
  },

  moveToGroup(documentIds, documentGroupId = null) {
    return api.post(BASEURL.DOCUMENTS.MOVE_TO_GROUP, {
      document_ids: documentIds,
      document_group_id: documentGroupId,
    })
  },

  createGroup(controlNo, name) {
    return api.post(BASEURL.DOCUMENTS.CREATE_GROUP(controlNo), { name })
  },

  getGroupDocuments(groupId) {
    return api.get(BASEURL.DOCUMENTS.GROUP_SHOW(groupId))
  },

  groupDocuments(groupId, documentIds) {
    return api.post(BASEURL.DOCUMENTS.GROUP_ADD(groupId), { document_ids: documentIds })
  },

  ungroupDocuments(groupId, documentIds) {
    return api.post(BASEURL.DOCUMENTS.GROUP_REMOVE(groupId), { document_ids: documentIds })
  },

  renameGroup(groupId, name) {
    return api.post(BASEURL.DOCUMENTS.GROUP_RENAME(groupId), { name })
  },

  deleteGroup(groupId) {
    return api.post(BASEURL.DOCUMENTS.GROUP_DELETE(groupId))
  },
}
