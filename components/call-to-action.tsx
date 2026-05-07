import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function CallToAction() {
    return (
        <section className="py-16">
            <div className="container-prose">
                <div className="rounded-3xl border px-6 py-12 text-center md:py-20 lg:py-32">
                    <h2 className="text-balance text-[46px] font-semibold leading-tight tracking-tight">
                        Έτοιμοι να αυξήσετε τα έσοδά σας;
                    </h2>
                    <p className="lead mt-5">
                        Επικοινωνήστε μαζί μας σήμερα για δωρεάν αξιολόγηση του ακινήτου σας.
                    </p>

                    <div className="mt-12 flex flex-wrap justify-center gap-4">
                        <Button
                            asChild
                            size="lg">
                            <Link href="/el/marketing/contact">
                                <span>Ξεκινήστε Σήμερα</span>
                            </Link>
                        </Button>

                        <Button
                            asChild
                            size="lg"
                            variant="outline">
                            <Link href="/el/booking/properties">
                                <span>Δείτε τα Ακίνητά μας</span>
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    )
}
