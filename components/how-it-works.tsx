import { PhoneCall, Camera, BarChart2, CalendarCheck, Users, Wallet } from 'lucide-react'

const steps = [
    {
        number: '01',
        icon: PhoneCall,
        title: 'Πρώτη επικοινωνία',
        desc: 'Στέλνεις ένα μήνυμα ή μας καλείς. Σε 24 ώρες κλείνουμε μια σύντομη συνομιλία για να καταλάβουμε το ακίνητό σου και τι στόχους έχεις.',
    },
    {
        number: '02',
        icon: Camera,
        title: 'Επαγγελματική φωτογράφηση & αγγελία',
        desc: 'Αναλαμβάνουμε επαγγελματική φωτογράφηση και δημιουργούμε βελτιστοποιημένη αγγελία σε Airbnb, Booking.com, VRBO και Google Vacation Rentals.',
    },
    {
        number: '03',
        icon: BarChart2,
        title: 'Δυναμική τιμολόγηση',
        desc: 'Ρυθμίζουμε αυτόματη τιμολόγηση μέσω PriceLabs που προσαρμόζεται καθημερινά βάσει ζήτησης, εποχικότητας και ανταγωνισμού — για μέγιστα έσοδα.',
    },
    {
        number: '04',
        icon: CalendarCheck,
        title: 'Διαχείριση κρατήσεων',
        desc: 'Αναλαμβάνουμε κάθε κράτηση από την αρχή ως το τέλος: επιβεβαίωση, επικοινωνία με επισκέπτες, check-in/check-out και διαχείριση ακυρώσεων.',
    },
    {
        number: '05',
        icon: Users,
        title: 'Φιλοξενία & καθαρισμός',
        desc: 'Υποδεχόμαστε τους επισκέπτες, εξασφαλίζουμε άψογη εμπειρία διαμονής και φροντίζουμε για επαγγελματικό καθαρισμό μετά από κάθε αναχώρηση.',
    },
    {
        number: '06',
        icon: Wallet,
        title: 'Μηνιαία απόδοση & αναφορά',
        desc: 'Στο τέλος κάθε μήνα λαμβάνεις αναλυτική αναφορά εσόδων, κρατήσεων και απόδοσης — και τα χρήματά σου αυτόματα στον λογαριασμό σου.',
    },
]

export default function HowItWorks() {
    return (
        <section id="how-it-works" className="py-20 md:py-32">
            <div className="mx-auto w-full max-w-[90rem] px-5 md:px-6">
                <div className="mx-auto max-w-2xl space-y-4 text-center">
                    <h2 className="text-balance text-4xl font-semibold lg:text-5xl">
                        Πώς λειτουργεί
                    </h2>
                    <p className="text-muted-foreground text-lg">
                        Από την πρώτη επαφή ως την μηνιαία αποπληρωμή — αναλαμβάνουμε τα πάντα.
                    </p>
                </div>

                <div className="mt-16 grid gap-x-12 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
                    {steps.map(({ number, icon: Icon, title, desc }) => (
                        <div key={number} className="flex flex-col gap-5">
                            <div className="flex items-center gap-4">
                                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/8 text-primary">
                                    <Icon className="size-5" />
                                </span>
                                <span className="text-5xl font-bold text-foreground/8 select-none leading-none">{number}</span>
                            </div>
                            <div>
                                <h3 className="text-base font-semibold">{title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}
