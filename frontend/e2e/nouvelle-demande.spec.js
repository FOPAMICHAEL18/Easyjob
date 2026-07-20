import { test, expect } from '@playwright/test'

// Parcours critique : publication d'une demande avec les nouvelles règles
// (budget en intervalle, photo obligatoire, justification urgence). On crée
// le compte et on valide le quiz directement via l'API pour isoler ce test
// du parcours d'onboarding (déjà couvert par auth.spec.js), puis on injecte
// le token en storage pour arriver directement sur le formulaire.

const API_URL = process.env.PLAYWRIGHT_API_URL || 'http://localhost:8081/api/v1'
const password = 'MotDePasse123'

async function registerAndAuthenticate(page, request, emailPrefix) {
  const email = `e2e-${emailPrefix}-${Date.now()}@easyjob-test.com`
  const res = await request.post(`${API_URL}/auth/register`, {
    data: { name: 'Client E2E', email, phone: `69900${Math.floor(Math.random() * 9000 + 1000)}`, password, role: 'client' }
  })
  expect(res.ok()).toBeTruthy()
  const body = await res.json()

  await request.patch(`${API_URL}/users/${body.user.id}`, {
    headers: { Authorization: `Bearer ${body.token}` },
    data: { quizPassed: true }
  })

  await page.addInitScript(token => {
    localStorage.setItem('easyjob_token', token)
  }, body.token)

  return body
}

test.describe('Publier une demande — nouvelles règles', () => {
  test('le bouton Continuer reste désactivé tant qu\'aucune photo n\'est ajoutée', async ({ page, request }) => {
    await registerAndAuthenticate(page, request, 'photo')
    await page.goto('/nouvelle-demande')

    // Étape 0 : catégorie
    await page.locator('.grid.grid-cols-2 button').first().click()
    await page.getByRole('button', { name: 'Continuer' }).click()

    // Étape 1 : description (>= 20 caractères) + devis ouvert par défaut
    await page.locator('textarea').fill('Une fuite d\'eau sous l\'évier de la cuisine, ça coule beaucoup')
    await page.getByRole('button', { name: 'Continuer' }).click()

    // Étape 2 : photos — le bouton doit être désactivé sans photo
    await expect(page.getByRole('button', { name: 'Continuer' })).toBeDisabled()
    await page.getByText('Ajouter une photo').click()
    await expect(page.getByRole('button', { name: 'Continuer' })).toBeEnabled()
  })

  test('une demande URGENT exige une justification d\'au moins 20 caractères', async ({ page, request }) => {
    await registerAndAuthenticate(page, request, 'urgent')
    await page.goto('/nouvelle-demande')

    await page.locator('.grid.grid-cols-2 button').first().click()
    await page.getByRole('button', { name: 'Continuer' }).click()
    await page.locator('textarea').fill('Une fuite d\'eau sous l\'évier de la cuisine, ça coule beaucoup')
    await page.getByRole('button', { name: 'Continuer' }).click()
    await page.getByText('Ajouter une photo').click()
    await page.getByRole('button', { name: 'Continuer' }).click()
    await page.locator('select').selectOption({ index: 1 })
    await page.getByRole('button', { name: 'Continuer' }).click()

    // Étape 4 : urgence
    await page.getByText("L'artisan doit accepter dans 4h").click()
    await expect(page.getByRole('button', { name: 'Continuer' })).toBeDisabled()
    await page.locator('textarea').last().fill('Fuite active qui inonde toute la cuisine en ce moment')
    await expect(page.getByRole('button', { name: 'Continuer' })).toBeEnabled()
  })
})
