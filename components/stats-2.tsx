export default function StatsSection() {
    return (
        <section className="py-12 md:py-20">
            <div className="mx-auto max-w-5xl space-y-8 px-6 md:space-y-16">
                <div className="relative z-10 mx-auto max-w-xl space-y-6 text-center">
                    <h2 className="text-4xl font-semibold lg:text-5xl">Αποτελέσματα που μιλάνε</h2>
                    <p className="text-muted-foreground">Εκατοντάδες ιδιοκτήτες εμπιστεύονται τη διαχείριση του Airbnb τους σε εμάς.</p>
                </div>

                <div className="grid gap-0.5 *:text-center md:grid-cols-3 dark:[--color-muted:var(--color-zinc-900)]">
                    <div className="bg-muted rounded-(--radius) space-y-4 py-12">
                        <div className="text-5xl font-bold">+35%</div>
                        <p className="text-muted-foreground">Αύξηση εσόδων κατά μέσο όρο</p>
                    </div>
                    <div className="bg-muted rounded-(--radius) space-y-4 py-12">
                        <div className="text-5xl font-bold">4.9★</div>
                        <p className="text-muted-foreground">Μέση βαθμολογία επισκεπτών</p>
                    </div>
                    <div className="bg-muted rounded-(--radius) space-y-4 py-12">
                        <div className="text-5xl font-bold">200+</div>
                        <p className="text-muted-foreground">Ακίνητα υπό διαχείριση</p>
                    </div>
                </div>
            </div>
        </section>
    )
}
