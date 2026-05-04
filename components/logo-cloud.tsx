import { getTranslations } from "next-intl/server";
import { LOGO_CLOUD_LOGOS } from "@/components/marketing/ota-logos";

export default async function LogoCloud() {
    const t = await getTranslations("marketing.logoCloud");

    return (
        <section className="bg-background pt-4 pb-8 md:pt-6 md:pb-10">
            <div className="container-prose">
                <h2 className="text-center text-xs font-medium text-muted-foreground uppercase tracking-wider md:text-sm">
                    {t("title")}
                </h2>
                <div className="mx-auto mt-5 flex max-w-5xl flex-wrap items-center justify-center gap-x-6 gap-y-5 md:mt-7 md:flex-nowrap md:gap-x-8 lg:gap-x-10">
                    {LOGO_CLOUD_LOGOS.map(({ id, src, label, w, h }) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            key={id}
                            src={src}
                            alt={label}
                            width={w}
                            height={h}
                            loading="lazy"
                            decoding="async"
                            className="h-auto w-auto shrink-0 opacity-50 grayscale transition-all duration-300 ease-out hover:opacity-100 hover:grayscale-0"
                            style={{ maxHeight: h, maxWidth: w }}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
