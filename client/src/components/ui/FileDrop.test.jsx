import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import FileDrop from '@/components/ui/FileDrop.jsx'

const photo = (name) => new File(['x'], name, { type: 'image/jpeg', lastModified: 1 })
const props = (overrides) => ({
  label: 'Photos',
  hint: 'JPG, PNG or WebP.',
  maxFiles: 3,
  files: [],
  onAdd: vi.fn(),
  onRemove: vi.fn(),
  ...overrides,
})

describe('FileDrop (README §7.1, §7.2)', () => {
  // jsdom has no object URLs; the thumbnails only need a string.
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:x')
    URL.revokeObjectURL = vi.fn()
  })

  it('passes chosen files to onAdd', () => {
    const onAdd = vi.fn()
    render(<FileDrop {...props({ onAdd })} />)
    const input = screen.getByLabelText('Photos')
    fireEvent.change(input, { target: { files: [photo('fan.jpg')] } })
    expect(onAdd).toHaveBeenCalledWith([expect.objectContaining({ name: 'fan.jpg' })])
  })

  it('passes dropped files to onAdd', () => {
    const onAdd = vi.fn()
    render(<FileDrop {...props({ onAdd })} />)
    fireEvent.drop(screen.getByText(/drag them here/).closest('label'), {
      dataTransfer: { files: [photo('tap.jpg')] },
    })
    expect(onAdd).toHaveBeenCalledWith([expect.objectContaining({ name: 'tap.jpg' })])
  })

  it('shows a thumbnail with a remove button for each file', () => {
    const onRemove = vi.fn()
    render(<FileDrop {...props({ files: [photo('a.jpg'), photo('b.jpg')], onRemove })} />)
    expect(screen.getByRole('img', { name: 'Photo 2: b.jpg' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Remove photo 2, b.jpg' }))
    expect(onRemove).toHaveBeenCalledWith(1)
  })

  it('moves focus to the file input after a photo is removed', () => {
    function Harness() {
      const [files, setFiles] = useState([photo('a.jpg'), photo('b.jpg')])
      return (
        <FileDrop
          {...props({ files, onRemove: (i) => setFiles(files.filter((_, n) => n !== i)) })}
        />
      )
    }
    render(<Harness />)
    const removeButton = screen.getByRole('button', { name: 'Remove photo 1, a.jpg' })
    removeButton.focus()
    fireEvent.click(removeButton)
    expect(document.activeElement).toBe(screen.getByLabelText('Photos'))
  })

  it('stops accepting files at the limit and says why', () => {
    render(<FileDrop {...props({ files: [photo('a.jpg'), photo('b.jpg'), photo('c.jpg')] })} />)
    expect(screen.getByLabelText('Photos').disabled).toBe(true)
    expect(screen.getByText(/3 of 3 added\. Remove one/)).toBeTruthy()
  })

  it('links the error to the input and announces it', () => {
    render(<FileDrop {...props({ error: 'Add at least 1 photo' })} />)
    const input = screen.getByLabelText('Photos')
    const error = screen.getByRole('alert')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.getAttribute('aria-describedby')).toContain(error.id)
  })
})
