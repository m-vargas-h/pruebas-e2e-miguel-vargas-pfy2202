import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SimuladorBackend from '../../components/SimuladorBackend'
import { ESCENARIOS, obtenerEscenario } from '../../mocks/escenario'

describe('SimuladorBackend', () => {
    test('lista todos los escenarios y parte en "Normal"', () => {
        render(<SimuladorBackend />)

        const selector = screen.getByRole('combobox', { name: /simular respuesta del servidor/i })
        expect(selector).toHaveValue('normal')
        expect(screen.getAllByRole('option')).toHaveLength(Object.keys(ESCENARIOS).length)
    })

    test('al elegir un escenario lo aplica al mock y lo guarda en sessionStorage', async () => {
        render(<SimuladorBackend />)

        await userEvent.selectOptions(screen.getByRole('combobox'), 'error500')

        expect(screen.getByRole('combobox')).toHaveValue('error500')
        expect(obtenerEscenario()).toBe('error500')
        expect(sessionStorage.getItem('escenario-mock')).toBe('error500')
    })
})
