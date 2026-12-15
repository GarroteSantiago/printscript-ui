/// <reference types="cypress" />

// Comandos contra el login local de snippet-searcher-infra (docker-compose.local-auth.yml):
// un servidor OIDC de prueba sin contraseñas, que emite tokens con la forma de los de Auth0.

export type NewSnippet = {
  name: string
  content: string
  version?: string
}

const authUrl = () => Cypress.env("AUTH_URL") as string

// Login por la UI: la app redirige al login local y se elige el usuario. La sesión (el usuario de
// oidc-client-ts en sessionStorage) se guarda y se restaura en los tests siguientes.
Cypress.Commands.add("login", (username: string) => {
  cy.session(`local-${username}`, () => {
    cy.visit("/")
    cy.origin(authUrl(), {args: {username}}, ({username}) => {
      cy.contains("button", `Entrar como ${username}`).click()
    })
    cy.location("pathname").should("eq", "/")
    cy.contains(username).should("exist")
  }, {
    validate: () => {
      cy.window().then(win => {
        const keys = Object.keys(win.sessionStorage).filter(k => k.startsWith("oidc.user:"))
        expect(keys, "usuario de oidc-client-ts").to.have.length(1)
      })
    },
  })
})

// Access token sin navegador (grant password del servidor de prueba), para preparar datos por la API
Cypress.Commands.add("apiToken", (username: string) => {
  return cy.request({
    method: "POST",
    url: `${authUrl()}/snippet-searcher/token`,
    form: true,
    body: {
      grant_type: "password",
      username,
      password: "local",
      client_id: "cypress",
      audience: Cypress.env("AUDIENCE"),
    },
  }).its("body.access_token")
})

Cypress.Commands.add("createSnippet", (username: string, snippet: NewSnippet) => {
  return cy.apiToken(username).then(token =>
      cy.request({
        method: "POST",
        url: "/api/snippets",
        headers: {Authorization: `Bearer ${token}`},
        body: {language: "printscript", extension: "ps", version: "1.1", ...snippet},
      }).its("body")
  )
})

Cypress.Commands.add("getSnippet", (username: string, id: string) => {
  return cy.apiToken(username).then(token =>
      cy.request({
        url: `/api/snippets/${id}`,
        headers: {Authorization: `Bearer ${token}`},
        failOnStatusCode: false,
      })
  )
})

// Abre el detalle de un snippet desde la lista, buscándolo por nombre
Cypress.Commands.add("openSnippet", (name: string) => {
  cy.visit("/")
  cy.get('input[aria-label="search"]').clear().type(name)
  cy.contains('[data-testid="snippet-row"]', name).click()
  cy.contains("h4", name).should("be.visible")
})
