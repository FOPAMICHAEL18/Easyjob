import { test, expect } from '@playwright/test'

// Parcours critique : inscription -> quiz obligatoire, et connexion.
// Ce test valide toute la chaîne réelle Frontend -> API -> MySQL (Phase 5),
// pas seulement le rendu visuel : si le JWT n'est pas généré correctement
// par le backend, ou si CORS bloque la requête, ce test échoue.
//
// Chaque test est indépendant (pas d'ordre imposé) : quand un compte doit
// préexister, on le crée directement via l'API (fixture `request`) plutôt
// que de dépendre d'un test précédent — bonne pratique pour paralléliser
// les tests sans état partagé fragile.

const API_URL = process.env.PLAYWRIGHT_API_URL || 'http://localhost:8081/api/v1'
const password = 'MotDePasse123'

test.describe('Inscription et connexion', () => {
  test('un nouveau client peut créer un compte et atterrit sur le quiz obligatoire', async ({ page }) => {
    const email = `e2e-register-${Date.now()}@easyjob-test.com`

    await page.goto('/inscription')

    // Le rôle "Client" est sélectionné par défaut
    await page.getByPlaceholder('Votre nom').fill('Jean Testeur')
    await page.getByPlaceholder('vous@exemple.com').fill(email)
    await page.getByPlaceholder('6 99 00 00 01').fill('699112233')
    await page.getByPlaceholder('8 caractères minimum').fill(password)

    await page.getByRole('button', { name: 'Créer mon compte' }).click()

    // Redirection obligatoire vers le quiz de sécurité (ProtectedRoute)
    await expect(page).toHaveURL(/\/quiz/, { timeout: 10_000 })
    await expect(page.getByText(/Question 1/)).toBeVisible()
  })

  test('un compte existant peut se reconnecter', async ({ page, request }) => {
    const email = `e2e-login-${Date.now()}@easyjob-test.com`

    // Compte créé directement via l'API pour isoler ce test de celui d'inscription
    const res = await request.post(`${API_URL}/auth/register`, {
      data: { name: 'Compte Existant', email, phone: '699445566', password, role: 'client' }
    })
    expect(res.ok()).toBeTruthy()

    await page.goto('/connexion')
    await page.getByPlaceholder('vous@exemple.com').fill(email)
    await page.getByPlaceholder('••••••••').fill(password)
    await page.getByRole('button', { name: 'Se connecter' }).click()

    // Le compte fraîchement créé n'a pas encore validé le quiz -> redirigé dessus
    await expect(page).toHaveURL(/\/quiz/, { timeout: 10_000 })
  })

  test('un mauvais mot de passe est rejeté avec un message clair', async ({ page, request }) => {
    const email = `e2e-badpass-${Date.now()}@easyjob-test.com`
    await request.post(`${API_URL}/auth/register`, {
      data: { name: 'Test Mauvais Password', email, phone: '699778899', password, role: 'client' }
    })

    await page.goto('/connexion')
    await page.getByPlaceholder('vous@exemple.com').fill(email)
    await page.getByPlaceholder('••••••••').fill('CeciEstFaux123')
    await page.getByRole('button', { name: 'Se connecter' }).click()

    await expect(page.getByText(/incorrect/i)).toBeVisible({ timeout: 10_000 })
    await expect(page).toHaveURL(/\/connexion/)
  })

  test('un email déjà utilisé est rejeté à l\'inscription', async ({ page, request }) => {
    const email = `e2e-duplicate-${Date.now()}@easyjob-test.com`
    await request.post(`${API_URL}/auth/register`, {
      data: { name: 'Premier Compte', email, phone: '699001122', password, role: 'client' }
    })

    await page.goto('/inscription')
    await page.getByPlaceholder('Votre nom').fill('Doublon Test')
    await page.getByPlaceholder('vous@exemple.com').fill(email)
    await page.getByPlaceholder('6 99 00 00 01').fill('699332211')
    await page.getByPlaceholder('8 caractères minimum').fill(password)
    await page.getByRole('button', { name: 'Créer mon compte' }).click()

    await expect(page.getByText(/existe déjà/i)).toBeVisible({ timeout: 10_000 })
    await expect(page).toHaveURL(/\/inscription/)
  })
})
