import Link from "next/link";
import { HomeIcon } from "@/components/home/HomeIcon";

export function HomeFeatureCard({
  title,
  description,
  href,
  image,
  tone,
}: {
  title: string;
  description: string;
  href: string;
  image: string;
  tone: "dark" | "light";
}) {
  return (
    <Link
      href={href}
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border p-300 shadow-floating transition-transform duration-500 ease-brand motion-safe:hover:-translate-y-1 ${
        tone === "dark"
          ? "border-brand-gold/25 bg-brand-forest text-brand-surface"
          : "border-brand-line bg-brand-ivory text-brand-forest"
      }`}
    >
      {tone === "dark" ? (
        <img
          src="/images/home/hero-pattern.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-10"
        />
      ) : null}
      <div className="relative flex flex-1 flex-col">
        <div className="flex h-[190px] items-center justify-center">
          <img
            src={image}
            alt=""
            aria-hidden="true"
            width={400}
            height={280}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain drop-shadow-2xl"
          />
        </div>
        <div className="mt-200">
          <h3 className="text-heading-5">{title}</h3>
          <p className={`mt-100 text-body-6 ${tone === "dark" ? "text-brand-surface/75" : "text-brand-muted"}`}>
            {description}
          </p>
        </div>
        <span
          aria-hidden="true"
          className="mt-300 inline-flex h-500 w-500 items-center justify-center self-end rounded-full bg-brand-gold text-brand-forest shadow-card transition-transform duration-500 ease-brand motion-safe:group-hover:translate-x-1"
        >
          <HomeIcon name="arrow" className="h-200 w-200" />
        </span>
      </div>
    </Link>
  );
}
