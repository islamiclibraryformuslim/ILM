import {
  MODULE_ICON_PATHS,
  MODULE_ICON_STROKE_WIDTH,
  MODULE_ICON_VIEWBOX,
} from "@/lib/product/module-icons";
import type { ModuleSlug } from "@/modules/navigation/catalog";

export function ModuleIcon({
  slug,
  className = "h-300 w-300",
}: {
  slug: ModuleSlug;
  className?: string;
}) {
  return (
    <svg
      viewBox={MODULE_ICON_VIEWBOX}
      data-module-icon={slug}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={MODULE_ICON_STROKE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {MODULE_ICON_PATHS[slug].map((path) => <path key={path} d={path} />)}
    </svg>
  );
}
