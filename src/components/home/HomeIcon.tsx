import type { ReactNode, SVGProps } from "react";

export type HomeIconName =
  | "home"
  | "categories"
  | "search"
  | "arrow"
  | "quran"
  | "hadith"
  | "teachings"
  | "prayer"
  | "duas"
  | "calendar"
  | "location"
  | "more"
  | "knowledge"
  | "authentic"
  | "anywhere"
  | "meaningful";

type HomeIconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  name: HomeIconName;
};

const paths: Record<HomeIconName, ReactNode> = {
  home: (
    <>
      <path d="m3.5 10 8.5-7 8.5 7v10.5H14v-6H10v6H3.5Z" />
    </>
  ),
  categories: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </>
  ),
  arrow: (
    <>
      <path d="M5 12h13" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  quran: (
    <>
      <path d="M4 5.5c3.2-1.4 6-1.1 8 .8 2-1.9 4.8-2.2 8-.8v13c-3.2-1.4-6-1.1-8 .8-2-1.9-4.8-2.2-8-.8Z" />
      <path d="M12 6.3v13" />
    </>
  ),
  hadith: (
    <>
      <path d="M5 6.5h14v13H5Z" />
      <path d="M8 10h8M8 13.5h8M8 17h5" />
      <path d="M7 6.5V4.5h10v2" />
    </>
  ),
  teachings: (
    <>
      <path d="M4 5.5c3.2-1.4 6-1.1 8 .8 2-1.9 4.8-2.2 8-.8v13c-3.2-1.4-6-1.1-8 .8-2-1.9-4.8-2.2-8-.8Z" />
      <path d="M12 6.3v13" />
      <path d="M12 2v2.2M9.5 2h5" />
    </>
  ),
  prayer: (
    <>
      <path d="M4 20v-7.5C4 8.5 7.6 5 12 5s8 3.5 8 7.5V20" />
      <path d="M8 20v-6.5c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5V20" />
      <path d="M12 5V2" />
      <path d="M3 20h18" />
    </>
  ),
  duas: (
    <>
      <path d="M7.5 11.5V5.8a1.3 1.3 0 0 1 2.6 0v4.6-5.6a1.3 1.3 0 0 1 2.6 0v5.2-4.6a1.3 1.3 0 0 1 2.6 0v5.2-3.5a1.3 1.3 0 0 1 2.6 0v7.4c0 3-2.4 5.5-5.5 5.5h-1.3c-1.6 0-3-.8-3.8-2L4.6 13.5c-.8-1.2-.2-2.6 1.1-2.8.7-.1 1.3.2 1.8.8Z" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="16" rx="2" />
      <path d="M7.5 3v4M16.5 3v4M3.5 9.5h17" />
      <path d="M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2" />
    </>
  ),
  location: (
    <>
      <path d="M12 21s7-6.4 7-12a7 7 0 1 0-14 0c0 5.6 7 12 7 12Z" />
      <circle cx="12" cy="9" r="2.5" />
    </>
  ),
  more: (
    <>
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <rect x="14" y="14" width="6" height="6" rx="1" />
    </>
  ),
  knowledge: (
    <>
      <circle cx="8" cy="8" r="3" />
      <circle cx="16" cy="9" r="2.5" />
      <path d="M2.5 20c.4-3.6 2.5-6 5.5-6s5.1 2.4 5.5 6" />
      <path d="M14 20c.3-2.8 1.9-4.8 4.3-4.8 1.1 0 2.1.4 2.9 1.2" />
    </>
  ),
  authentic: (
    <>
      <path d="M12 3 19 6v5.2c0 4.6-2.9 7.9-7 9.8-4.1-1.9-7-5.2-7-9.8V6Z" />
      <path d="m8.7 11.8 2.1 2.1 4.5-4.6" />
    </>
  ),
  anywhere: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M10 6h4M10 18h4" />
      <path d="M4 8H2.8A1.8 1.8 0 0 0 1 9.8v4.4A1.8 1.8 0 0 0 2.8 16H4M20 8h1.2a1.8 1.8 0 0 1 1.8 1.8v4.4a1.8 1.8 0 0 1-1.8 1.8H20" />
    </>
  ),
  meaningful: (
    <>
      <path d="M12 20.2S4 15.5 4 9.8C4 7.1 6 5 8.6 5c1.5 0 2.8.7 3.4 1.8C12.6 5.7 13.9 5 15.4 5 18 5 20 7.1 20 9.8c0 5.7-8 10.4-8 10.4Z" />
    </>
  ),
};

export function HomeIcon({ name, className = "h-400 w-400", ...rest }: HomeIconProps) {
  return (
    <svg
      {...rest}
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  );
}
