import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

const testimonials = [
    {
        name: 'Μαρία Παπαδοπούλου',
        role: 'Ιδιοκτήτρια, Αθήνα',
        initials: 'ΜΠ',
        featured: true,
        quote: 'Από τότε που αναθέσαμε τη διαχείριση του διαμερίσματός μας, τα έσοδά μας αυξήθηκαν 40% και δεν ασχολούμαστε καθόλου με κρατήσεις ή επισκέπτες. Η ομάδα είναι εξαιρετική και πάντα διαθέσιμη.',
    },
    {
        name: 'Νίκος Γεωργίου',
        role: 'Ιδιοκτήτης, Θεσσαλονίκη',
        initials: 'ΝΓ',
        featured: false,
        quote: 'Η ομάδα αναλαμβάνει τα πάντα και δεν χρειάζεται να ανησυχώ για τίποτα. Εξαιρετική εξυπηρέτηση.',
    },
    {
        name: 'Ελένη Δημητρίου',
        role: 'Ιδιοκτήτρια, Κρήτη',
        initials: 'ΕΔ',
        featured: false,
        quote: 'Τέλεια εξυπηρέτηση επισκεπτών. Έχω πάντα 5 αστέρια και δεν χρειάζεται να κάνω απολύτως τίποτα.',
    },
    {
        name: 'Κώστας Αντωνίου',
        role: 'Ιδιοκτήτης, Μύκονος',
        initials: 'ΚΑ',
        featured: false,
        quote: 'Επαγγελματισμός σε όλα τα επίπεδα. Από τον καθαρισμό μέχρι την επικοινωνία, είμαι απόλυτα ικανοποιημένος.',
    },
]

export default function Testimonials() {
    return (
        <section className="py-16 md:py-32">
            <div className="mx-auto max-w-6xl space-y-8 px-6 md:space-y-16">
                <div className="relative z-10 mx-auto max-w-xl space-y-6 text-center md:space-y-12">
                    <h2 className="text-4xl font-medium lg:text-5xl">Τι λένε οι ιδιοκτήτες μας</h2>
                    <p className="text-muted-foreground">
                        Εκατοντάδες ιδιοκτήτες εμπιστεύονται τη διαχείριση των ακινήτων τους σε εμάς.
                    </p>
                </div>

                <div className="*:bg-muted grid gap-4 *:border-none *:shadow-none sm:grid-cols-2 md:grid-cols-4 lg:grid-rows-2">
                    {testimonials.map((t) => (
                        <Card
                            key={t.name}
                            className={t.featured ? 'grid grid-rows-[auto_1fr] gap-8 sm:col-span-2 sm:p-6 lg:row-span-2' : ''}>
                            <CardContent className={`h-full pt-6 ${t.featured ? '' : ''}`}>
                                <blockquote className="grid h-full grid-rows-[1fr_auto] gap-6">
                                    <p className={t.featured ? 'text-xl font-medium' : ''}>{t.quote}</p>
                                    <div className="grid grid-cols-[auto_1fr] items-center gap-3">
                                        <Avatar className="size-12 border">
                                            <AvatarFallback>{t.initials}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <cite className="text-sm font-medium not-italic">{t.name}</cite>
                                            <span className="text-muted-foreground block text-sm">{t.role}</span>
                                        </div>
                                    </div>
                                </blockquote>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    )
}
