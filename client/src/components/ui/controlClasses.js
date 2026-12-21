/**
 * Shared look for text inputs, textareas and selects (README §14.4):
 * 2 px radius, a 3:1 border (rule-strong), a danger border when invalid.
 */
export const CONTROL_CLASSES =
  'w-full rounded-sm border border-rule-strong bg-surface px-3 text-ink placeholder:text-ink-3 ' +
  'aria-invalid:border-danger disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-ink-3'
