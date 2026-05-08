import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

const included = [
    'Δημιουργία & βελτιστοποίηση αγγελιών',
    'Δυναμική τιμολόγηση με PriceLabs',
    'Διαχείριση κρατήσεων και ημερολογίου',
    'Επικοινωνία με επισκέπτες 24/7',
    'Check-in / check-out',
    'Επαγγελματικός καθαρισμός ανά κράτηση',
    'Μηνιαία αναφορά εσόδων',
    'Σύνδεση σε όλες τις μεγάλες πλατφόρμες',
]

export default function Pricing() {
    return (
        <section id="pricing" className="py-16 md:py-24">
            <div className="container-prose">
                <div className="mx-auto max-w-2xl text-center">
                    <h2 className="text-balance text-[46px] font-semibold leading-tight tracking-tight">
                        Απλή,{" "}
                        <span className="text-primary">διαφανής τιμολόγηση</span>
                    </h2>
                    <p className="lead mt-5">
                        Δεν υπάρχουν κρυφές χρεώσεις. Πληρώνεις μόνο όταν εισπράττεις.
                    </p>
                </div>

                <div className="mx-auto mt-14 max-w-lg">
                    <div className="rounded-3xl border bg-card p-8 shadow-sm md:p-10">
                        {/* Price */}
                        <div className="flex items-end gap-2">
                            <span className="text-6xl font-bold tracking-tight">20%</span>
                            <span className="mb-2 text-muted-foreground">επί των εσόδων</span>
                        </div>

                        <p className="mt-1 text-sm text-muted-foreground">
                            + €40–50 κόστος καθαρισμού ανά κράτηση
                        </p>

                        <div className="my-8 border-t" />

                        {/* Included features */}
                        <ul className="space-y-3">
                            {included.map((item) => (
                                <li key={item} className="flex items-start gap-3 text-sm">
                                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                        <Check className="size-3" strokeWidth={3} />
                                    </span>
                                    {item}
                                </li>
                            ))}
                        </ul>

                        <Button asChild size="lg" className="mt-8 w-full rounded-full hover:bg-primary hover:text-primary-foreground">
                            <Link href="/contact">Ξεκινήστε σήμερα</Link>
                        </Button>

                        <p className="mt-4 text-center text-xs text-muted-foreground">
                            Χωρίς συμβόλαιο δέσμευσης · Ελεύθερη έναρξη συνεργασίας
                        </p>
                    </div>
                </div>
            </div>
        </section>
    )
}
