import { useIsReturning } from '@/hooks/useIsReturning.js'

/**
 * A title whose words, or letters, rise from behind an invisible edge one after another
 * (D-033). Words stay normal text; single letters are hidden from screen readers, which
 * hear the whole word instead. After Back and Forward it is simply there (D-030).
 */
export default function RiseText({ children, by = 'word' }) {
  const returning = useIsReturning()
  const text = String(children)
  if (returning) return text
  if (by === 'letter') {
    return (
      <>
        <span className="sr-only">{text}</span>
        <span aria-hidden="true">
          {[...text].map((letter, i) => (
            <span key={i} className="rise">
              <span style={{ '--i': i }}>{letter}</span>
            </span>
          ))}
        </span>
      </>
    )
  }
  return text.split(' ').map((word, i) => (
    <span key={i}>
      {i > 0 && ' '}
      <span className="rise">
        <span style={{ '--i': i }}>{word}</span>
      </span>
    </span>
  ))
}
