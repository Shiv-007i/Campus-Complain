/**
 * Shared look for text inputs, textareas and selects (README §14.4):
 * round corners, a 3:1 border (rule-strong), a danger border when invalid.
 */
export const CONTROL_CLASSES =
  'w-full rounded-sm border border-rule-strong bg-surface px-3.5 text-ink placeholder:text-ink-3 ' +
  'transition-[border-color,box-shadow] duration-200 hover:border-ink-2 ' +
  'focus-visible:border-accent focus-visible:shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-accent)_14%,transparent)] ' +
  'aria-invalid:border-danger disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-ink-3'
