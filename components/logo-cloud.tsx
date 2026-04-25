export default function LogoCloud() {
    return (
        <section className="bg-background py-10">
            <div className="container-prose">
                <h2 className="text-center text-sm font-medium text-muted-foreground uppercase tracking-wider">
                    Διαθέσιμα σε όλες τις μεγάλες πλατφόρμες
                </h2>
                <div className="mx-auto mt-10 flex max-w-4xl flex-wrap items-center justify-center gap-x-12 gap-y-6 sm:gap-x-16">
                    {['Airbnb', 'Booking.com', 'VRBO', 'Google', 'Expedia', 'HomeAway'].map((name) => (
                        <span
                            key={name}
                            className="text-lg font-semibold text-muted-foreground/60 hover:text-foreground transition-colors">
                            {name}
                        </span>
                    ))}
                </div>
            </div>
        </section>
    )
}
