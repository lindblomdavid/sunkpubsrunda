import type { SVGProps } from "react";

function Svg(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    />
  );
}

export const CheckIcon = () => (
  <Svg>
    <path d="M4.5 12.5 10 18 19.5 6.5" />
  </Svg>
);

export const WaitIcon = () => (
  <Svg>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </Svg>
);

export const PinIcon = () => (
  <Svg>
    <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.400-6.500 11-6.500 11Z" />
    <circle cx="12" cy="10" r="2.25" />
  </Svg>
);

export const DownIcon = () => (
  <Svg>
    <path d="M12 4.500v15M6 13.500l6 6 6-6" />
  </Svg>
);

export const ArrowIcon = () => (
  <Svg>
    <path d="M4.500 12h15M13.500 6l6 6-6 6" />
  </Svg>
);

export const StopIcon = () => (
  <Svg>
    <circle cx="12" cy="12" r="8.5" />
    <path d="m6 6 12 12" />
  </Svg>
);
