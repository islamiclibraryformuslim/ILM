import Link from "next/link";
import { HomeFeatureCard } from "@/components/home/HomeFeatureCard";
import { HomeIcon } from "@/components/home/HomeIcon";

const features = [
  {
    title: "Quran",
    description: "Read, study and reflect on the Book of Allah.",
    href: "/quran",
    image: "/images/home/feature-quran.svg",
    selected: true,
  },
  {
    title: "Hadith",
    description: "Explore authentic sayings of the Prophet.",
    href: "/hadith",
    image: "/images/home/feature-hadith.svg",
    selected: false,
  },
  {
    title: "Teachings",
    description: "Learn the core principles and guidance of Islam.",
    href: "/teachings",
    image: "/images/home/feature-prayer.svg",
    selected: false,
  },
  {
    title: "Daily Life",
    description: "Practical Islamic guidance for everyday living.",
    href: "/daily-life",
    image: "/images/home/feature-daily-life.svg",
    selected: false,
  },
  {
    title: "Duas",
    description: "Supplications for worship, protection and daily life.",
    href: "/dua",
    image: "/images/home/feature-duas.svg",
    selected: false,
  },
  {
    title: "Seerah",
    description: "Discover the life and example of the Prophet.",
    href: "/prophets",
    image: "/images/home/feature-seerah.svg",
    selected: false,
  },
];

const quickLinks = [
  { label: "Explore Quran", href: "/quran", icon: "quran" as const },
  { label: "Browse Hadith", href: "/hadith", icon: "hadith" as const },
  { label: "Prayer times", href: "/daily-life", icon: "calendar" as const },
  { label: "Duas", href: "/dua", icon: "duas" as const },
];

