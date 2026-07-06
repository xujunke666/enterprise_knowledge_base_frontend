import axios from 'axios'

const instance = axios.create({
  baseURL: '/api',
  timeout: 60000
})

instance.interceptors.response.use(
  response => {
    return response
  },
  error => {
    console.error('Request error:', error)
    return Promise.reject(error)
  }
)

export const uploadFile = (kbId, documentId, file) => {
  const formData = new FormData()
  formData.append('file', file)
  return instance.post(`/upload?kb_id=${kbId}&document_id=${documentId}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export const chatStream = async (kbId, documentId, sessionId, query) => {
  return await fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      kb_id: kbId,
      document_id: documentId,
      session_id: sessionId,
      query: query
    })
  })
}

export const getChatHistory = (kbId, sessionId) => {
  return instance.get('/chat/history', {
    params: {
      kb_id: kbId,
      session_id: sessionId
    }
  })
}

export const getSessions = (kbId) => {
  return instance.get('/chat/sessions', {
    params: { kb_id: kbId }
  })
}

export const createSession = (kbId, sessionId) => {
  return instance.post('/chat/session/create', {
    kb_id: kbId,
    session_id: sessionId
  })
}

export const listDocuments = (kbId) => {
  return instance.get(`/documents?kb_id=${kbId}`)
}

export const getDocumentDetail = (kbId, documentId) => {
  return instance.get(`/document/detail?kb_id=${kbId}&document_id=${documentId}`)
}

export const deleteDocument = (kbId, documentId) => {
  return instance.delete(`/document?kb_id=${kbId}&document_id=${documentId}`)
}
