// Client API — toutes les requêtes vers le backend Prestavice/EasyJob passent par ici.
// Base URL configurable via VITE_API_URL (voir .env.example).

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081/api/v1'
const TOKEN_KEY = 'easyjob_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

class ApiError extends Error {
  constructor(message, status, fields) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

async function request(path, { method = 'GET', body, params, auth = true } = {}) {
  let url = `${BASE_URL}${path}`
  if (params) {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    ).toString()
    if (qs) url += `?${qs}`
  }

  const headers = { 'Content-Type': 'application/json' }
  if (auth) {
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  let res
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    })
  } catch (networkErr) {
    throw new ApiError("Impossible de joindre le serveur EasyJob. Vérifiez votre connexion.", 0)
  }

  if (res.status === 204) return null

  let data = null
  const text = await res.text()
  if (text) {
    try { data = JSON.parse(text) } catch { data = text }
  }

  if (!res.ok) {
    const message = (data && (data.error || data.message)) || `Erreur ${res.status}`
    throw new ApiError(message, res.status, data?.fields)
  }

  return data
}

export const api = {
  // ---- Auth ----
  register: (payload) => request('/auth/register', { method: 'POST', body: payload, auth: false }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload, auth: false }),
  me: () => request('/auth/me'),

  // ---- Users ----
  updateUser: (id, payload) => request(`/users/${id}`, { method: 'PATCH', body: payload }),

  // ---- Référentiels ----
  getProfessions: () => request('/professions', { auth: false }),
  getTowns: () => request('/towns', { auth: false }),

  // ---- Artisans ----
  getArtisans: (params) => request('/artisans/search', { params, auth: false }),
  getAdminArtisans: (params) => request('/artisans/admin', { params }),
  getArtisan: (id) => request(`/artisans/${id}`, { auth: false }),
  getArtisanByUser: (userId) => request(`/artisans/by-user/${userId}`),
  createArtisan: (payload) => request('/artisans', { method: 'POST', body: payload }),
  updateArtisan: (id, payload) => request(`/artisans/${id}`, { method: 'PATCH', body: payload }),
  reviewArtisan: (id, payload) => request(`/artisans/${id}/review`, { method: 'PATCH', body: payload }),
  suspendArtisan: (id, payload) => request(`/artisans/${id}/suspend`, { method: 'PATCH', body: payload }),
  reinstateArtisan: (id) => request(`/artisans/${id}/reinstate`, { method: 'PATCH' }),

  // ---- Demandes (requests) ----
  createRequest: (payload) => request('/requests', { method: 'POST', body: payload }),
  updateRequest: (id, payload) => request(`/requests/${id}`, { method: 'PATCH', body: payload }),
  getRequest: (id) => request(`/requests/${id}`),
  getRequestsByUser: (userId, params) => request(`/requests/user/${userId}`, { params }),
  getRequestsByArtisan: (artisanId, params) => request(`/requests/artisan/${artisanId}`, { params }),
  getRequestsByProfession: (professionId, params) => request(`/requests/profession/${professionId}`, { params }),
  acceptRequest: (id, artisanId) => request(`/requests/${id}/accept`, { method: 'PATCH', params: { artisanId } }),
  cancelRequest: (id) => request(`/requests/${id}/cancel`, { method: 'PATCH' }),
  updateRequestStatus: (id, status) => request(`/requests/${id}/status`, { method: 'PATCH', params: { status } }),
  flagNonUrgent: (id) => request(`/requests/${id}/flag-non-urgent`, { method: 'PATCH' }),

  // ---- Avis (Trust Score) ----
  createAvis: (payload) => request('/avis', { method: 'POST', body: payload }),
  getAvisByArtisan: (artisanId) => request(`/avis/artisan/${artisanId}`, { auth: false }),
  getAvisByUser: (userId) => request(`/avis/user/${userId}`),
  updateAvis: (id, payload) => request(`/avis/${id}`, { method: 'PATCH', body: payload }),
  deleteAvis: (id) => request(`/avis/${id}`, { method: 'DELETE' }),
  repondreAvis: (id, reponse) => request(`/avis/${id}/reponse`, { method: 'PATCH', params: { reponse } }),

  // ---- Candidatures (postuler / choisir / refuser) — modèle "proposal" façon Upwork ----
  postulerCandidature: (payload) => request('/candidatures', { method: 'POST', body: payload }),
  getCandidaturesByRequest: (requestId) => request(`/candidatures/request/${requestId}`),
  getCandidaturesByArtisan: (artisanId, params) => request(`/candidatures/artisan/${artisanId}`, { params }),
  choisirCandidature: (id) => request(`/candidatures/${id}/choisir`, { method: 'PATCH' }),
  refuserCandidature: (id) => request(`/candidatures/${id}/refuser`, { method: 'PATCH' }),

  // ---- Favoris ----
  toggleFavori: (userId, artisanId) => request('/favoris/toggle', { method: 'POST', params: { userId, artisanId } }),
  getFavoris: (userId) => request(`/favoris/user/${userId}`),

  // ---- Signalements ----
  createSignalement: (payload) => request('/signalements', { method: 'POST', body: payload }),
  getSignalements: () => request('/signalements'),
  getSignalementsByArtisan: (artisanId) => request(`/signalements/artisan/${artisanId}`),
  updateSignalementStatus: (id, status) => request(`/signalements/${id}/status`, { method: 'PATCH', params: { status } }),

  // ---- Notifications ----
  getNotifications: (userId) => request(`/notifications/user/${userId}`),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
}

export { ApiError }
