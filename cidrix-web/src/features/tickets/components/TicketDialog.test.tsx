import { StrictMode, useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TicketDialog } from './TicketDialog'

function Example({ removeTrigger = false }: { removeTrigger?: boolean }) {
  const [open, setOpen] = useState(false)
  return <main>
    {!open || !removeTrigger ? <button onClick={() => setOpen(true)}>Abrir</button> : null}
    {open ? <TicketDialog labelledBy="title" onClose={() => setOpen(false)}>
      <h2 id="title">Editar</h2>
      <input aria-label="Título" />
      <button>Guardar</button>
    </TicketDialog> : null}
  </main>
}

describe('TicketDialog', () => {
  it('mantiene foco seguro si no hay controles habilitados y respeta busy', () => {
    const onClose = vi.fn()
    render(<TicketDialog busy labelledBy="busy-title" onClose={onClose}>
      <h2 id="busy-title">Guardando</h2>
      <input aria-label="Título" disabled />
    </TicketDialog>)
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveFocus()
    fireEvent.keyDown(dialog, { key: 'Tab' })
    expect(dialog).toHaveFocus()
    fireEvent.keyDown(dialog, { key: 'Tab', shiftKey: true })
    expect(dialog).toHaveFocus()
    fireEvent.keyDown(dialog, { key: 'Escape' })
    expect(onClose).not.toHaveBeenCalled()
  })

  it('restaura el fondo y el foco también bajo StrictMode', () => {
    render(<StrictMode><Example /></StrictMode>)
    const trigger = screen.getByRole('button', { name: 'Abrir' })
    trigger.focus()
    fireEvent.click(trigger)
    expect(screen.getByRole('button', { name: 'Cerrar' })).toHaveFocus()
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(trigger).not.toHaveAttribute('inert')
    expect(trigger).toHaveFocus()
  })

  it('enfoca dentro, atrapa ambos sentidos y devuelve foco al cerrar', () => {
    render(<Example />)
    const trigger = screen.getByRole('button', { name: 'Abrir' })
    trigger.focus()
    fireEvent.click(trigger)
    const close = screen.getByRole('button', { name: 'Cerrar' })
    const save = screen.getByRole('button', { name: 'Guardar' })
    expect(close).toHaveFocus()
    fireEvent.keyDown(close, { key: 'Tab', shiftKey: true })
    expect(save).toHaveFocus()
    fireEvent.keyDown(save, { key: 'Tab' })
    expect(close).toHaveFocus()
    fireEvent.keyDown(close, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('aísla el fondo y restaura inert/scroll sin borrar valores anteriores', () => {
    const background = document.createElement('aside')
    background.setAttribute('inert', '')
    document.body.append(background)
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'auto'
    const view = render(<Example />)
    fireEvent.click(screen.getByRole('button', { name: 'Abrir' }))
    expect(screen.getByText('Abrir')).toHaveAttribute('inert')
    expect(document.body.style.overflow).toBe('hidden')
    view.unmount()
    expect(background).toHaveAttribute('inert')
    expect(view.container).not.toHaveAttribute('inert')
    expect(document.body.style.overflow).toBe('auto')
    document.body.style.overflow = oldOverflow
    background.remove()
  })

  it('usa main como destino seguro si desaparece el disparador', () => {
    render(<Example removeTrigger />)
    screen.getByRole('button', { name: 'Abrir' }).focus()
    fireEvent.click(screen.getByRole('button', { name: 'Abrir' }))
    fireEvent.keyDown(screen.getByRole('button', { name: 'Cerrar' }), { key: 'Escape' })
    expect(screen.getByRole('main')).toHaveFocus()
  })
})
