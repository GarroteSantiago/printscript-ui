// Humo de un ambiente desplegado (dev o prod, con Auth0). No necesita credenciales: comprueba que la UI
// carga y que su login con Auth0 está bien configurado. Se corre al final de cada despliegue:
//
//   CYPRESS_DEPLOYED=true CYPRESS_BASE_URL=https://<dominio> CYPRESS_AUTH0_DOMAIN=<tenant>.us.auth0.com \
//     npx cypress run --spec "cypress/e2e/deployed/**"
//
// Los tests completos (cypress/e2e/*.cy.ts) usan el login local de compose y no corren acá.
describe("Ambiente desplegado", () => {
  it("la UI responde con la aplicación", () => {
    cy.request("/").then(res => {
      expect(res.status).to.equal(200)
      expect(res.headers["content-type"]).to.contain("text/html")
      expect(res.body).to.contain('id="root"')
    })
  })

  it("sin sesión redirige al login de Auth0, que acepta la aplicación", () => {
    cy.visit("/")

    cy.origin(`https://${Cypress.env("AUTH0_DOMAIN")}`, () => {
      cy.location("pathname", {timeout: 20000}).should("match", /^\/(authorize|u\/login)/)
      // Si el client id o la URL de retorno no están registrados, Auth0 muestra su página de error
      cy.contains(/something went wrong|oops|invalid|callback url mismatch/i).should("not.exist")
      cy.get("input[name=username], input[name=email]").should("exist")
    })
  })
})
