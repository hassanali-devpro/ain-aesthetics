
"use client"

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Heart, Sparkles, ShieldCheck, Clock, ArrowRight } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function LandingPage() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-clinic');
  const treatmentImage = PlaceHolderImages.find(img => img.id === 'treatment-facial');

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Navigation */}
      <header className="px-4 lg:px-10 h-20 flex items-center border-b bg-white/50 backdrop-blur-md sticky top-0 z-50">
        <Link className="flex items-center justify-center gap-2" href="/">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg">
            <Heart className="w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight text-foreground">Ain Aesthetics</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6 items-center">
          <Link className="text-sm font-medium hover:text-primary transition-colors" href="#services">
            Services
          </Link>
          <Link className="text-sm font-medium hover:text-primary transition-colors" href="#about">
            About
          </Link>
          <Button asChild variant="default" className="rounded-xl font-semibold">
            <Link href="/login">Portal Login</Link>
          </Button>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-gradient-to-b from-white to-secondary/20">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="grid gap-6 lg:grid-cols-[1fr_500px] lg:gap-12 xl:grid-cols-[1fr_600px] items-center">
              <div className="flex flex-col justify-center space-y-4 animate-in fade-in slide-in-from-left-4 duration-700">
                <div className="space-y-2">
                  <div className="inline-block rounded-lg bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                    Premium Skin Care & Aesthetics
                  </div>
                  <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none text-foreground">
                    Timeless Beauty, <br />
                    <span className="text-primary">Personalized Care</span>
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl font-medium">
                    Experience world-class aesthetic treatments in the heart of the city. We combine advanced medical technology with artistic precision.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg" className="rounded-xl px-8 h-14 text-lg font-bold gap-2 shadow-xl shadow-primary/20">
                    <Link href="/login">
                      Book Appointment <ArrowRight className="w-5 h-5" />
                    </Link>
                  </Button>
                </div>
              </div>
              <div className="relative aspect-video lg:aspect-square overflow-hidden rounded-3xl shadow-2xl animate-in fade-in slide-in-from-right-4 duration-700">
                {heroImage && (
                  <Image
                    alt={heroImage.description}
                    className="object-cover"
                    fill
                    src={heroImage.imageUrl}
                    data-ai-hint={heroImage.imageHint}
                  />
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="services" className="w-full py-12 md:py-24 lg:py-32 bg-white">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl text-foreground">Our Core Services</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  We offer a wide range of aesthetic treatments tailored to your unique skin needs.
                </p>
              </div>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              <div className="group relative overflow-hidden rounded-2xl border bg-background p-6 hover:shadow-xl transition-all hover:-translate-y-1">
                <div className="mb-4 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">HydraFacial</h3>
                <p className="text-muted-foreground">Deeply cleanse, extract, and hydrate the skin through our super serums.</p>
              </div>
              <div className="group relative overflow-hidden rounded-2xl border bg-background p-6 hover:shadow-xl transition-all hover:-translate-y-1">
                <div className="mb-4 w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-colors">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">Anti-Aging</h3>
                <p className="text-muted-foreground">Advanced treatments to reduce fine lines and restore your youthful glow.</p>
              </div>
              <div className="group relative overflow-hidden rounded-2xl border bg-background p-6 hover:shadow-xl transition-all hover:-translate-y-1">
                <div className="mb-4 w-12 h-12 rounded-xl bg-secondary flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                  <Clock className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">Dermal Fillers</h3>
                <p className="text-muted-foreground">Add volume and contour to your features with our premium filler options.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-10 bg-secondary/30">
        <div className="container px-4 md:px-6 mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-primary" />
            <span className="font-bold text-lg">Ain Aesthetics</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Ain Aesthetics Clinic. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link className="text-sm font-medium hover:text-primary transition-colors" href="#">
              Privacy Policy
            </Link>
            <Link className="text-sm font-medium hover:text-primary transition-colors" href="#">
              Terms of Service
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
