describe('Protected routes test', () => {
  it('should redirect to login when accessing a protected route unauthenticated', () => {
    cy.visit('/');

    cy.origin(Cypress.env('AUTH_URL'), () => {
      cy.location('href').should('include', '/snippet-searcher/authorize')
    })
  });

  it('should display login content', () => {
    cy.visit('/');

    cy.origin(Cypress.env('AUTH_URL'), () => {
      cy.contains('h1', 'Login local').should('exist');
      cy.contains('button', 'Entrar como alice').should('exist');
      cy.contains('button', 'Entrar como bob').should('exist');
    })
  });

  it('should not redirect to login when the user is already authenticated', () => {
    cy.login('alice')

    cy.visit('/');

    cy.location('origin').should('eq', Cypress.config('baseUrl'));
    cy.contains('Printscript').should('be.visible');
    cy.contains('alice').should('be.visible');
    cy.contains('Log out').should('be.visible');
  });
})