export default function HomePage() {
  return (
    <>
      <section
        className="relative isolate overflow-hidden bg-[#07372e] pb-16 pt-12 text-[#fbf8f0] lg:pb-[76px] lg:pt-[62px] xl:h-[630px] xl:pb-0 xl:pt-[62px]"
        data-brand-surface="dark"
        aria-labelledby="home-heading"
      >
        <img
          src="/images/home/hero-lattice.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="pointer-events-none absolute -left-40 top-32 h-[430px] w-[430px] rounded-full bg-[#1f6752]/35 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 top-28 h-[460px] w-[460px] rounded-full bg-[#c6a45a]/10 blur-3xl" />

        <svg aria-hidden="true" focusable="false" className="pointer-events-none absolute h-0 w-0 overflow-hidden">
          <defs>
            <clipPath id="home-arch" clipPathUnits="objectBoundingBox">
              <path d="M.5 0C.442.006.405.025.386.057.374.078.355.086.334.09.297.098.266.114.244.142.228.162.208.17.184.174.144.18.112.198.091.23.075.255.055.266.032.271.012.276.002.291.002.311L.002 1 .998 1 .998.311C.998.291.988.276.968.271.945.266.925.255.909.23.888.198.856.18.816.174.792.17.772.162.756.142.734.114.703.098.666.09.645.086.626.078.614.057.595.025.558.006.5 0Z" />
            </clipPath>
          </defs>
        </svg>

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 xl:px-[76px]">
          <div className="grid w-full max-w-[1142px] gap-12 xl:grid-cols-[minmax(0,1fr)_clamp(420px,32vw,502px)] xl:gap-0">
            <div className="relative">
              <p className="inline-flex h-[34px] items-center gap-2 rounded-full border border-[#c9aa64]/65 bg-[#0a4438]/70 px-5 text-[11px] font-medium uppercase leading-none tracking-[0.22em] text-[#e7c06c] xl:px-5 xl:tracking-[0.22em] 2xl:px-7 2xl:tracking-[0.24em]">
                <span aria-hidden="true" className="h-[7px] w-[7px] rotate-45 border border-[#e7c06c] bg-[#e7c06c]/20" />
                A timeless source, thoughtfully presented
              </p>

              <h1
                id="home-heading"
                className="mt-8 max-w-[580px] font-editorial text-[clamp(3rem,7.8vw,4.5rem)] font-bold leading-[0.94] tracking-[-0.02em] text-[#fbf8f0] xl:text-[clamp(3.75rem,4.8vw,4.5rem)]"
              >
                Knowledge that
                <span className="block text-[#e7c06c]">illuminates life.</span>
              </h1>

              <p className="mt-4 max-w-[510px] text-[17px] font-normal leading-[1.36] text-[#eee9df]/90">
                Explore the Quran, authentic Hadith and the beauty of Islamic practice in a calm, considered
                space built for clarity and lasting understanding.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:gap-5">
                <Link
                  href="/quran"
                  className="interactive inline-flex h-[57px] items-center justify-center gap-3 rounded-[10px] bg-[#e8bc6a] px-5 text-[17px] font-semibold text-[#09352c] shadow-card hover:bg-[#ecc77d] hover:shadow-floating xl:px-5 2xl:px-[34px]"
                >
                  Start learning
                  <HomeIcon name="arrow" className="h-[18px] w-[18px]" />
                </Link>
                <Link
                  href="#explore"
                  className="interactive inline-flex h-[57px] items-center justify-center gap-3 rounded-[10px] border border-[#f5f0e5]/45 px-4 text-[17px] font-semibold text-[#fbf8f0] hover:bg-white/10 xl:px-4 2xl:px-7"
                >
                  <HomeIcon name="quran" className="h-5 w-5" />
                  Explore the library
                </Link>
              </div>

              <div className="mt-[38px] grid grid-cols-2 gap-3 sm:grid-cols-4 xl:-ml-[28px] xl:w-[calc(100%+28px)] xl:gap-[10px] 2xl:gap-[15px]">
                {quickLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="group flex h-[84px] flex-col justify-between rounded-[10px] border border-[#d6bd84]/45 px-3 py-[14px] text-[#f9f6ef] transition-colors duration-300 ease-brand hover:border-[#e7c06c] hover:bg-[#0a4438] xl:px-3 2xl:px-[18px]"
                  >
                    <span className="flex items-start justify-between">
                      <HomeIcon name={link.icon} className="h-[24px] w-[24px] text-[#e0bd70]" />
                      <HomeIcon
                        name="arrow"
                        className="h-4 w-4 text-[#e0bd70] transition-transform duration-300 ease-brand motion-safe:group-hover:translate-x-0.5"
                      />
                    </span>
                    <span className="text-[12px] font-medium leading-none xl:text-[12px] 2xl:text-[14px]">{link.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            <figure className="relative z-10 mx-auto mt-2 w-full max-w-[430px] self-start xl:mt-[-44px] xl:max-w-[502px]">
              <div className="relative aspect-[502/590] w-full drop-shadow-[0_18px_38px_rgba(0,0,0,0.28)]">
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-0 z-20 h-3 w-3 -translate-x-1/2 -translate-y-1 rotate-45 border border-[#7a5b1f] bg-[#d8b66c] shadow-[0_1px_3px_rgba(0,0,0,0.25)]"
                />
                <div className="home-arch-clip absolute inset-0 bg-[#d8b66c]" />
                <div className="home-arch-clip absolute inset-[3px] overflow-hidden bg-[#0a4337]">
                  <img
                    src="/images/home/hero-lattice.svg"
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full object-cover opacity-90"
                  />
                  <span aria-hidden="true" className="absolute inset-0 bg-[#0a4337]/55" />
                </div>
                <div className="home-arch-clip absolute inset-[18px] bg-[#e2c582]" />
                <div className="home-arch-clip absolute inset-[21px] overflow-hidden bg-[#efc892]">
                  <img
                    src="/images/home/hero-makkah-scene.svg"
                    alt="Illustration of the Kaaba inside Masjid al-Haram in Makkah"
                    width={600}
                    height={750}
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <p className="home-badge absolute right-3 top-3 z-20 inline-flex h-[34px] items-center gap-2.5 rounded-full border border-[#d6bd84]/55 bg-[#07372e]/80 px-5 text-[11.5px] font-medium tracking-[0.07em] text-[#f8f4eb] backdrop-blur xl:-right-5 xl:top-[38px]">
                <HomeIcon name="location" className="h-[13px] w-[13px] text-[#f8f4eb]" />
                21.4225° N, 39.8262° E
              </p>

              <figcaption className="absolute bottom-[2px] left-1/2 z-20 flex h-[98px] w-[82%] -translate-x-1/2 items-center gap-3 rounded-[12px] border border-[#eadfc8] bg-[#fbf8f1] px-4 text-[#0f2e26] shadow-[0_18px_44px_rgba(4,35,29,0.2)] xl:bottom-[5px] xl:left-[55px] xl:h-[130px] xl:translate-x-0 xl:gap-[14px] xl:px-[18px] xl:pb-7">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d9c493] bg-[#f5eedf] text-[#b48b3c] xl:h-[52px] xl:w-[52px]">
                  <HomeIcon name="prayer" className="h-6 w-6 xl:h-7 xl:w-7" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[9px] font-semibold uppercase leading-none tracking-[0.16em] text-[#9a742e] xl:text-[10px]">
                    Makkah al-Mukarramah
                  </span>
                  <span className="mt-1.5 block text-[19px] font-semibold leading-[1.1] tracking-[-0.02em] xl:text-[22px]">
                    Al-Masjid al-Haram
                  </span>
                  <span className="mt-1 block text-[11px] leading-[1.35] text-[#5d6a62] xl:text-[12px]">
                    The house of Allah and the direction of every prayer.
                  </span>
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section
        id="explore"
        aria-labelledby="explore-heading"
        className="relative scroll-mt-8 bg-[#f9f4ec] pb-10 pt-2"
      >
        <img
          src="/images/home/library-curve.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-8 z-10 h-8 w-full"
        />
        <img
          src="/images/home/hero-lattice.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[280px] w-full object-cover opacity-[0.09] [mask-image:linear-gradient(to_bottom,black,transparent)]"
        />

        <div className="relative mx-auto w-full px-5 xl:px-[52px]">
          <div className="text-center">
            <p className="flex items-center justify-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9a742e]">
              <span aria-hidden="true" className="h-px w-10 bg-[#b79045]/65" />
              <span aria-hidden="true" className="h-1 w-1 rotate-45 bg-[#b79045]" />
              Explore the library
              <span aria-hidden="true" className="h-1 w-1 rotate-45 bg-[#b79045]" />
              <span aria-hidden="true" className="h-px w-10 bg-[#b79045]/65" />
            </p>
            <h2
              id="explore-heading"
              className="mt-[14px] font-editorial text-[42px] font-bold leading-[1.02] tracking-[-0.025em] text-[#0d352b] sm:text-[50px] xl:text-[56px] xl:leading-[52px]"
            >
              A quieter way to learn.
            </h2>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6 xl:gap-5">
            {features.map((feature) => (
              <HomeFeatureCard
                key={feature.title}
                title={feature.title}
                description={feature.description}
                href={feature.href}
                image={feature.image}
                selected={feature.selected}
              />
            ))}
          </div>
        </div>
      </section>

      <div aria-hidden="true" className="relative h-[220px] overflow-hidden sm:h-[280px] lg:h-[340px]">
        <img
          src="/images/home/landscape-mosques.svg"
          alt=""
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-brand-forest/10" />
        <div className="absolute inset-x-0 top-0 h-25 bg-brand-gold/60" />
      </div>
    </>
  );
}
