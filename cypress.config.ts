import {defineConfig} from "cypress";

// Tests e2e contra el sistema completo, con la UI servida por NGINX y el login local de
// snippet-searcher-infra (docker-compose.local-auth.yml + dev/ui.sh). Ver "Tests de Cypress" en el README.
// CYPRESS_BASE_URL y CYPRESS_AUTH_URL cambian los valores por defecto.
export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:8088",
    env: {
      // Emisor del login local: la página de login, el token y la Management API de mentira
      AUTH_URL: "http://auth.localhost:8088",
      AUDIENCE: "https://snippet-searcher/api",
    },
    // El reproceso por Redis (lint y formato) tarda unos segundos
    defaultCommandTimeout: 10000,
    video: false,
  },
});
