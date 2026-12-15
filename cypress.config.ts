import {defineConfig} from "cypress";

// Tests e2e contra el sistema completo, con la UI servida por NGINX y el login local de
// snippet-searcher-infra (docker-compose.local-auth.yml + dev/ui.sh). Ver "Tests de Cypress" en el README.
// CYPRESS_BASE_URL y CYPRESS_AUTH_URL cambian los valores por defecto.
//
// Los de cypress/e2e/deployed/ son el humo de un ambiente desplegado (Auth0, sin credenciales): solo
// corren con CYPRESS_DEPLOYED=true, y en ese caso los demás no.
const deployed = process.env.CYPRESS_DEPLOYED === "true"

export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:8088",
    env: {
      // Emisor del login local: la página de login, el token y la Management API de mentira
      AUTH_URL: "http://auth.localhost:8088",
      AUDIENCE: "https://snippet-searcher/api",
    },
    specPattern: deployed ? "cypress/e2e/deployed/**/*.cy.ts" : "cypress/e2e/*.cy.ts",
    // El reproceso por Redis (lint y formato) tarda unos segundos
    defaultCommandTimeout: 10000,
    video: false,
  },
});
