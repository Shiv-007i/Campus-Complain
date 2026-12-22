import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import Input from '@/components/ui/Input.jsx'

/** A password box with a show/hide button. Use inside FormField. */
export default function PasswordInput(props) {
  const [shown, setShown] = useState(false)
  const Icon = shown ? EyeOff : Eye
  return (
    <div className="relative">
      <Input
        {...props}
        type={shown ? 'text' : 'password'}
        autoComplete="current-password"
        className="pr-12"
      />
      <button
        type="button"
        onClick={() => setShown((now) => !now)}
        aria-label={shown ? 'Hide password' : 'Show password'}
        aria-pressed={shown}
        className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-sm text-ink-2 hover:text-ink"
      >
        <Icon aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}
