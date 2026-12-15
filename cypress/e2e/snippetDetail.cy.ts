describe('Snippet detail tests', () => {
  const content = 'let nombre: string = readInput("Nombre");\nlet saludo: string = "Hola " + nombre;\nprintln(saludo);\n'
  let name: string
  let id: string

  beforeEach(() => {
    name = `detail ${Date.now()}`
    cy.createSnippet('alice', {name, content}).then(snippet => {
      id = snippet.id
    })
    cy.login('alice')
    cy.openSnippet(name)
  })

  it('Can share a snippet', () => {
    cy.intercept('POST', '/api/snippets/*/share').as('share')

    cy.get('[aria-label="Share"]').click();
    cy.get('input[role="combobox"]').type('bob');
    // La búsqueda de usuarios espera 3 s sin teclear
    cy.contains('[role="option"]', 'bob', {timeout: 15000}).click();
    cy.contains('button', /^Share$/).click();

    cy.wait('@share').its('response.statusCode').should('eq', 200);
    cy.contains('Snippet shared').should('be.visible');
    cy.then(() => cy.getSnippet('bob', id)).its('status').should('eq', 200)
  })

  it('Can run snippets', function () {
    cy.contains('button', 'Run').click();
    cy.get('input[placeholder="Nombre"]').type('Cypress{enter}');

    cy.get('[data-testid="execution-output"] textarea').should('contain.value', 'Hola Cypress');
    cy.contains('Finished').should('be.visible');
  });

  it('Can format snippets', function () {
    cy.intercept('POST', '/api/format').as('format')

    cy.get('[data-testid="snippet-code-editor"] textarea').clear().type('let   x:number=1;');
    cy.get('[aria-label="Format"]').click();

    cy.wait('@format').its('response.statusCode').should('eq', 200);
    cy.get('[data-testid="snippet-code-editor"] textarea').should('not.have.value', 'let   x:number=1;');
  });

  it('Can save snippets', function () {
    cy.intercept('PUT', '/api/snippets/*').as('update')

    cy.get('[data-testid="snippet-code-editor"] textarea').type('{moveToEnd}println("Some new line");');
    cy.get('[aria-label="Save changes"]').click();

    cy.wait('@update').its('response.statusCode').should('eq', 200);
    cy.then(() => cy.getSnippet('alice', id)).its('body.content').should('contain', 'println("Some new line");')
  });

  it('Can delete snippets', function () {
    cy.intercept('DELETE', '/api/snippets/*').as('delete')

    cy.get('[aria-label="Delete"]').click();
    cy.contains('button', /^Delete$/).click();

    cy.wait('@delete').its('response.statusCode').should('be.oneOf', [200, 204]);
    cy.contains('h4', name).should('not.exist');
    cy.then(() => cy.getSnippet('alice', id)).its('status').should('eq', 404)
  })
})
