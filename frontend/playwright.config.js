import { defineConfig, devices } from '@playwright/test'

// Tests End-to-End : simulent un vrai navigateur qui clique/tape comme un
// utilisateur réel, contre l'application COMPLÈTE (frontend + backend + DB).
// Prérequis avant de lancer ces tests : l'app doit tourner (docker compose up,
// ou npm run dev + backend lancé séparément).
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: 'html',
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure'
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } }
  ]
})
