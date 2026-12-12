// Startet einen kleinen Webserver für prototype/ und testet die gebaute index.html.
// Vorher bauen: python3 prototype/build.py
const { defineConfig, devices } = require('@playwright/test');
module.exports = defineConfig({
  testDir: '.',
  timeout: 60000,
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173/',
    launchOptions: { args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] },
    serviceWorkers: 'block'
  },
  webServer: { command: 'python3 -m http.server 4173 --directory ../prototype', url: 'http://localhost:4173/index.html', reuseExistingServer: true },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } }, testIgnore: /mobil\.spec\.js/ },
    { name: 'mobil', use: { ...devices['Pixel 7'] }, testMatch: /mobil\.spec\.js/ }
  ]
});
