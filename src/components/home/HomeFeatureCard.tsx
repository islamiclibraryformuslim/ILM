import Link from "next/link";
import { HomeIcon } from "@/components/home/HomeIcon";

export function HomeFeatureCard({
  title,
  description,
  href,
  image,
  selected = false,
}: {
  title: string;
  description: string;
  href: string;
  image: string;
  selected?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group relative flex min-h-[178px] flex-col rounded-xl border px-6 pb-4 pt-3 transition-all duration-500 ease-brand motion-safe:hover:-translate-y-1 hover:shadow-card ${
        selected
          ? "border-[#8fb6a1] bg-[#eef5ee]"
          : "border-[#e6d7bb] bg-[#fcf8f1] hover:border-[#c9ad75]"
      }`}
    >
      <img
        src={image}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="h-10 w-[50px] object-contain object-left"
      />
      <h3 className="mt-[6px] text-[18px] font-semibold leading-[1.2] tracking-[-0.015em] text-[#102d26]">
        {title}
      </h3>
      <p className="mt-1 max-w-[180px] text-[13px] font-normal leading-[1.35] text-[#4f5e56]">
        {description}
      </p>
      <span
        aria-hidden="true"
        className="mt-auto flex h-6 w-6 items-center justify-center rounded-full border border-[#d8bd84] bg-[#fdfaf2] text-[#9a762f] transition-colors duration-300 ease-brand group-hover:border-[#b78f43] group-hover:bg-[#f6e8c8]"
      >
        <HomeIcon name="arrow" className="h-[13px] w-[13px]" />
      </span>
    </Link>
  );
}
