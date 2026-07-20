import { test, expect } from '@playwright/test'

test.describe('Page d\'accueil publique', () => {
  test('affiche le contenu principal et les liens de navigation', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('EasyJob').first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'Créer un compte' }).first()).toBeVisible()
  })

  test('navigue vers la page Explorer', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Explorer' }).first().click()
    await expect(page).toHaveURL(/\/explorer/)
    await expect(page.getByPlaceholder('Plombier, électricien, ménage…')).toBeVisible()
  })

  test('navigue vers la page de connexion', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Connexion' }).click()
    await expect(page).toHaveURL(/\/connexion/)
    await expect(page.getByPlaceholder('vous@exemple.com')).toBeVisible()
  })
})
