'use client'
import { Button } from '@/components/ui/button'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

export default function HeroSection() {
    return (
        <section className="overflow-hidden min-h-[calc(100svh-18rem)] flex flex-col justify-center">
            <div className="container-prose py-12 lg:py-16">
                <div className="flex flex-col items-center gap-8 lg:flex-row lg:items-center lg:gap-12">

                    {/* Left — copy ~45% */}
                    <div className="w-full text-center lg:w-[45%] lg:text-left lg:shrink-0">
                        <h1 className="text-balance text-5xl font-bold leading-tight lg:text-[3.5rem]">
                            Διαχείριση Airbnb<br />
                            που δουλεύει<br />
                            <span className="text-primary">για εσάς</span>
                        </h1>

                        <p className="mt-5 text-pretty text-lg text-muted-foreground lg:mx-0">
                            Αναθέστε μας τη διαχείριση της ιδιοκτησίας σας και κερδίστε περισσότερα με λιγότερο κόπο. Φροντίζουμε τα πάντα — από την καθαριότητα μέχρι τους επισκέπτες.
                        </p>

                        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
                            <Button size="lg" asChild>
                                <Link href="/el/marketing/contact">
                                    Ζήτησε πρόταση για το ακίνητό σου
                                    <ArrowRight className="ml-1 size-4" />
                                </Link>
                            </Button>
                        </div>
                    </div>

                    {/* Right — video */}
                    <div className="w-full lg:w-[55%] lg:shrink-0">
                        <video
                            src="/hero-video.mp4"
                            autoPlay
                            muted
                            loop
                            playsInline
                            className="w-full h-auto rounded-2xl"
                        />
                    </div>

                </div>
            </div>
        </section>
    )
}
