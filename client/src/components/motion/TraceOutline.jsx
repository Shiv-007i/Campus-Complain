/**
 * The outline that is drawn around a control on hover or focus (D-017).
 * Put it inside an element with `trace-trigger`; `pathLength` lets CSS draw
 * the whole perimeter with one dash, whatever the button's size.
 */
export default function TraceOutline() {
  return (
    <svg className="trace" aria-hidden="true" focusable="false">
      <rect x="0" y="0" width="100%" height="100%" rx="4" pathLength="1" />
    </svg>
  )
}
