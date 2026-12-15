describe('Add snippet tests', () => {
  beforeEach(() => {
    cy.login('alice')
    cy.intercept('POST', '/api/snippets').as('postRequest');
    cy.visit("/")
  })

  it('Can add snippets manually', () => {
    const name = `manual ${Date.now()}`

    cy.contains('button', 'Add Snippet').click();
    cy.contains('li', 'Create snippet').click();
    cy.get('#name').type(name);
    cy.get('#demo-simple-select').click()
    cy.get('[data-testid="menu-option-printscript"]').click()

    cy.get('[data-testid="add-snippet-code-editor"] textarea')
        .type('const snippet: string = "some snippet";{enter}println(snippet);');
    cy.contains('button', 'Save Snippet').click();

    cy.wait('@postRequest').then(({response}) => {
      expect(response?.statusCode).to.eq(201)
      expect(response?.body).to.include.keys("id", "name", "content", "language")
      expect(response?.body.name).to.eq(name)
    });
    // La lista es paginada: se busca por nombre
    cy.get('input[aria-label="search"]').type(name)
    cy.contains('[data-testid="snippet-row"]', name).should('exist')
  })

  it('Shows the error of an invalid snippet and does not create it', () => {
    const name = `invalid ${Date.now()}`

    cy.contains('button', 'Add Snippet').click();
    cy.contains('li', 'Create snippet').click();
    cy.get('#name').type(name);
    cy.get('[data-testid="add-snippet-code-editor"] textarea').type('let x = ;');
    cy.contains('button', 'Save Snippet').click();

    cy.wait('@postRequest').its('response.statusCode').should('eq', 422);
    // El modal queda abierto para corregirlo y el snippet no aparece en la lista
    cy.contains('button', 'Save Snippet').should('be.visible');
    cy.get('body').should('contain', '1:');
    cy.get('[data-testid="snippet-row"]').should('not.contain', name)
  })

  it('Can add snippets via file', () => {
    cy.get('[data-testid="upload-file-input"]').selectFile("cypress/fixtures/example_ps.ps", {force: true})

    // El nombre sale del archivo y el contenido del fixture
    cy.get('#name').should('have.value', 'example_ps');
    cy.get('[data-testid="add-snippet-code-editor"] textarea').should('contain.value', 'println(greeting);');
    cy.contains('button', 'Save Snippet').click();

    cy.wait('@postRequest').then(({response}) => {
      expect(response?.statusCode).to.eq(201)
      expect(response?.body).to.include.keys("id", "name", "content", "language")
    });
  })
})
