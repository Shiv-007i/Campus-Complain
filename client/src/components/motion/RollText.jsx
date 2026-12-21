/**
 * Letter-roll text (D-017): on hover or focus of the nearest `.roll-trigger`,
 * every letter slides up while a copy rolls in from below, one after another.
 * Screen readers hear the word once: the letters are aria-hidden.
 */
export default function RollText({ children }) {
  const text = String(children)
  return (
    <span className="roll">
      <span className="sr-only">{text}</span>
      <span className="roll" aria-hidden="true">
        {[...text].map((char, i) => (
          <span key={i} className="roll-char" style={{ '--i': i }}>
            <span>{char}</span>
            <span>{char}</span>
          </span>
        ))}
      </span>
    </span>
  )
}
