import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import { BorderBeam } from "@/components/ui/border-beam";
import { Card } from "@/components/ui/card";
import { ContactForm } from "@/components/public/contact-form";

interface ContactBlockProps {
  kicker: string;
  title: string;
  subtitle: string;
  emailLabel: string;
  email: string;
  phoneLabel: string;
  phone: string;
  officeLabel: string;
  location: string;
  responseTimeLabel: string;
  responseValue: string;
  propertyId?: string;
}

export function ContactBlock({
  kicker,
  title,
  subtitle,
  emailLabel,
  email,
  phoneLabel,
  phone,
  officeLabel,
  location,
  responseTimeLabel,
  responseValue,
  propertyId,
}: ContactBlockProps) {
  return (
    <section className="bg-background py-16 md:py-24">
      <div className="container-prose">
        <div className="flex flex-col gap-3">
          <p className="kicker">{kicker}</p>
          <h1 className="editorial-h1 max-w-2xl text-balance">{title}</h1>
          <p className="lead max-w-xl text-balance">{subtitle}</p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left column — image + contact info */}
          <div className="flex flex-col gap-6 lg:col-span-4">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border">
              <Image
                src="/hero-image.jpg"
                alt="Καλαμάτα, Μεσσηνία"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 33vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <span className="icon-chip shrink-0">
                  <Mail className="h-5 w-5" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    {emailLabel}
                  </p>
                  <Link
                    href={`mailto:${email}`}
                    className="text-sm font-medium hover:text-primary"
                  >
                    {email}
                  </Link>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="icon-chip shrink-0">
                  <Phone className="h-5 w-5" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    {phoneLabel}
                  </p>
                  <Link
                    href={`tel:${phone.replace(/\s/g, "")}`}
                    className="text-sm font-medium hover:text-primary"
                  >
                    {phone}
                  </Link>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="icon-chip shrink-0">
                  <MapPin className="h-5 w-5" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    {officeLabel}
                  </p>
                  <p className="text-sm font-medium">{location}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="icon-chip shrink-0">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    {responseTimeLabel}
                  </p>
                  <p className="text-sm font-medium">{responseValue}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right column — form */}
          <div className="lg:col-span-8">
            <Card variant="outline" className="relative overflow-hidden p-6 md:p-10">
              <ContactForm propertyId={propertyId} />
              <BorderBeam
                duration={6}
                size={300}
                className="from-transparent via-primary/30 to-transparent"
              />
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
