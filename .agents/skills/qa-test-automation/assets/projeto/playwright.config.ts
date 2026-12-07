import { defineConfig, devices } from '@playwright/test';

/* Carrega variáveis do .env (BASE_URL e DATABASE_URL), se o arquivo existir. */
try {
  process.loadEnvFile();
} catch {}

export default defineConfig({
  testDir: './playwright/e2e',
  /* Os testes dividem o mesmo catálogo de 10 rovers e o banco só aceita uma reserva
   * confirmada por rover, então eles rodam um de cada vez. */
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: 'html',
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'kiosk',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
