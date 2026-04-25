export default function FAQs() {
    return (
        <section id="about" className="scroll-py-16 py-16 md:scroll-py-32 md:py-32">
            <div className="container-prose">
                <div className="grid gap-y-12 px-2 lg:[grid-template-columns:1fr_auto]">
                    <div className="text-center lg:text-left">
                        <h2 className="mb-4 text-3xl font-semibold md:text-4xl">
                            Συχνές <br className="hidden lg:block" /> Ερωτήσεις
                        </h2>
                        <p className="text-muted-foreground">Έχετε ερωτήσεις; Έχουμε απαντήσεις.</p>
                    </div>

                    <div className="divide-y divide-dashed sm:mx-auto sm:max-w-lg lg:mx-0">
                        <div className="pb-6">
                            <h3 className="font-medium">Χρειάζομαι ήδη λογαριασμό στο Airbnb ή Booking.com;</h3>
                            <p className="text-muted-foreground mt-4">Όχι. Αναλαμβάνουμε εμείς τη δημιουργία και τη διαχείριση όλων των λογαριασμών. Αν έχεις ήδη, μπορούμε να τον αξιοποιήσουμε.</p>
                        </div>
                        <div className="py-6">
                            <h3 className="font-medium">Χρειάζεται να υπογράψω μακροχρόνιο συμβόλαιο;</h3>
                            <p className="text-muted-foreground mt-4">Όχι. Η συνεργασία είναι ελεύθερη — μπορείς να σταματήσεις οποιαδήποτε στιγμή χωρίς πρόστιμο ή δέσμευση.</p>
                        </div>
                        <div className="py-6">
                            <h3 className="font-medium">Μπορώ να χρησιμοποιώ το ακίνητο όποτε θέλω;</h3>
                            <p className="text-muted-foreground mt-4">Φυσικά. Εσύ αποφασίζεις πότε είναι διαθέσιμο. Μπορείς να αποκλείσεις οποιεσδήποτε ημερομηνίες επιθυμείς.</p>
                        </div>
                        <div className="py-6">
                            <h3 className="font-medium">Πότε και πώς πληρώνομαι;</h3>
                            <p className="text-muted-foreground mt-4">Τα έσοδα μεταφέρονται στον λογαριασμό σου κάθε μήνα μαζί με αναλυτική αναφορά κρατήσεων και εσόδων.</p>
                        </div>
                        <div className="py-6">
                            <h3 className="font-medium">Τι γίνεται αν υπάρξει ζημιά στο ακίνητο;</h3>
                            <p className="text-muted-foreground mt-4">Χειριζόμαστε εμείς την επικοινωνία με τον επισκέπτη και την πλατφόρμα για αποζημίωση, και φροντίζουμε για γρήγορη αποκατάσταση.</p>
                        </div>
                        <div className="py-6">
                            <h3 className="font-medium">Πόσο γρήγορα μπορώ να ξεκινήσω;</h3>
                            <p className="text-muted-foreground mt-4">Σε 14 ημέρες από την πρώτη επαφή το ακίνητό σου μπορεί να δέχεται κρατήσεις. Αναλαμβάνουμε φωτογράφηση, αγγελίες και ρύθμιση τιμών.</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
