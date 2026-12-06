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

  it('navega a Destinos, lista los destinos desde MSW y los filtra por continente y búsqueda', () => {
    cy.get('header nav').contains('Destinos').click()
    cy.contains('h2', 'Destinos').should('be.visible')

    // Listado completo obtenido desde GET /api/destinos
    cy.contains('7 destinos encontrados').should('be.visible')
    cy.get('article').should('have.length', 7)

    // Filtro por continente
    cy.get('[aria-label="Filtrar por continente"]').contains('button', 'Europa').click()
    cy.contains('2 destinos encontrados').should('be.visible')
    cy.get('article').should('have.length', 2)
    cy.contains('article', 'Roma').should('be.visible')
    cy.contains('article', 'Barcelona').should('be.visible')

    // Búsqueda por texto (sin tildes ni mayúsculas)
    cy.get('[aria-label="Filtrar por continente"]').contains('button', 'Todos').click()
    cy.get('input[type="search"]').type('peru')
    cy.contains('1 destino encontrado').should('be.visible')
    cy.contains('article', 'Cusco').should('be.visible')

    // Búsqueda sin resultados y limpieza de filtros
    cy.get('input[type="search"]').clear().type('xyz')
    cy.contains('No hay destinos que coincidan con los filtros seleccionados.').should('be.visible')
    cy.contains('button', 'Limpiar filtros').click()
    cy.get('article').should('have.length', 7)
  })

  it('abre el detalle de un destino con sus vuelos y hoteles obtenidos por GraphQL', () => {
    cy.get('header nav').contains('Destinos').click()
    cy.contains('article', 'Cusco').contains('Ver vuelos y hoteles').click()

    // Datos del destino desde GET /api/destinos/cusco
    cy.url().should('include', '/destinos/cusco')
    cy.contains('h2', 'Cusco').should('be.visible')
    cy.contains('Perú').should('be.visible')
    cy.contains('h3', 'Planifica tu viaje').should('be.visible')

    // Vuelos desde la query ObtenerVuelos, ordenados por precio
    cy.contains('3 vuelos · ordenados por precio').should('be.visible')
    cy.get('article').should('have.length', 3)
    cy.get('article').first().should('contain', 'JetSMART')
    cy.get('article').first().contains('button', 'Sin disponibilidad').should('be.disabled')

    // Hoteles desde la query ObtenerHoteles
    cy.get('[aria-label="Tipo de opción de viaje"]').contains('button', 'Hoteles').click()
    cy.contains('3 hoteles · ordenados por precio').should('be.visible')
    cy.contains('article', 'Casona San Blas').should('be.visible')
    cy.contains('article', 'Hotel Inti Raymi').should('be.visible')
  })

  it('arma un viaje eligiendo vuelo y hotel y muestra el resumen con el costo total en Mi viaje', () => {
    cy.contains('a', 'Cusco, Perú').click()
    cy.contains('h2', 'Cusco').should('be.visible')

    // Elegir el vuelo LATAM LA 2455 (7 noches: 12 al 19 de diciembre)
    cy.contains('article', 'LA 2455').contains('button', 'Elegir este vuelo').click()
    cy.contains('article', 'LA 2455').contains('button', '✓ Elegido · Quitar').should('be.visible')
    cy.get('header nav [aria-label="1 opciones elegidas"]').should('have.text', '1')
    cy.contains('vuelo ✓ · hotel —').should('be.visible')

    // Elegir el hotel
    cy.get('[aria-label="Tipo de opción de viaje"]').contains('button', 'Hoteles').click()
    cy.contains('article', 'Hotel Inti Raymi').contains('button', 'Elegir este hotel').click()
    cy.get('header nav [aria-label="2 opciones elegidas"]').should('have.text', '2')
    cy.contains('vuelo ✓ · hotel ✓').should('be.visible')

    // Resumen en Mi viaje: 1 pasajero x $389.900 + 7 noches x $89.000
    cy.contains('a', 'Ver mi viaje →').click()
    cy.url().should('include', '/mi-viaje')
    cy.contains('h2', 'Mi viaje a Cusco').should('be.visible')
    cy.contains('LA 2455').should('be.visible')
    cy.contains('Hotel Inti Raymi').should('be.visible')
    cy.contains('dt', 'Total').next('dd').should('have.text', '$ 1.012.900')

    // Al cambiar a 2 pasajeros se recalcula el total
    cy.get('#pasajeros').type('{selectall}2')
    cy.contains('dt', 'Total').next('dd').should('have.text', '$ 1.402.800')
  })

  it('muestra un mensaje de error cuando el servidor responde 500 y se recupera al reintentar', () => {
    // Simulador del pie de página: MSW responderá con error 500
    cy.get('footer select').select('error500')
    cy.reload()

    cy.get('[role="alert"]')
      .should('contain', 'El servidor tuvo un problema')
      .and('contain', 'Error 500: el servidor no pudo procesar la solicitud.')

    // Se vuelve al escenario normal y se reintenta la petición
    cy.get('footer select').select('normal')
    cy.contains('button', 'Reintentar').click()
    cy.get('[role="alert"]').should('not.exist')
    cy.contains('h3', 'Accesos rápidos').parent().find('ul li').should('have.length', 7)
  })
})
