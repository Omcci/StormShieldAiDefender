/** Decorative colored dot; always place a text label next to it. */
export function StatusDot({
  color,
  size = 8,
}: {
  color: string;
  size?: number;
}) {
  return (
    <span
      className="inline-block shrink-0 rounded-full"
      style={{ background: color, width: size, height: size }}
      aria-hidden="true"
    />
  );
}
