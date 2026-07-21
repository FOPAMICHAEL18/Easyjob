import { Navigate, useLocation } from 'react-router-dom'
import { useApp } from './AppContext.jsx'

// Protège une route : si aucun utilisateur authentifié (JWT valide côté backend),
// redirige vers /connexion. Si authentifié mais le quiz de sécurité obligatoire
// n'a pas encore été validé, redirige vers /quiz (sauf si déjà dessus).
//
// requireRole ('client' | 'artisan') : bloque l'accès aux pages qui n'ont
// aucun sens pour l'autre rôle (ex: un artisan ne doit jamais voir "Créer
// une demande" ou "Noter un artisan" — ce sont des actions client, pas
// artisan, et inversement pour "Tableau de bord").
export default function ProtectedRoute({ children, requireRole }) {
  const { isAuthenticated, user, role } = useApp()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/connexion" state={{ from: location.pathname }} replace />
  }

  if (requireRole && role !== requireRole) {
    const fallback = role === 'admin' ? '/admin/securite' : role === 'artisan' ? '/dashboard-artisan' : '/accueil'
    return <Navigate to={fallback} replace />
  }

  return children
}
