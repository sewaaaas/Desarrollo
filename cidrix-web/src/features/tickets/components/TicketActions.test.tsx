import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TicketActions } from './TicketActions'
import type { Ticket } from '@/features/tickets/model/ticket.types'

function pending() {
  let resolve!: () => void
  let reject!: (error: Error) => void
  const promise = new Promise<void>((yes, no) => { resolve = yes; reject = no })
  return { promise, resolve, reject }
}

function setup() {
  const operation = pending()
  const onUpdate = vi.fn(() => operation.promise)
  const onAssign = vi.fn(() => operation.promise)
  const onStatus = vi.fn(() => operation.promise)
  render(<TicketActions
    canAssign canEdit categories={[]}
    onAssign={onAssign} onStatus={onStatus} onUpdate={onUpdate}
    technicians={[{ id: 'tech', fullName: 'Técnico', role: 'TECHNICIAN', status: 'ACTIVE' }]}
    ticket={{ title: 'Título original', description: 'Descripción suficiente', priority: 'HIGH', status: 'OPEN' } as Ticket}
    transitions={['IN_PROGRESS', 'CANCELLED']}
  />)
  return { ...operation, onUpdate, onAssign, onStatus }
}

describe('TicketActions', () => {
  it.each(['Editar ticket', 'Cambiar asignación'])('no pierde %s durante envío, evita duplicados y permite reintentar', async (action) => {
    const operation = setup()
    const trigger = screen.getByRole('button', { name: action })
    trigger.focus()
    fireEvent.click(trigger)
    const form = screen.getByRole('dialog').querySelector('form')!
    if (action === 'Editar ticket') fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Mi borrador' } })
    fireEvent.submit(form)
    fireEvent.submit(form)
    expect(operation.onUpdate.mock.calls.length + operation.onAssign.mock.calls.length).toBe(1)
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cerrar' })).toBeDisabled()
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(screen.getByRole('dialog')).toBeVisible()
    await act(async () => operation.reject(new Error('No pudimos conectar con el servidor.')))
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos conectar')
    if (action === 'Editar ticket') expect(screen.getByLabelText('Título')).toHaveValue('Mi borrador')
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(trigger).toHaveFocus()
  })

  it('serializa acciones de estado y no abre otro diálogo hasta resolver', async () => {
    const operation = setup()
    fireEvent.click(screen.getByRole('button', { name: 'En progreso' }))
    expect(screen.getByRole('button', { name: 'Cancelado' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Editar ticket' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Cancelado' }))
    expect(operation.onStatus).toHaveBeenCalledOnce()
    await act(async () => operation.resolve())
    await waitFor(() => expect(screen.getByRole('button', { name: 'Editar ticket' })).toBeEnabled())
  })
})
