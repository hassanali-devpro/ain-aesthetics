
"use client"

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { 
  Heart, 
  ShieldCheck, 
  Clock, 
  ArrowRight, 
  Lock, 
  Users,
  LayoutDashboard,
  ClipboardList,
  Sparkles,
  Stethoscope
} from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function StaffLandingPage() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-clinic');
  const lobbyImage = PlaceHolderImages.find(img => img.id === 'clinic-lobby');
  const clinicalImage = PlaceHolderImages.find(img => img.id === 'doctor-consultation');

  return (
    <div className="flex flex-col min-h-screen bg-background selection:bg-primary/20">
      {/* Navigation */}
      <header className="px-6 lg:px-12 h-20 flex items-center border-b bg-white/70 backdrop-blur-xl sticky top-0 z-50">
        <Link className="flex items-center justify-center gap-2 group" href="/">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg">
            <Heart className="w-6 h-6 fill-current" />
          </div>
          <span className="text-xl font-bold tracking-tight text-foreground">Ain Aesthetics</span>
        </Link>
        <div className="ml-auto">
          <Button asChild variant="default" className="rounded-xl font-bold px-6 shadow-md shadow-primary/10">
            <Link href="/login">Staff Login</Link>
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
                    <Lock className="w-4 h-4" />
                    Internal Operations Portal
                  </div>
                  <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tighter text-foreground leading-[1.1]">
                    Hospital Management <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Simplified.</span>
                  </h1>
                  <p className="max-w-[540px] text-muted-foreground text-lg md:text-xl font-medium leading-relaxed">
                    The central hub for Ain Aesthetics personnel. Manage appointments, patient history, and clinical finances with surgical precision and modern efficiency.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button asChild size="lg" className="rounded-2xl px-8 h-16 text-lg font-bold gap-3 shadow-xl shadow-primary/25 hover:shadow-primary/40 transition-all hover:-translate-y-1">
                    <Link href="/login">
                      Access Hospital Portal <ArrowRight className="w-5 h-5" />
                    </Link>
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-6 pt-8 border-t border-border/50">
                   <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-primary">
                        <ShieldCheck className="w-5 h-5" />
                     </div>
                     <p className="text-sm font-bold text-foreground">Secure Access</p>
                   </div>
                   <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-primary">
                        <Clock className="w-5 h-5" />
                     </div>
                     <p className="text-sm font-bold text-foreground">Real-time Updates</p>
                   </div>
                </div>
              </div>
              <div className="relative aspect-[4/5] lg:aspect-square animate-in fade-in slide-in-from-right-8 duration-1000">
                <div className="absolute -inset-4 bg-gradient-to-tr from-primary/20 to-accent/20 rounded-[3rem] blur-2xl -z-10" />
                {heroImage && (
                  <div className="h-full w-full rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-white relative">
                    <Image
                      alt="Modern Hospital"
                      className="object-cover hover:scale-105 transition-transform duration-700"
                      fill
                      src={heroImage.imageUrl}
                      data-ai-hint="hospital building"
                      priority
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Portal Features */}
        <section className="w-full py-24 bg-white relative">
          <div className="container px-6 mx-auto">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
              <div className="space-y-2">
                <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl text-foreground">System Capabilities</h2>
                <div className="h-1.5 w-24 bg-primary mx-auto rounded-full" />
                <p className="max-w-[700px] text-muted-foreground text-lg font-medium pt-4">
                  Empowering our team with high-performance tools for exceptional patient care.
                </p>
              </div>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  title: "Appointment Engine",
                  desc: "Streamlined booking flow with integrated notification systems for hospital patients.",
                  icon: ClipboardList,
                  color: "bg-blue-50 text-blue-600"
                },
                {
                  title: "Clinical AI Assistant",
                  desc: "Leverage Gemini AI to analyze hospital medical histories and suggest diagnostic questions.",
                  icon: Sparkles,
                  color: "bg-purple-50 text-purple-600"
                },
                {
                  title: "Financial Oversight",
                  desc: "Super Admin dashboard for revenue tracking and performance analytics.",
                  icon: LayoutDashboard,
                  color: "bg-emerald-50 text-emerald-700"
                },
                {
                  title: "Role-Based Security",
                  desc: "Granular access control ensuring data privacy and operational integrity.",
                  icon: Lock,
                  color: "bg-amber-50 text-amber-600"
                },
                {
                  title: "Hospital Staff Collaboration",
                  desc: "Centralized database for doctors, treatments, and patient record management.",
                  icon: Users,
                  color: "bg-indigo-50 text-indigo-600"
                },
                {
                  title: "Cloud Infrastructure",
                  desc: "Reliable, real-time data synchronization powered by Firebase Cloud Technology.",
                  icon: ShieldCheck,
                  color: "bg-rose-50 text-rose-600"
                }
              ].map((feature, i) => (
                <div key={i} className="group relative overflow-hidden rounded-[2rem] border bg-background p-8 hover:shadow-2xl hover:shadow-primary/10 transition-all hover:-translate-y-2 duration-500">
                  <div className={`mb-6 w-14 h-14 rounded-2xl ${feature.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <feature.icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-2xl font-bold mb-3 text-foreground">{feature.title}</h3>
                  <p className="text-muted-foreground font-medium leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Clinical Environment Section */}
        <section className="w-full py-24 bg-white overflow-hidden">
          <div className="container px-6 mx-auto">
            <div className="flex flex-col lg:flex-row items-center gap-16">
              <div className="lg:w-1/2 space-y-8 animate-in fade-in slide-in-from-left-8 duration-1000">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 text-primary font-bold tracking-wider uppercase text-sm">
                    <Stethoscope className="w-5 h-5" /> Professional Excellence
                  </div>
                  <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground">
                    A Medical Environment Built for Your Success
                  </h2>
                  <p className="text-lg text-muted-foreground font-medium leading-relaxed">
                    We provide our medical practitioners with the tools and space needed to deliver world-class clinical treatments. Our portal bridges the gap between patient needs and medical precision.
                  </p>
                </div>
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center shrink-0">
                      <Sparkles className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg">Integrated Diagnostics</h4>
                      <p className="text-muted-foreground">Seamless access to patient history and AI-driven diagnostic assistance.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-accent/5 flex items-center justify-center shrink-0">
                      <Users className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg">Patient-Centric Care</h4>
                      <p className="text-muted-foreground">Focus more on results and less on paperwork with our optimized hospital workflows.</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="lg:w-1/2 relative">
                <div className="absolute -inset-4 bg-primary/10 rounded-[3rem] blur-3xl -z-10" />
                {clinicalImage && (
                  <div className="rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white aspect-[4/3] relative">
                    <Image
                      src={clinicalImage.imageUrl}
                      alt="Hospital Consultation"
                      fill
                      className="object-cover"
                      data-ai-hint="hospital doctor"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Security & Efficiency Section */}
        <section className="py-24 bg-secondary/20">
           <div className="container px-6 mx-auto">
             <div className="grid lg:grid-cols-2 gap-16 items-center">
                <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
                   {lobbyImage && (
                     <Image 
                       src={lobbyImage.imageUrl} 
                       fill 
                       alt="Hospital Lobby" 
                       className="object-cover" 
                       data-ai-hint="hospital lobby"
                     />
                   )}
                </div>
                <div className="space-y-8">
                   <div className="space-y-4">
                      <h2 className="text-4xl font-extrabold tracking-tight text-foreground">Built for Performance</h2>
                      <p className="text-lg text-muted-foreground font-medium">
                        Our hospital management portal is designed to reduce administrative overhead, allowing medical staff to focus on what matters most: patient outcomes.
                      </p>
                   </div>
                   <div className="space-y-4">
                      <div className="flex gap-4 p-4 rounded-2xl bg-white border border-border shadow-sm">
                         <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                            <Lock className="w-5 h-5" />
                         </div>
                         <div>
                            <h4 className="font-bold">Enterprise Security</h4>
                            <p className="text-sm text-muted-foreground">End-to-end encryption for all sensitive hospital records.</p>
                         </div>
                      </div>
                      <div className="flex gap-4 p-4 rounded-2xl bg-white border border-border shadow-sm">
                         <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                            <Sparkles className="w-5 h-5" />
                         </div>
                         <div>
                            <h4 className="font-bold">AI Integration</h4>
                            <p className="text-sm text-muted-foreground">Smart suggestions powered by Google Gemini AI.</p>
                         </div>
                      </div>
                   </div>
                </div>
             </div>
           </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-12 bg-white">
        <div className="container px-6 mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white">
                <Heart className="w-5 h-5 fill-current" />
              </div>
              <span className="font-bold text-foreground">Ain Aesthetics System</span>
            </div>
            <p className="text-sm text-muted-foreground font-medium text-center">
              © {new Date().getFullYear()} Hospital Operations Portal. Authorized access only.
            </p>
            <div className="flex gap-8 items-center">
              <Link className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors" href="/login">Staff Login</Link>
              <span className="text-sm font-medium text-muted-foreground">
                Powered by <Link className="hover:text-primary transition-colors underline underline-offset-4 font-bold" href="https://asfahanarif.vercel.app" target="_blank" rel="noopener noreferrer">AxN</Link>
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
