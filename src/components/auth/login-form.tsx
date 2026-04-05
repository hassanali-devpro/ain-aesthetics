
"use client"

import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { Loader2, KeyRound, Mail, UserPlus, LogIn } from 'lucide-react';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const { login, register } = useAuth();

  const getFriendlyErrorMessage = (error: any) => {
    const code = error.code || error.message || "";
    
    if (code.includes('auth/not-authorized')) return "You have not been authorized to join this clinic yet. Please contact the administrator.";
    if (code.includes('auth/invalid-email')) return "Please enter a valid work email address.";
    if (code.includes('auth/user-disabled')) return "This account has been disabled. Please contact the administrator.";
    if (code.includes('auth/user-not-found')) return "No account found with this email. Please register if you have been invited.";
    if (code.includes('auth/wrong-password')) return "Incorrect password. Please try again.";
    if (code.includes('auth/invalid-credential')) return "Invalid email or password.";
    if (code.includes('auth/weak-password')) return "Password is too weak. Please use at least 6 characters.";
    if (code.includes('auth/email-already-in-use')) return "This email is already registered. Try logging in instead.";
    if (code.includes('auth/too-many-requests')) return "Too many failed attempts. Access has been temporarily restricted for security.";
    
    return "Authentication failed. Please verify your credentials or contact clinic IT.";
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthLoading(true);
    
    try {
      if (isRegistering) {
        await register(email, password);
        toast({
          title: "Registration Successful",
          description: "Your staff profile has been activated.",
        });
      } else {
        await login(email, password);
        // We don't router.push here anymore. 
        // LoginPage's useEffect will handle it once the user state is hydrated.
        toast({
          title: "Authenticating...",
          description: "Verifying your clinical credentials.",
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: isRegistering ? "Registration Failed" : "Access Denied",
        description: getFriendlyErrorMessage(error),
      });
      setIsAuthLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md shadow-2xl border-none rounded-3xl overflow-hidden">
      <CardHeader className="space-y-2 text-center bg-white pb-8 pt-10">
        <CardTitle className="text-3xl font-bold text-foreground">
          {isRegistering ? "Staff Registration" : "Clinic Portal"}
        </CardTitle>
        <CardDescription className="text-base text-muted-foreground font-medium">
          {isRegistering 
            ? "Activate your clinical workspace credentials" 
            : "Enter your professional credentials to access the dashboard"
          }
        </CardDescription>
      </CardHeader>
      <CardContent className="px-8 pb-10">
        <form onSubmit={handleAuth} className="space-y-5">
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
            disabled={isAuthLoading}
          >
            {isAuthLoading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" /> Processing...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                {isRegistering ? <UserPlus className="w-5 h-5" /> : <LogIn className="w-5 h-5" />}
                {isRegistering ? "Register Profile" : "Access Dashboard"}
              </span>
            )}
          </Button>

          <div className="pt-4 flex justify-center">
            <Button 
              type="button" 
              variant="link" 
              className="text-primary font-bold"
              onClick={() => setIsRegistering(!isRegistering)}
            >
              {isRegistering ? "Already have an account? Login" : "New staff member? Register here"}
            </Button>
          </div>

          <div className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/10">
            <p className="text-[11px] text-center text-primary/80 font-bold uppercase tracking-widest leading-relaxed">
              Restricted Access
            </p>
            <p className="text-[10px] text-center text-muted-foreground mt-1 font-medium">
              Access is restricted to authorized personnel. Registration requires a pre-authorized email invitation from the clinic administrator.
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
