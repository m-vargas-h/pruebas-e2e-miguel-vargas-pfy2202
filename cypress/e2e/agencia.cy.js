/* eslint-disable no-undef */
const URL_APP = 'http://localhost:5173/pruebas-e2e-miguel-vargas-pfy2202/'

describe('Viajes Horizonte - Pruebas E2E con MSW', () => {
  beforeEach(() => {
    cy.visit(URL_APP)
  })

  it('muestra la página de inicio con el encabezado, el menú y los accesos rápidos', () => {
    cy.contains('header a', 'Viajes Horizonte').should('be.visible')
    cy.get('nav').contains('Inicio').should('be.visible')
    cy.get('nav').contains('Destinos').should('be.visible')
    cy.get('nav').contains('Mi viaje').should('be.visible')
    cy.contains('h2', 'Planifica tu próximo viaje').should('be.visible')

    // Los accesos rápidos vienen de la API REST simulada con MSW (7 destinos)
    cy.contains('h3', 'Accesos rápidos').parent().find('ul li').should('have.length', 7)
    cy.contains('Cusco, Perú').should('be.visible')
  })
})