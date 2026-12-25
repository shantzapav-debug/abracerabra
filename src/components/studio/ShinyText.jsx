/**
 * Vishishta Studios / React Bits ShinyText
 * Subtle GPU metallic light sweep for precision badges and headers.
 */
export default function ShinyText({ text, className = '', speed = 4.2, inverse = false }) {
  return (
    <span
      className={`rb-shiny-text ${inverse ? 'rb-shiny-text--inverse' : ''} ${className}`.trim()}
      style={{ animationDuration: `${speed}s` }}
    >
      {text}
    </span>
  );
}
