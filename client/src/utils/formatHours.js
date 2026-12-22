/** Average repair times: "46 h", or "3.2 d" from two days up; a dash when there is none. */
export function formatHours(hours) {
  if (hours === null) return '—'
  return hours < 48 ? `${Math.round(hours)} h` : `${(hours / 24).toFixed(1)} d`
}
