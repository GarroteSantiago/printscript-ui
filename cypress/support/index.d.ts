declare namespace Cypress {
  interface Chainable {
    /** Login por la UI con el login local: cy.login('alice') */
    login(username: string): Chainable<void>

    /** Access token de un usuario del login local, para llamar a la API */
    apiToken(username: string): Chainable<string>

    /** Crea un snippet por la API como ese usuario (printscript 1.1 si no se dice otra cosa) */
    createSnippet(username: string, snippet: import("./commands").NewSnippet): Chainable<{ id: string, name: string }>

    /** GET /api/snippets/{id} como ese usuario, sin fallar por el status */
    getSnippet(username: string, id: string): Chainable<Response<{ content: string }>>

    /** Busca el snippet por nombre en la lista y abre su detalle */
    openSnippet(name: string): Chainable<void>
  }
}
