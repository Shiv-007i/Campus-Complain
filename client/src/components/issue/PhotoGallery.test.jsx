import { fireEvent, render, screen } from '@testing-library/react'
import { beforeAll } from 'vitest'
import PhotoGallery from '@/components/issue/PhotoGallery.jsx'

const PHOTOS = [
  { id: 'p1', url: 'demo:ELEC', kind: 'REPORT' },
  { id: 'p2', url: 'demo:ELEC', kind: 'RESOLUTION' },
]

beforeAll(() => {
  // jsdom does not implement HTMLDialogElement modal methods.
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute('open', '')
    }
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute('open')
    }
  }
})

describe('PhotoGallery', () => {
  it('shows a calm message when there are no photos', () => {
    render(<PhotoGallery photos={[]} categoryId="ELEC" />)
    expect(screen.getByText('No photos attached.')).toBeTruthy()
  })

  it('opens the clicked photo in a dialog and navigates between photos', () => {
    render(<PhotoGallery photos={PHOTOS} categoryId="ELEC" />)
    fireEvent.click(screen.getByRole('button', { name: /Enlarge report photo 1 of 2/i }))
    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(screen.getByText('Report photo 1 of 2')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Resolution photo 2 of 2')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Previous' }))
    expect(screen.getByText('Report photo 1 of 2')).toBeTruthy()
  })
})
