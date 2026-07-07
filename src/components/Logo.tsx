// The Apiary mark: an amber hexagon with a hollow "A" and (optionally) the
// molecular network. Adapted from the brand asset. Inline SVG so it inherits
// crispness at any size and needs no external file.
export function Logo({ size = 26, network = false }: { size?: number; network?: boolean }) {
  const id = network ? "net" : "plain";
  return (
    <svg width={size} height={size} viewBox="-90 -100 180 200" aria-label="Apiary"
      style={{ display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`hex-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1A1D23" />
          <stop offset="100%" stopColor="#0D0F13" />
        </linearGradient>
        <clipPath id={`clip-${id}`}>
          <polygon points="0,-90 78,-45 78,45 0,90 -78,45 -78,-45" />
        </clipPath>
      </defs>
      <polygon points="0,-90 78,-45 78,45 0,90 -78,45 -78,-45"
        fill={`url(#hex-${id})`} stroke="#F5A623" strokeWidth="3" />
      {network && (
        <g clipPath={`url(#clip-${id})`} opacity="0.85">
          <g stroke="#F5A623" strokeWidth="1.5">
            <line x1="38" y1="-60" x2="-16" y2="-70" />
            <line x1="-16" y1="-70" x2="-54" y2="-32" />
            <line x1="-54" y1="-32" x2="-68" y2="16" />
            <line x1="-68" y1="16" x2="-44" y2="54" />
            <line x1="50" y1="52" x2="68" y2="8" />
            <line x1="58" y1="-34" x2="38" y2="-60" />
            <line x1="-54" y1="-32" x2="-28" y2="22" />
            <line x1="50" y1="52" x2="24" y2="-8" />
          </g>
          <g fill="#F5A623">
            <circle cx="38" cy="-60" r="5" /><circle cx="-54" cy="-32" r="6" />
            <circle cx="-68" cy="16" r="4" /><circle cx="50" cy="52" r="6.5" />
            <circle cx="-28" cy="22" r="5" /><circle cx="24" cy="-8" r="4" />
          </g>
        </g>
      )}
      <path d="M0,-54 L40,54 L24,54 L12,26 L-12,26 L-24,54 L-40,54 Z"
        fill="#0D0F13" stroke="#F5A623" strokeWidth="6" strokeLinejoin="round" />
    </svg>
  );
}
