/**
 * Line-art SVG icon set for the landing page.
 * Monochrome `currentColor`, ~1.6px strokes, minimal and purposeful.
 */

function base(props) {
  return {
    width: props.size || 24,
    height: props.size || 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: props.sw || 1.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
}

export function IconMail(props) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M3.5 6.5 12 13l8.5-6.5" />
    </svg>
  );
}

export function IconBolt(props) {
  return (
    <svg {...base(props)}>
      <path d="M13 2 4.5 13.5H11L9.5 22 19 9.5h-6.5L13 2Z" />
    </svg>
  );
}

export function IconChart(props) {
  return (
    <svg {...base(props)}>
      <path d="M3.5 20.5h17" />
      <rect x="5" y="10" width="3.4" height="6" rx="0.8" />
      <rect x="10.3" y="6" width="3.4" height="10" rx="0.8" />
      <rect x="15.6" y="13" width="3.4" height="3" rx="0.8" />
      <path d="M16.6 5.2 20 4.6l1.1 3" opacity=".55" />
    </svg>
  );
}

export function IconHouse(props) {
  return (
    <svg {...base(props)}>
      <path d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8.5Z" />
      <path d="M9.5 21v-6h5v6" />
    </svg>
  );
}

export function IconKey(props) {
  return (
    <svg {...base(props)}>
      <circle cx="7.5" cy="16.5" r="3.3" />
      <path d="M10.2 13.8 20 4" />
      <path d="M16 8l2.5 2.5M18.5 5.5 21 8" />
    </svg>
  );
}

export function IconCalendar(props) {
  return (
    <svg {...base(props)}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 9.5h17M8 3v3.5M16 3v3.5" />
      <circle cx="12" cy="15" r="1.6" opacity=".8" />
    </svg>
  );
}

export function IconSparkle(props) {
  return (
    <svg {...base(props)}>
      <path d="M12 3.5c.6 4.3 3.2 6.9 7.5 7.5-4.3.6-6.9 3.2-7.5 7.5-.6-4.3-3.2-6.9-7.5-7.5 4.3-.6 6.9-3.2 7.5-7.5Z" />
    </svg>
  );
}

export function IconCheck(props) {
  return (
    <svg {...base(props)}>
      <path d="m4.5 12.5 4.8 4.8L19.5 7" />
    </svg>
  );
}

export function IconArrow(props) {
  return (
    <svg {...base(props)}>
      <path d="M5 19 19 5M9 5h10v10" />
    </svg>
  );
}

export function IconShield(props) {
  return (
    <svg {...base(props)}>
      <path d="M12 3 20 6v5.5c0 5-3.2 8.5-8 10-4.8-1.5-8-5-8-10V6l8-3Z" />
      <path d="M9 12l2.2 2.2L15.5 9.8" />
    </svg>
  );
}