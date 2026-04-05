
"use client"

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { 
  Heart, 
  Sparkles, 
  ShieldCheck, 
  Clock, 
  ArrowRight, 
  CheckCircle2, 
  Star,
  Users,
  Award,
  ChevronRight
} from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function LandingPage() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-clinic');
  const lobbyImage = PlaceHolderImages.find(img => img.id === 'clinic-lobby');
  const consultImage = PlaceHolderImages.find(img => img.id === 'doctor-consultation');

  return (
    <div className="flex flex-col min-h-screen bg-background selection:bg-primary/20">
      {/* Navigation */}
      <header className="px-6 lg:px-12 h-20 flex items-center border-b bg-white/70 backdrop-blur-xl sticky top-0 z-50 transition-all">
        <Link className="flex items-center justify-center gap-2 group" href="/">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
            <Heart className="w-6 h-6 fill-current" />
          </div>
          <span className="text-xl font-bold tracking-tight text-foreground">Ain Aesthetics</span>
        </Link>
        <nav className="ml-auto flex gap-8 items-center hidden md:flex">
          <Link className="text-sm font-semibold text-muted-foreground hover:text-primary transition-colors" href="#services">
            Services
          </Link>
          <Link className="text-sm font-semibold text-muted-foreground hover:text-primary transition-colors" href="#about">
            About Us
          </Link>
          <Link className="text-sm font-semibold text-muted-foreground hover:text-primary transition-colors" href="#why-us">
            Why Us
          </Link>
          <Button asChild variant="default" className="rounded-xl font-bold px-6 shadow-md shadow-primary/10">
            <Link href="/login">Staff Portal</Link>
          </Button>
        </nav>
        <div className="ml-auto md:hidden">
           <Button asChild variant="ghost" size="icon" className="rounded-xl">
             <Link href="/login"><Users className="w-5 h-5" /></Link>
           </Button>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative w-full py-20 lg:py-32 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 -z-10" />
          <div className="container px-6 mx-auto">
            <div className="grid gap-12 lg:grid-cols-2 items-center">
              <div className="flex flex-col justify-center space-y-8 animate-in fade-in slide-in-from-left-8 duration-1000">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary border border-primary/20">
                    <Sparkles className="w-4 h-4" />
                    Premium Aesthetic Care
                  </div>
                  <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tighter text-foreground leading-[1.1]">
                    Reveal Your <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Natural Radiance</span>
                  </h1>
                  <p className="max-w-[540px] text-muted-foreground text-lg md:text-xl font-medium leading-relaxed">
                    Experience the perfect blend of medical expertise and artistic vision. Our personalized treatments are designed to enhance your unique beauty.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button asChild size="lg" className="rounded-2xl px-8 h-16 text-lg font-bold gap-3 shadow-xl shadow-primary/25 hover:shadow-primary/40 transition-all hover:-translate-y-1">
                    <Link href="/login">
                      Book a Consultation <ArrowRight className="w-5 h-5" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg" className="rounded-2xl px-8 h-16 text-lg font-bold border-2">
                    <Link href="#services">View Services</Link>
                  </Button>
                </div>
                <div className="flex items-center gap-6 pt-4 border-t border-border/50">
                  <div className="flex -space-x-3">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="w-10 h-10 rounded-full border-2 border-background bg-secondary flex items-center justify-center overflow-hidden">
                        <Image src={`https://picsum.photos/seed/user-${i}/100/100`} width={40} height={40} alt="User" />
                      </div>
                    ))}
                  </div>
                  <div className="text-sm">
                    <div className="flex text-yellow-500">
                      {[1, 2, 3, 4, 5].map((i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                    </div>
                    <p className="font-bold text-foreground">Trusted by 2,000+ Happy Patients</p>
                  </div>
                </div>
              </div>
              <div className="relative aspect-[4/5] lg:aspect-square animate-in fade-in slide-in-from-right-8 duration-1000">
                <div className="absolute -inset-4 bg-gradient-to-tr from-primary/20 to-accent/20 rounded-[3rem] blur-2xl -z-10" />
                {heroImage && (
                  <div className="h-full w-full rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-white">
                    <Image
                      alt={heroImage.description}
                      className="object-cover hover:scale-105 transition-transform duration-700"
                      fill
                      src={heroImage.imageUrl}
                      data-ai-hint={heroImage.imageHint}
                      priority
                    />
                  </div>
                )}
                <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-3xl shadow-xl border border-border animate-bounce duration-[3000ms]">
                   <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center text-green-600">
                        <CheckCircle2 className="w-6 h-6" />
                     </div>
                     <div>
                       <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Safety First</p>
                       <p className="text-sm font-extrabold text-foreground">FDA Approved Tech</p>
                     </div>
                   </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-12 bg-secondary/30 border-y">
           <div className="container px-6 mx-auto">
             <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                {[
                  { label: "Expert Doctors", value: "10+", icon: Award },
                  { label: "Treatments", value: "50+", icon: Sparkles },
                  { label: "Satisfied Clients", value: "5k+", icon: Users },
                  { label: "Years Experience", value: "12+", icon: Clock },
                ].map((stat, i) => (
                  <div key={i} className="flex flex-col items-center text-center space-y-2">
                    <div className="p-3 bg-white rounded-2xl shadow-sm text-primary">
                       <stat.icon className="w-6 h-6" />
                    </div>
                    <h4 className="text-3xl font-bold text-foreground">{stat.value}</h4>
                    <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                  </div>
                ))}
             </div>
           </div>
        </section>

        {/* Services Section */}
        <section id="services" className="w-full py-24 bg-white relative">
          <div className="container px-6 mx-auto">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
              <div className="space-y-2">
                <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl text-foreground">Signature Treatments</h2>
                <div className="h-1.5 w-24 bg-primary mx-auto rounded-full" />
                <p className="max-w-[700px] text-muted-foreground text-lg font-medium pt-4">
                  We combine clinical precision with luxury care to provide the best aesthetic results in the city.
                </p>
              </div>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  title: "HydraFacial Elite",
                  desc: "The ultimate 3-step skin detox. Cleanse, extract, and hydrate for an instant, long-lasting glow.",
                  icon: Sparkles,
                  color: "bg-blue-50 text-blue-600"
                },
                {
                  title: "Dermal Sculpting",
                  desc: "Non-surgical contouring to restore volume and define your features with artistic precision.",
                  icon: Heart,
                  color: "bg-rose-50 text-rose-600"
                },
                {
                  title: "Laser Resurfacing",
                  desc: "Advanced laser technology to erase imperfections and reveal smooth, rejuvenated skin.",
                  icon: ShieldCheck,
                  color: "bg-indigo-50 text-indigo-600"
                },
                {
                  title: "Anti-Wrinkle Therapy",
                  desc: "Subtle and natural-looking treatments to soften fine lines and preserve youthful expression.",
                  icon: Clock,
                  color: "bg-emerald-50 text-emerald-600"
                },
                {
                  title: "Skin Rejuvenation",
                  desc: "Specialized chemical peels and microneedling to boost collagen and repair skin texture.",
                  icon: Sparkles,
                  color: "bg-amber-50 text-amber-600"
                },
                {
                  title: "Body Contouring",
                  desc: "Safe and effective non-invasive procedures to help you achieve your ideal body goals.",
                  icon: ChevronRight,
                  color: "bg-purple-50 text-purple-600"
                }
              ].map((service, i) => (
                <div key={i} className="group relative overflow-hidden rounded-[2rem] border bg-background p-8 hover:shadow-2xl hover:shadow-primary/10 transition-all hover:-translate-y-2 duration-500">
                  <div className={`mb-6 w-14 h-14 rounded-2xl ${service.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <service.icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-2xl font-bold mb-3 text-foreground">{service.title}</h3>
                  <p className="text-muted-foreground font-medium leading-relaxed mb-6">
                    {service.desc}
                  </p>
                  <Button variant="ghost" className="p-0 font-bold text-primary group-hover:gap-3 transition-all">
                    Learn More <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Us Section */}
        <section id="why-us" className="py-24 bg-secondary/20">
           <div className="container px-6 mx-auto">
             <div className="grid lg:grid-cols-2 gap-16 items-center">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-4 pt-12">
                     <div className="aspect-[3/4] rounded-3xl overflow-hidden relative shadow-xl">
                        {lobbyImage && <Image src={lobbyImage.imageUrl} fill alt="Lobby" className="object-cover" data-ai-hint={lobbyImage.imageHint} />}
                     </div>
                     <div className="aspect-square rounded-3xl overflow-hidden relative shadow-xl">
                        <Image src="https://picsum.photos/seed/tool/400/400" fill alt="Tools" className="object-cover" data-ai-hint="medical device" />
                     </div>
                  </div>
                  <div className="space-y-4">
                     <div className="aspect-square rounded-3xl overflow-hidden relative shadow-xl">
                        {consultImage && <Image src={consultImage.imageUrl} fill alt="Consult" className="object-cover" data-ai-hint={consultImage.imageHint} />}
                     </div>
                     <div className="aspect-[3/4] rounded-3xl overflow-hidden relative shadow-xl">
                        <Image src="https://picsum.photos/seed/product/400/600" fill alt="Products" className="object-cover" data-ai-hint="skincare products" />
                     </div>
                  </div>
                </div>
                <div className="space-y-8">
                   <div className="space-y-4">
                      <h2 className="text-4xl font-extrabold tracking-tight text-foreground">Why Ain Aesthetics?</h2>
                      <p className="text-lg text-muted-foreground font-medium">
                        We don't just treat skin; we boost confidence. Our clinic is built on the foundation of medical integrity and luxury hospitality.
                      </p>
                   </div>
                   <div className="space-y-6">
                      {[
                        { title: "Personalized Approach", desc: "No two faces are the same. We tailor every plan specifically to your anatomy and goals." },
                        { title: "Advanced Technology", desc: "We invest in the latest FDA-approved devices to ensure safety and superior results." },
                        { title: "Expert Practitioners", desc: "Our team consists of board-certified dermatologists and highly trained aesthetic specialists." },
                      ].map((item, i) => (
                        <div key={i} className="flex gap-4">
                           <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white shrink-0 mt-1">
                              <CheckCircle2 className="w-5 h-5" />
                           </div>
                           <div>
                              <h4 className="text-xl font-bold text-foreground">{item.title}</h4>
                              <p className="text-muted-foreground font-medium">{item.desc}</p>
                           </div>
                        </div>
                      ))}
                   </div>
                   <Button asChild size="lg" className="rounded-2xl h-14 px-10 font-bold">
                     <Link href="/login">Explore Our Process</Link>
                   </Button>
                </div>
             </div>
           </div>
        </section>

        {/* CTA Section */}
        <section className="py-24">
          <div className="container px-6 mx-auto">
             <div className="bg-primary rounded-[3rem] p-8 md:p-16 text-center text-primary-foreground relative overflow-hidden shadow-2xl shadow-primary/30">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />
                
                <div className="relative z-10 space-y-8 max-w-3xl mx-auto">
                   <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight">Ready to Start Your Journey to Perfection?</h2>
                   <p className="text-xl text-primary-foreground/80 font-medium">
                     Join thousands of satisfied patients who have transformed their lives with our premium aesthetic care.
                   </p>
                   <div className="flex flex-col sm:flex-row gap-4 justify-center">
                     <Button asChild size="lg" variant="secondary" className="rounded-2xl h-16 px-10 text-lg font-bold shadow-xl">
                       <Link href="/login">Book Your Appointment</Link>
                     </Button>
                     <Button asChild size="lg" variant="outline" className="rounded-2xl h-16 px-10 text-lg font-bold border-2 bg-transparent text-white border-white/30 hover:bg-white/10">
                       <Link href="tel:+9200000000">Call Us Now</Link>
                     </Button>
                   </div>
                </div>
             </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-16 bg-white">
        <div className="container px-6 mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="space-y-6 col-span-1 md:col-span-1">
              <Link className="flex items-center gap-2 group" href="/">
                <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Heart className="w-6 h-6 fill-current" />
                </div>
                <span className="text-xl font-bold tracking-tight">Ain Aesthetics</span>
              </Link>
              <p className="text-muted-foreground font-medium leading-relaxed">
                Elevating the standard of aesthetic medicine through innovation, artistry, and unparalleled care.
              </p>
            </div>
            <div>
              <h5 className="font-bold text-foreground mb-6 uppercase tracking-widest text-sm">Quick Links</h5>
              <ul className="space-y-4">
                <li><Link href="#services" className="text-muted-foreground hover:text-primary transition-colors font-medium">Services</Link></li>
                <li><Link href="#about" className="text-muted-foreground hover:text-primary transition-colors font-medium">About Us</Link></li>
                <li><Link href="/login" className="text-muted-foreground hover:text-primary transition-colors font-medium">Book Appointment</Link></li>
                <li><Link href="/login" className="text-muted-foreground hover:text-primary transition-colors font-medium">Staff Portal</Link></li>
              </ul>
            </div>
            <div>
              <h5 className="font-bold text-foreground mb-6 uppercase tracking-widest text-sm">Contact</h5>
              <ul className="space-y-4">
                <li className="text-muted-foreground font-medium">123 Aesthetic Blvd, Medical District</li>
                <li className="text-muted-foreground font-medium">Peshawar, Pakistan</li>
                <li className="text-muted-foreground font-medium">+92 300 1234567</li>
                <li className="text-muted-foreground font-medium">info@ainaesthetics.com</li>
              </ul>
            </div>
            <div>
              <h5 className="font-bold text-foreground mb-6 uppercase tracking-widest text-sm">Follow Us</h5>
              <div className="flex gap-4">
                 {[1, 2, 3].map(i => (
                   <div key={i} className="w-10 h-10 rounded-full bg-secondary hover:bg-primary hover:text-white transition-all flex items-center justify-center cursor-pointer">
                      <Sparkles className="w-5 h-5" />
                   </div>
                 ))}
              </div>
            </div>
          </div>
          <div className="pt-12 border-t flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-sm text-muted-foreground font-medium">
              © {new Date().getFullYear()} Ain Aesthetics Clinic. All rights reserved.
            </p>
            <div className="flex gap-8">
              <Link className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors" href="#">Privacy Policy</Link>
              <Link className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors" href="#">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
