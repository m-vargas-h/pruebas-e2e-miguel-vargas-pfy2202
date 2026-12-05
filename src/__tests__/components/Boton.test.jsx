import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import Boton from '../../components/Boton'

describe('Boton', () => {
    test('sin "to" es un botón que ejecuta onClick', async () => {
        const alHacerClic = jest.fn()
        render(<Boton onClick={alHacerClic}>Reintentar</Boton>)

        const boton = screen.getByRole('button', { name: 'Reintentar' })
        expect(boton).toHaveAttribute('type', 'button')
        expect(boton).toHaveClass('btn', 'btn-primario')

        await userEvent.click(boton)
        expect(alHacerClic).toHaveBeenCalledTimes(1)
    })

    test('con "to" se renderiza como enlace', () => {
        render(
            <MemoryRouter>
                <Boton to="/destinos" variante="secundario" className="w-full">Ver destinos</Boton>
            </MemoryRouter>,
        )

        const enlace = screen.getByRole('link', { name: 'Ver destinos' })
        expect(enlace).toHaveAttribute('href', '/destinos')
        expect(enlace).toHaveClass('btn', 'btn-secundario', 'w-full')
    })
})
