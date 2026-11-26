import type { SVGProps } from "react";

export type NoorArchitectureVariant = "hero" | "portal" | "section" | "eyebrow" | "card";

type NoorArchitectureProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  variant?: NoorArchitectureVariant;
};

const viewBoxes: Record<NoorArchitectureVariant, string> = {
  hero: "0 0 1200 720",
  portal: "0 0 600 640",
  section: "0 0 1200 180",
  eyebrow: "0 0 24 24",
  card: "0 0 160 160",
};

export function NoorArchitecture({ variant = "section", className = "", ...rest }: NoorArchitectureProps) {
  return (
    <svg
      {...rest}
      viewBox={viewBoxes[variant]}
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {variant === "hero" ? (
        <>
          <g strokeWidth="1">
            <path d="M560 720V248C560 138 660 48 800 8C940 48 1040 138 1040 248V720" />
            <path d="M620 720V268C620 178 700 102 800 64C900 102 980 178 980 268V720" />
            <path d="M680 720V292C680 216 740 152 800 118C860 152 920 216 920 292V720" />
            <path d="M740 720V320C740 264 780 220 800 200C820 220 860 264 860 320V720" />
            <path d="M800 8V720" />
            <path d="M560 720H1040" />
            <path d="M520 720H1080" />
          </g>
          <g strokeWidth="1.5">
            <path d="M600 540L800 340L1000 540" />
            <path d="M620 600L800 420L980 600" />
            <path d="M660 660L800 520L940 660" />
            <path d="M600 540H1000" />
            <path d="M620 600H980" />
            <path d="M660 660H940" />
          </g>
          <g strokeWidth="2">
            <path d="M560 300H620" />
            <path d="M980 300H1040" />
            <path d="M620 420H680" />
            <path d="M920 420H980" />
          </g>
        </>
      ) : null}

      {variant === "portal" ? (
        <>
          <g strokeWidth="1.25">
            <path d="M100 640V180C100 106 176 44 300 8C424 44 500 106 500 180V640" />
            <path d="M150 640V210C150 150 208 100 300 62C392 100 450 150 450 210V640" />
            <path d="M200 640V242C200 196 240 158 300 128C360 158 400 196 400 242V640" />
            <path d="M250 640V278C250 246 272 220 300 204C328 220 350 246 350 278V640" />
            <path d="M300 8V640" />
          </g>
          <g strokeWidth="1.5">
            <path d="M150 560L300 410L450 560" />
            <path d="M180 600L300 480L420 600" />
            <path d="M70 640H530" />
            <path d="M120 600H480" />
          </g>
        </>
      ) : null}

      {variant === "section" ? (
        <g strokeWidth="1">
          <path d="M0 180V120C160 20 1040 20 1200 120V180" />
          <path d="M0 180V145C180 60 1020 60 1200 145V180" />
          <path d="M120 180V150C240 90 960 90 1080 150V180" />
          <path d="M0 180H1200" />
        </g>
      ) : null}

      {variant === "eyebrow" ? (
        <g strokeWidth="1.5">
          <path d="M3 21V10C3 5.5 6.5 2 12 1C17.5 2 21 5.5 21 10V21" />
          <path d="M7 21V12C7 8.5 9 5.5 12 4C15 5.5 17 8.5 17 12V21" />
          <path d="M1 21H23" />
        </g>
      ) : null}

      {variant === "card" ? (
        <g strokeWidth="1.25">
          <path d="M160 160V84C160 38 124 12 80 0C36 12 0 38 0 84V160" />
          <path d="M130 160V92C130 60 108 34 80 22C52 34 30 60 30 92V160" />
          <path d="M0 160H160" />
        </g>
      ) : null}
    </svg>
  );
}
