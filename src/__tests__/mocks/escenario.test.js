import { ESCENARIOS, cambiarEscenario, obtenerEscenario } from '../../mocks/escenario'

// Escenario del backend mock elegido en el simulador del pie de página
describe('escenario del backend mock', () => {
    test('parte en el escenario normal', () => {
        expect(obtenerEscenario()).toBe('normal')
    })

    test('cambia el escenario y lo guarda en sessionStorage', () => {
        cambiarEscenario('error500')
        expect(obtenerEscenario()).toBe('error500')
        expect(sessionStorage.getItem('escenario-mock')).toBe('error500')
    })

    test('ignora un escenario que no existe', () => {
        cambiarEscenario('sinConexion')
        cambiarEscenario('inventado')
        expect(obtenerEscenario()).toBe('sinConexion')
    })

    test('ofrece los cinco escenarios del simulador', () => {
        expect(Object.keys(ESCENARIOS)).toEqual(['normal', 'error500', 'sinConexion', 'lento', 'formatoInvalido'])
    })
})
