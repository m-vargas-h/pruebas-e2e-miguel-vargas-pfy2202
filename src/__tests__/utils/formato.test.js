import { diasEntre, formatearFecha, formatearPrecio, pluralizar } from '../../utils/formato'

describe('formato', () => {
    test('formatearPrecio usa separador de miles chileno', () => {
        expect(formatearPrecio(389900)).toBe('$ 389.900')
        expect(formatearPrecio(0)).toBe('$ 0')
    })

    test('formatearFecha no cambia el día por la zona horaria', () => {
        const texto = formatearFecha('2026-12-01')
        expect(texto).toMatch(/1/)
        expect(texto).toMatch(/dic/i)
        expect(texto).toMatch(/2026/)
    })

    test('pluralizar elige singular o plural según la cantidad', () => {
        expect(pluralizar(1, 'vuelo', 'vuelos')).toBe('1 vuelo')
        expect(pluralizar(0, 'vuelo', 'vuelos')).toBe('0 vuelos')
        expect(pluralizar(3, 'hotel', 'hoteles')).toBe('3 hoteles')
    })

    test('diasEntre calcula las noches entre dos fechas', () => {
        expect(diasEntre('2026-12-12', '2026-12-19')).toBe(7)
        expect(diasEntre('2026-12-31', '2027-01-01')).toBe(1)
        expect(diasEntre('2026-12-05', '2026-12-05')).toBe(0)
    })
})
