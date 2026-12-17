import type { SVGProps } from "react";

const bas: SVGProps<SVGSVGElement> = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.25,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
};

export function IkonBock(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...bas} {...props}>
      <path d="M4.5 12.5l5 5L19.5 7" />
    </svg>
  );
}

export function IkonLas(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...bas} {...props}>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8.5 10.5V7.5a3.5 3.5 0 017 0v3" />
    </svg>
  );
}

export function IkonNal(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...bas} {...props}>
      <path d="M12 21s6.5-5.6 6.5-10.5a6.5 6.5 0 10-13 0C5.5 15.4 12 21 12 21z" />
      <circle cx="12" cy="10.5" r="2.25" />
    </svg>
  );
}

export function IkonStopp(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...bas} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M6.2 6.2l11.6 11.6" />
    </svg>
  );
}

export function IkonPil(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...bas} {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
