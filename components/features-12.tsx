'use client'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Globe2, LineChart, Camera, HeadphonesIcon, Sparkles, Wrench } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { BorderBeam } from '@/components/ui/border-beam'

type ItemKey = 'channel' | 'pricing' | 'photography' | 'guests' | 'cleaning' | 'maintenance'

const services: {
    key: ItemKey
    icon: React.ElementType
    title: string
    desc: string
    image: string
    alt: string
}[] = [
    {
        key: 'channel',
        icon: Globe2,
        title: 'Διαχείριση καναλιών',
        desc: 'Airbnb, Booking, Vrbo, Expedia — συγχρονισμένα ημερολόγια σε όλες τις πλατφόρμες, μηδέν διπλοκρατήσεις.',
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80',
        alt: 'Dashboard διαχείρισης καναλιών',
    },
    {
        key: 'pricing',
        icon: LineChart,
        title: 'Δυναμική τιμολόγηση',
        desc: 'Καθημερινή αναθεώρηση τιμών βάσει ζήτησης, εποχικότητας και τοπικών δεδομένων για μέγιστα έσοδα.',
        image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
        alt: 'Analytics και τιμολόγηση',
    },
    {
        key: 'photography',
        icon: Camera,
        title: 'Επαγγελματική φωτογράφιση',
        desc: 'Φωτογραφίσεις ακινήτου, aerial drone και twilight shots που αυξάνουν τις κρατήσεις.',
        image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
        alt: 'Επαγγελματική φωτογράφιση ακινήτου',
    },
    {
        key: 'guests',
        icon: HeadphonesIcon,
        title: 'Εξυπηρέτηση επισκεπτών 24/7',
        desc: 'Επικοινωνία, check-in/out και πλήρης υποστήριξη καθ\' όλη τη διάρκεια της διαμονής.',
        image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=900&q=80',
        alt: 'Εξυπηρέτηση επισκεπτών',
    },
    {
        key: 'cleaning',
        icon: Sparkles,
        title: 'Καθαρισμός & λινά',
        desc: 'Επαγγελματικά συνεργεία, ξενοδοχειακής ποιότητας λινά και έλεγχος ποιότητας μετά κάθε διαμονή.',
        image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=80',
        alt: 'Καθαρισμός και προετοιμασία ακινήτου',
    },
    {
        key: 'maintenance',
        icon: Wrench,
        title: 'Συντήρηση & επισκευές',
        desc: 'Μικροεπισκευές, υδραυλικά, ηλεκτρολογικά από δίκτυο επαληθευμένων τεχνικών on-call.',
        image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80',
        alt: 'Συντήρηση και επισκευές ακινήτου',
    },
]

export default function FeaturesSection() {
    const [activeKey, setActiveKey] = useState<ItemKey>('channel')
    const active = services.find((s) => s.key === activeKey)!

    return (
        <section id="services" className="py-16 md:py-24">
            <div className="container-prose space-y-12">
                <div className="mx-auto max-w-2xl space-y-4 text-center">
                    <h2 className="text-balance text-4xl font-semibold lg:text-5xl">
                        Αναλαμβάνουμε τα πάντα
                    </h2>
                    <p className="text-muted-foreground">
                        Από τη φωτογράφιση μέχρι τους επισκέπτες — εσείς εισπράττετε, εμείς τα διαχειριζόμαστε.
                    </p>
                </div>

                <div className="grid items-stretch gap-10 md:grid-cols-2 md:gap-16">
                    {/* Left — accordion */}
                    <Accordion
                        type="single"
                        value={activeKey}
                        onValueChange={(v) => setActiveKey(v as ItemKey)}
                        className="w-full"
                    >
                        {services.map(({ key, icon: Icon, title, desc }) => (
                            <AccordionItem key={key} value={key}>
                                <AccordionTrigger className="py-5">
                                    <div className="flex items-center gap-3 text-lg font-semibold">
                                        <Icon className="size-5 shrink-0 text-primary" />
                                        {title}
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="text-base leading-relaxed text-muted-foreground">
                                    {desc}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>

                    {/* Right — animated image, matches column height */}
                    <div className="relative h-full min-h-[420px] overflow-hidden rounded-3xl border">
                        <div className="absolute inset-0">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeKey}
                                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                                transition={{ duration: 0.2 }}
                                className="absolute inset-0"
                            >
                                <Image
                                    src={active.image}
                                    alt={active.alt}
                                    fill
                                    className="object-cover"
                                />
                            </motion.div>
                        </AnimatePresence>
                        </div>
                        <BorderBeam
                            duration={6}
                            size={200}
                            className="from-transparent via-primary/40 to-transparent"
                        />
                    </div>
                </div>
            </div>
        </section>
    )
}
