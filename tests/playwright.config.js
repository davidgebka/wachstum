// Startet einen kleinen Webserver für prototype/ und testet die gebaute index.html.
// Vorher bauen: python3 prototype/build.py
const { defineConfig, devices } = require('@playwright/test');
if (!process.env.LC_ALL && !/utf-?8/i.test(process.env.LANG || '')) process.env.LC_ALL = 'C.UTF-8'; // sonst heißt eine Datei mit Umlaut beim Herunterladen nur „download“
const PORT = process.env.PW_PORT || 4173; // Parallelbetrieb: eigener Port je Arbeitskopie
const NODE_FILES = /(modell|nachbarn|probespiel|roboter|schutt|zweck)\.spec\.js/;
const ONLY_NODE = process.env.PW_NODE === '1';
const BROWSER_PROJECTS = [
  { name: 'desktop', use: { viewport: { width: 1280, height: 800 } }, testIgnore: [/mobil\.spec\.js/, NODE_FILES] },
  { name: 'mobil', use: { ...devices['Pixel 7'] }, testMatch: /mobil\.spec\.js/ }
];
const NODE_PROJECT = { name: 'node', testMatch: NODE_FILES };
module.exports = defineConfig({
  testDir: '.',
  // GitHub-Rechner sind langsam (WebGL ohne Grafikkarte): Browser-Shards dort ein Test zur Zeit; Node-Tests laufen parallel (tests.yml)
  timeout: process.env.CI ? 150000 : 60000,
  workers: process.env.PW_WORKERS ? +process.env.PW_WORKERS : (ONLY_NODE ? undefined : (process.env.CI ? 1 : undefined)),
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}/`,
    launchOptions: { args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] },
    serviceWorkers: 'block'
  },
  webServer: ONLY_NODE ? undefined : { command: `python3 -m http.server ${PORT} --directory ../prototype`, url: `http://localhost:${PORT}/index.html`, reuseExistingServer: true },
  projects: ONLY_NODE ? [NODE_PROJECT] : [NODE_PROJECT, ...BROWSER_PROJECTS]
});
