const base = {
  width: 20,
  height: 20,
  viewBox: "0 0 20 20",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export const CheckIcon = () => (
  <svg {...base}>
    <path d="m4 10.5 4 4 8-9" />
  </svg>
);

export const CrossIcon = () => (
  <svg {...base}>
    <path d="m5 5 10 10M15 5 5 15" />
  </svg>
);
