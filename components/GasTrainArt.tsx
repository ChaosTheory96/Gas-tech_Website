/* Line-art gas train for the Products menu tile: ball valve, filter, regulator,
   slam-shut valve and flow meter with two gauges, on a skid frame. Drawn with
   currentColor so it follows the tile; the pipe uses the brand red. Decorative. */
export default function GasTrainArt({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 360 156"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {/* skid frame */}
      <g className="gta-frame">
        <path d="M20 124H340M24 148H336M34 124V148M326 124V148" />
        <path d="M50 108V124M110 112V124M175 108V124M235 110V124M304 114V124" />
      </g>
      {/* pipe run */}
      <path className="gta-pipe" d="M12 96H348" />
      <g className="gta-part">
        {/* end flanges */}
        <rect x="6" y="84" width="7" height="24" rx="1.5" />
        <rect x="347" y="84" width="7" height="24" rx="1.5" />
        {/* ball valve */}
        <path d="M34 84L66 108V84L34 108Z" />
        <path d="M50 96V70M40 70H60" />
        {/* filter */}
        <rect x="88" y="80" width="44" height="32" rx="4" />
        <path d="M96 88H124M96 96H124M96 104H124M110 112V122M104 122H116" />
        {/* gauge 1 */}
        <path d="M140 96V57" />
        <circle cx="140" cy="44" r="13" />
        <path d="M140 44L147 38M140 33V35" />
        {/* regulator */}
        <rect x="150" y="84" width="50" height="24" rx="3" />
        <path d="M158 84a17 17 0 0 1 34 0M171 67V60H179V67" />
        {/* slam-shut valve */}
        <rect x="218" y="82" width="34" height="28" rx="3" />
        <rect x="224" y="62" width="22" height="20" rx="3" />
        <path d="M235 62V54M229 54H241" />
        {/* gauge 2 */}
        <path d="M267 96V57" />
        <circle cx="267" cy="44" r="13" />
        <path d="M267 44L274 38M267 33V35" />
        {/* flow meter */}
        <rect x="282" y="78" width="44" height="36" rx="5" />
        <circle cx="304" cy="96" r="11" />
        <path d="M304 96L310 90" />
      </g>
    </svg>
  );
}
