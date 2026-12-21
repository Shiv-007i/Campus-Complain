import { fireEvent, render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import LocationPicker from '@/components/issue/LocationPicker.jsx'

const LOCATIONS = [
  {
    id: 'blk_c',
    code: 'C',
    name: 'Lab Complex C',
    floors: [
      {
        id: 'fl_c_2',
        label: '2',
        rooms: [{ id: 'rm_c_204', code: 'C-204', name: 'Data Science Lab' }],
      },
    ],
  },
  {
    id: 'blk_caf',
    code: 'CAF',
    name: 'Cafeteria',
    floors: [
      {
        id: 'fl_caf_g',
        label: 'G',
        rooms: [{ id: 'rm_caf_seat', code: 'CAF-SEAT', name: 'Seating' }],
      },
    ],
  },
]

describe('LocationPicker', () => {
  it('disables floor and room until their parent is selected', () => {
    render(
      <LocationPicker
        locations={LOCATIONS}
        value={{ blockId: '', floorId: '', roomId: '' }}
        onChange={vi.fn()}
      />,
    )
    expect(screen.getByLabelText(/Block/).disabled).toBe(false)
    expect(screen.getByLabelText(/Floor/).disabled).toBe(true)
    expect(screen.getByLabelText(/Room or area/).disabled).toBe(true)
  })

  it('resets floor and room when block changes', () => {
    const onChange = vi.fn()
    render(
      <LocationPicker
        locations={LOCATIONS}
        value={{ blockId: 'blk_c', floorId: 'fl_c_2', roomId: 'rm_c_204' }}
        onChange={onChange}
      />,
    )
    fireEvent.change(screen.getByLabelText(/Block/), { target: { value: 'blk_caf' } })
    expect(onChange).toHaveBeenCalledWith({ blockId: 'blk_caf', floorId: '', roomId: '' })
  })

  it('formats room options with formatLocationLabel and surfaces errors', () => {
    render(
      <LocationPicker
        locations={LOCATIONS}
        value={{ blockId: 'blk_c', floorId: 'fl_c_2', roomId: '' }}
        onChange={vi.fn()}
        errors={{ roomId: 'Pick a room' }}
      />,
    )
    expect(screen.getByRole('option', { name: 'C-204 · Data Science Lab' })).toBeTruthy()
    expect(screen.getByRole('alert').textContent).toContain('Pick a room')
  })
})
