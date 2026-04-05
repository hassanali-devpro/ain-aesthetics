"use client"

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoginForm } from '@/components/auth/login-form';
import { useAuth } from '@/hooks/use-auth';

export default function Home() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isLoading, router]);

  if (isLoading) return null;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="w-full flex justify-center animate-in fade-in zoom-in duration-500">
        <LoginForm />
      </div>
      <footer className="mt-8 text-muted-foreground text-sm font-medium">
        © {new Date().getFullYear()} Ain-Aesthetics. Powered by AI Care.
      </footer>
    </main>
  );
}
