
"use client"

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoginForm } from '@/components/auth/login-form';
import { useAuth } from '@/hooks/use-auth';
import { Heart } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isLoading, router]);

  if (isLoading) return null;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-white to-secondary/30 p-4">
      <div className="mb-8 animate-in fade-in slide-in-from-top-4 duration-500">
        <Link href="/" className="flex flex-col items-center gap-2">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-primary/30">
            <Heart className="w-10 h-10" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mt-2 tracking-tight">Ain Aesthetics</h1>
        </Link>
      </div>
      
      <div className="w-full flex justify-center animate-in fade-in zoom-in duration-500">
        <LoginForm />
      </div>
      
      <footer className="mt-12 text-muted-foreground text-sm font-medium text-center space-y-2">
        <p>© {new Date().getFullYear()} Ain Aesthetics Management System</p>
        <div className="flex justify-center gap-4">
          <Link href="/" className="hover:text-primary transition-colors underline underline-offset-4">Return Home</Link>
        </div>
      </footer>
    </main>
  );
}
