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
  /* Relatórios em reports/: HTML para leitura e JUnit para o CI. */
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['junit', { outputFile: 'reports/junit.xml' }],
  ],
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
    /* Evidências em toda falha: trace e screenshot. Vídeo desligado. */
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'kiosk',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
