import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { api, getToken, setToken as persistToken, ApiError } from './api.js'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [token, setTokenState] = useState(() => getToken())
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  const [professions, setProfessions] = useState([])
  const [towns, setTowns] = useState([])
  const [refLoaded, setRefLoaded] = useState(false)

  const [favoris, setFavoris] = useState([])
  const [demandes, setDemandes] = useState([])
  const [toasts, setToasts] = useState([])
  const [language, setLanguageState] = useState(() => localStorage.getItem('easyjob_langue') || 'fr')

  const pushToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random()
    setToasts(t => [...t, { id, message, type }])
    setTimeout(() => setToasts(t => t.filter(toast => toast.id !== id)), 4000)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts(t => t.filter(toast => toast.id !== id))
  }, [])

  const setLanguage = useCallback((code) => {
    const next = code === 'en' ? 'en' : 'fr'
    setLanguageState(next)
    localStorage.setItem('easyjob_langue', next)
    document.documentElement.lang = next
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const logout = useCallback(() => {
    persistToken(null)
    setTokenState(null)
    setUser(null)
    setFavoris([])
    setDemandes([])
  }, [])

  // Référentiels publics (professions/villes) — chargés une seule fois,
  // utilisés par ExplorerPage, NewDemandePage, etc.
  useEffect(() => {
    Promise.all([api.getProfessions(), api.getTowns()])
      .then(([profs, tws]) => {
        setProfessions(profs || [])
        setTowns(tws || [])
      })
      .catch(() => { /* silencieux : l'app reste utilisable, listes vides */ })
      .finally(() => setRefLoaded(true))
  }, [])

  // Vérifie la validité du token au chargement de l'app
  useEffect(() => {
    if (!token) { setAuthLoading(false); return }
    api.me()
      .then(u => setUser(u))
      .catch(() => logout())
      .finally(() => setAuthLoading(false))
  }, [])

  const refreshFavoris = useCallback((userId) => {
    if (!userId) return
    api.getFavoris(userId).then(setFavoris).catch(() => {})
  }, [])

  useEffect(() => {
    if (user?.id) refreshFavoris(user.id)
  }, [user?.id, refreshFavoris])

  const refreshDemandes = useCallback(() => {
    // Un artisan ne crée jamais de demande — inutile d'appeler l'API pour ce rôle.
    if (!user?.id || user.role === 'artisan') return
    api.getRequestsByUser(user.id, { size: 50 })
      .then(page => setDemandes(page?.content || []))
      .catch(() => {})
  }, [user?.id, user?.role])

  useEffect(() => { refreshDemandes() }, [refreshDemandes])

  const login = useCallback(async (email, password) => {
    const res = await api.login({ email, password })
    persistToken(res.token)
    setTokenState(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const register = useCallback(async ({ name, email, phone, password, role }) => {
    const res = await api.register({ name, email, phone, password, role })
    persistToken(res.token)
    setTokenState(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const completeQuiz = useCallback(async () => {
    if (!user?.id) return
    const updated = await api.updateUser(user.id, { quizPassed: true })
    setUser(updated)
  }, [user?.id])

  const updateCurrentUser = useCallback(async (payload) => {
    if (!user?.id) return null
    const updated = await api.updateUser(user.id, payload)
    setUser(updated)
    return updated
  }, [user?.id])

  const toggleFavori = useCallback(async (artisanId) => {
    if (!user?.id) {
      pushToast('Connectez-vous pour ajouter un favori', 'warning')
      return
    }
    try {
      const res = await api.toggleFavori(user.id, artisanId)
      setFavoris(f => res.favori ? [...f, artisanId] : f.filter(id => id !== artisanId))
      return res.favori
    } catch (e) {
      pushToast(e.message || "Impossible de mettre à jour les favoris", 'warning')
    }
  }, [user?.id, pushToast])

  const addDemande = useCallback(async (payload) => {
    if (!user?.id) {
      pushToast('Connectez-vous pour publier une demande', 'warning')
      throw new Error('not authenticated')
    }
    const created = await api.createRequest({ ...payload, userId: user.id })
    setDemandes(d => [created, ...d])
    return created
  }, [user?.id, pushToast])

  const value = {
    token,
    user,
    authLoading,
    isAuthenticated: !!user,
    role: user?.role || null,
    login,
    register,
    logout,
    completeQuiz,
    updateCurrentUser,
    professions, towns, refLoaded,
    favoris, toggleFavori, refreshFavoris,
    demandes, addDemande, refreshDemandes,
    language, setLanguage,
    toasts, pushToast, dismissToast,
    ApiError
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
