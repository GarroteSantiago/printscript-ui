describe('Home', () => {
  beforeEach(() => {
    cy.login('alice')
  })

  it('Renders home', () => {
    cy.visit('/')
    cy.contains('.MuiTypography-h6', 'Printscript').should('be.visible');
    cy.get('input[aria-label="search"]').should('be.visible');
    cy.contains('button', 'Add Snippet').should('be.visible');
  })

  it('Renders the first snippets', () => {
    cy.createSnippet('alice', {name: `home ${Date.now()}`, content: 'println("home");'})

    cy.visit('/')
    cy.get('[data-testid="snippet-row"]')
        .should('have.length.greaterThan', 0)
        .and('have.length.at.most', 10)
  })

  it('Can create snippet find snippets by name', () => {
    const name = `find me ${Date.now()}`

    cy.createSnippet('alice', {name, content: 'println("find me");'}).then((snippet) => {
      expect(snippet.name).to.eq(name)
      expect(snippet).to.haveOwnProperty('id')
    })

    cy.intercept('GET', '/api/snippets?*').as('getSnippets')
    cy.visit('/')
    cy.wait('@getSnippets')

    cy.get('input[aria-label="search"]').type(name)
    cy.wait('@getSnippets').its('request.url').should('include', `name=${encodeURIComponent(name).replace(/%20/g, '+')}`)

    cy.get('[data-testid="snippet-row"]').should('have.length', 1).and('contain', name)
  })
})
