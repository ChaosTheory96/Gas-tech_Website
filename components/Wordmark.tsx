/* The Gastech wordmark: "Gas" bold, "tech" thin at the same size, and
   "Combustions" small underneath. Used beside the emblem in the navbar and
   footer, and for the Gastech brand mark everywhere else. Colour comes from the
   parent, so it works on light, dark and red backgrounds. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`wordmark ${className}`.trim()}>
      <span className="wm-name">Gas<span className="wm-t">tech</span></span>
      <span className="wm-sub">Combustions</span>
    </span>
  );
}
