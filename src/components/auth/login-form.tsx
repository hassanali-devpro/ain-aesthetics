
"use client"

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { Loader2, KeyRound, Mail } from 'lucide-react';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const getFriendlyErrorMessage = (error: any) => {
    const code = error.code || error.message || "";
    
    if (code.includes('auth/invalid-email')) return "Please enter a valid work email address.";
    if (code.includes('auth/user-disabled')) return "This account has been disabled. Please contact the administrator.";
    if (code.includes('auth/wrong-password')) return "Incorrect password. Please try again.";
    if (code.includes('auth/invalid-credential')) return "Invalid email or password.";
    if (code.includes('auth/weak-password')) return "Password is too weak. Please use at least 6 characters.";
    if (code.includes('auth/email-already-in-use')) return "This email is already registered. Try logging in with your password.";
    if (code.includes('auth/too-many-requests')) return "Too many failed attempts. Access has been temporarily restricted for security.";
    if (code.includes('auth/operation-not-allowed')) return "Email/Password sign-in is not enabled for this portal.";
    
    return "Authentication failed. Please verify your credentials or contact clinic IT.";
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    
    try {
      await login(email, password);
      toast({
        title: "Logged in successfully",
        description: `Welcome back to your workspace!`,
      });
      router.push('/dashboard');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: getFriendlyErrorMessage(error),
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <Card className="w-full max-w-md shadow-2xl border-none rounded-3xl overflow-hidden">
      <CardHeader className="space-y-2 text-center bg-white pb-8 pt-10">
        <CardTitle className="text-3xl font-bold text-foreground">Clinic Portal</CardTitle>
        <CardDescription className="text-base text-muted-foreground font-medium">
          Enter your professional credentials to access the clinic dashboard
        </CardDescription>
      </CardHeader>
      <CardContent className="px-8 pb-10">
        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-semibold ml-1">Work Email</Label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                id="email" 
                type="email" 
                placeholder="doctor@ainaesthetics.com" 
                className="rounded-xl h-12 pl-12 bg-secondary/50 border-transparent focus:bg-white focus:border-primary transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm font-semibold ml-1">Security Password</Label>
            <div className="relative">
              <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                id="password" 
                type="password" 
                placeholder="••••••••"
                className="rounded-xl h-12 pl-12 bg-secondary/50 border-transparent focus:bg-white focus:border-primary transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>
          </div>
          <Button 
            type="submit" 
            className="w-full rounded-xl mt-4 font-bold h-12 text-lg shadow-lg shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.99]"
            disabled={isLoggingIn}
          >
            {isLoggingIn ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" /> Authenticating...
              </span>
            ) : "Access Dashboard"}
          </Button>
          <div className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/10">
            <p className="text-xs text-center text-primary/80 font-medium italic">
              Access is restricted to authorized clinic personnel only. Roles are assigned automatically based on verified credentials.
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
