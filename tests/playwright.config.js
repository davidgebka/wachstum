// Startet einen kleinen Webserver für prototype/ und testet die gebaute index.html.
// Vorher bauen: python3 prototype/build.py
const { defineConfig, devices } = require('@playwright/test');
const PORT = process.env.PW_PORT || 4173; // Parallelbetrieb: eigener Port je Arbeitskopie
module.exports = defineConfig({
  testDir: '.',
  // GitHub-Rechner sind langsam (WebGL ohne Grafikkarte): dort ein Test zur Zeit und mehr Geduld, verteilt auf vier Rechner (tests.yml)
  timeout: process.env.CI ? 150000 : 60000,
  workers: process.env.CI ? 1 : undefined,
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}/`,
    launchOptions: { args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] },
    serviceWorkers: 'block'
  },
  webServer: { command: `python3 -m http.server ${PORT} --directory ../prototype`, url: `http://localhost:${PORT}/index.html`, reuseExistingServer: true },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } }, testIgnore: /mobil\.spec\.js/ },
    { name: 'mobil', use: { ...devices['Pixel 7'] }, testMatch: /mobil\.spec\.js/ }
  ]
});
