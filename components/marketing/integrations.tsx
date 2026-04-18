import { getTranslations } from "next-intl/server";

/* SVG logomarks for the tech stack we connect to */
function PriceLabsLogo() {
  return (
    <svg viewBox="0 0 110 28" fill="none" width={110} height={22}>
      <rect x="0" y="6" width="16" height="16" rx="3" fill="#6C47FF" />
      <text x="4" y="18" fontFamily="Arial" fontWeight="800" fontSize="11" fill="white">P</text>
      <text x="22" y="19" fontFamily="Arial" fontWeight="700" fontSize="13" fill="currentColor">PriceLabs</text>
    </svg>
  );
}

function SmoobuLogo() {
  return (
    <svg viewBox="0 0 90 28" fill="none" width={90} height={22}>
      <circle cx="10" cy="14" r="8" fill="#00B4D8" />
      <text x="4" y="19" fontFamily="Arial" fontWeight="800" fontSize="11" fill="white">S</text>
      <text x="24" y="19" fontFamily="Arial" fontWeight="700" fontSize="13" fill="currentColor">Smoobu</text>
    </svg>
  );
}

function HostawayLogo() {
  return (
    <svg viewBox="0 0 95 28" fill="none" width={95} height={22}>
      <rect x="0" y="5" width="18" height="18" rx="4" fill="#1A1A2E" />
      <text x="3" y="18" fontFamily="Arial" fontWeight="800" fontSize="11" fill="white">H</text>
      <text x="24" y="19" fontFamily="Arial" fontWeight="700" fontSize="13" fill="currentColor">Hostaway</text>
    </svg>
  );
}

function GuestyLogo() {
  return (
    <svg viewBox="0 0 75 28" fill="none" width={75} height={22}>
      <rect x="0" y="5" width="18" height="18" rx="9" fill="#FF6B35" />
      <text x="5" y="18" fontFamily="Arial" fontWeight="800" fontSize="11" fill="white">G</text>
      <text x="24" y="19" fontFamily="Arial" fontWeight="700" fontSize="13" fill="currentColor">Guesty</text>
    </svg>
  );
}

function MyDataLogo() {
  return (
    <svg viewBox="0 0 80 28" fill="none" width={80} height={22}>
      <rect x="0" y="3" width="22" height="22" rx="3" fill="#003087" />
      <text x="3" y="18" fontFamily="Arial" fontWeight="700" fontSize="10" fill="white">AADE</text>
      <text x="28" y="19" fontFamily="Arial" fontWeight="700" fontSize="13" fill="currentColor">myDATA</text>
    </svg>
  );
}

function VivaLogo() {
  return (
    <svg viewBox="0 0 95 28" fill="none" width={95} height={22}>
      <rect x="0" y="5" width="18" height="18" rx="4" fill="#0066FF" />
      <text x="3" y="18" fontFamily="Arial" fontWeight="800" fontSize="10" fill="white">VW</text>
      <text x="24" y="19" fontFamily="Arial" fontWeight="700" fontSize="13" fill="currentColor">VivaWallet</text>
    </svg>
  );
}

function StripeLogo() {
  return (
    <svg viewBox="0 0 60 28" fill="none" width={60} height={22}>
      <text x="0" y="20" fontFamily="Arial" fontWeight="800" fontSize="18" fill="#635BFF">stripe</text>
    </svg>
  );
}

function SupabaseLogo() {
  return (
    <svg viewBox="0 0 90 28" fill="none" width={90} height={22}>
      <path d="M10 4 L18 14 L10 14 Z" fill="#3ECF8E" />
      <path d="M10 24 L2 14 L10 14 Z" fill="#3ECF8E" opacity="0.5" />
      <text x="24" y="19" fontFamily="Arial" fontWeight="700" fontSize="13" fill="currentColor">Supabase</text>
    </svg>
  );
}

const TOOLS = [
  { id: "pricelabs", Logo: PriceLabsLogo, label: "PriceLabs" },
  { id: "smoobu", Logo: SmoobuLogo, label: "Smoobu" },
  { id: "hostaway", Logo: HostawayLogo, label: "Hostaway" },
  { id: "guesty", Logo: GuestyLogo, label: "Guesty" },
  { id: "mydata", Logo: MyDataLogo, label: "AADE myDATA" },
  { id: "viva", Logo: VivaLogo, label: "Viva Wallet" },
  { id: "stripe", Logo: StripeLogo, label: "Stripe" },
  { id: "supabase", Logo: SupabaseLogo, label: "Supabase" },
];

export async function IntegrationsSection() {
  const t = await getTranslations("marketing.integrations");

  return (
    <section className="section-tight bg-[var(--color-muted)]">
      <div className="container-prose text-center">
        <p className="kicker mb-3">{t("kicker")}</p>
        <h2 className="display-3 mb-4">{t("title")}</h2>
        <p className="lead mx-auto mb-12 max-w-xl text-[var(--color-muted-foreground)]">
          {t("subtitle")}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-8">
          {TOOLS.map(({ id, Logo, label }) => (
            <div
              key={id}
              className="text-[var(--color-foreground)] opacity-50 grayscale transition-all duration-200 hover:opacity-100 hover:grayscale-0"
              aria-label={label}
            >
              <Logo />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
