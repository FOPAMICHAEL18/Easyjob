import { Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useApp } from './AppContext.jsx'
import { ToastStack } from './UI.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'
import LandingPage from './LandingPage.jsx'

// Code-splitting (Phase 7 - optimisation) : chaque page devient un chunk JS
// séparé, chargé à la demande plutôt que tout au premier chargement. Seule
// LandingPage (point d'entrée public) reste chargée immédiatement pour un
// premier affichage rapide.
const HowItWorksPage = lazy(() => import('./HowItWorksPage.jsx'))
const LoginPage = lazy(() => import('./LoginPage.jsx'))
const SignupPage = lazy(() => import('./SignupPage.jsx'))
const QuizPage = lazy(() => import('./QuizPage.jsx'))
const HomePage = lazy(() => import('./HomePage.jsx'))
const ExplorerPage = lazy(() => import('./ExplorerPage.jsx'))
const ArtisanProfilePage = lazy(() => import('./ArtisanProfilePage.jsx'))
const NewDemandePage = lazy(() => import('./NewDemandePage.jsx'))
const DemandesPage = lazy(() => import('./DemandesPage.jsx'))
const DemandeDetailPage = lazy(() => import('./DemandeDetailPage.jsx'))
const ContactsPage = lazy(() => import('./ContactsPage.jsx'))
const AccountPage = lazy(() => import('./AccountPage.jsx'))
const ArtisanDashboardPage = lazy(() => import('./ArtisanDashboardPage.jsx'))
const ArtisanProfileSetupPage = lazy(() => import('./ArtisanProfileSetupPage.jsx'))
const CandidaturesPage = lazy(() => import('./CandidaturesPage.jsx'))
const FavorisPage = lazy(() => import('./FavorisPage.jsx'))
const MesAvisPage = lazy(() => import('./MesAvisPage.jsx'))
const SettingsPage = lazy(() => import('./SettingsPage.jsx'))
const NotificationsPage = lazy(() => import('./NotificationsPage.jsx'))
const AdminSecurityPage = lazy(() => import('./AdminSecurityPage.jsx'))

function PageSpinner() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-surface-50">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

export default function App() {
  const { isAuthenticated, authLoading, toasts, dismissToast } = useApp()

  if (authLoading) return <PageSpinner />

  return (
    <>
      <Suspense fallback={<PageSpinner />}>
        <Routes>
          {/* Pages publiques — accessibles sans compte, comme sur Fiverr/Upwork */}
          <Route path="/" element={isAuthenticated ? <AuthenticatedHome /> : <LandingPage />} />
          <Route path="/comment-ca-marche" element={<HowItWorksPage />} />
          <Route path="/connexion" element={isAuthenticated ? <AuthenticatedHome /> : <LoginPage />} />
          <Route path="/inscription" element={isAuthenticated ? <AuthenticatedHome /> : <SignupPage />} />
          <Route path="/explorer" element={<ExplorerPage />} />
          <Route path="/artisan/:id" element={<ArtisanProfilePage />} />

          {/* Onboarding obligatoire (quiz sécurité) — cf. easyjob-fonctionnalites.md */}
          <Route path="/quiz" element={
            <ProtectedRoute><QuizPage /></ProtectedRoute>
          } />

          {/* Espace CLIENT — jamais accessible à un compte artisan (redirigé vers son dashboard) */}
          <Route path="/accueil" element={
            <ProtectedRoute requireRole="client"><HomePage /></ProtectedRoute>
          } />
          <Route path="/nouvelle-demande" element={
            <ProtectedRoute requireRole="client"><NewDemandePage /></ProtectedRoute>
          } />
          <Route path="/demandes" element={
            <ProtectedRoute requireRole="client"><DemandesPage /></ProtectedRoute>
          } />
          <Route path="/demande/:id" element={
            <ProtectedRoute requireRole="client"><DemandeDetailPage /></ProtectedRoute>
          } />
          <Route path="/favoris" element={
            <ProtectedRoute requireRole="client"><FavorisPage /></ProtectedRoute>
          } />
          <Route path="/mes-avis" element={
            <ProtectedRoute requireRole="client"><MesAvisPage /></ProtectedRoute>
          } />

          {/* Espace ARTISAN — jamais accessible à un compte client */}
          <Route path="/dashboard-artisan" element={
            <ProtectedRoute requireRole="artisan"><ArtisanDashboardPage /></ProtectedRoute>
          } />
          <Route path="/mon-profil" element={
            <ProtectedRoute requireRole="artisan"><ArtisanProfileSetupPage /></ProtectedRoute>
          } />
          <Route path="/candidatures" element={
            <ProtectedRoute requireRole="artisan"><CandidaturesPage /></ProtectedRoute>
          } />

          {/* Commun aux deux rôles */}
          <Route path="/contacts" element={
            <ProtectedRoute><ContactsPage /></ProtectedRoute>
          } />
          <Route path="/compte" element={
            <ProtectedRoute><AccountPage /></ProtectedRoute>
          } />
          <Route path="/parametres" element={
            <ProtectedRoute><SettingsPage /></ProtectedRoute>
          } />
          <Route path="/notifications" element={
            <ProtectedRoute><NotificationsPage /></ProtectedRoute>
          } />
          <Route path="/admin/securite" element={
            <ProtectedRoute requireRole="admin"><AdminSecurityPage /></ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </>
  )
}

function AuthenticatedHome() {
  const { role } = useApp()
  if (role === 'admin') return <Navigate to="/admin/securite" replace />
  if (role === 'artisan') return <Navigate to="/dashboard-artisan" replace />
  return <Navigate to="/accueil" replace />
}
