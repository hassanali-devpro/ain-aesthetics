
"use client"

import { useState } from 'react';
import { 
  useFirestore, 
  useCollection, 
  useMemoFirebase, 
  updateDocumentNonBlocking, 
  setDocumentNonBlocking,
  deleteDocumentNonBlocking,
  sendPasswordReset,
  useUser
} from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from '@/components/ui/alert-dialog';
import { toast } from '@/hooks/use-toast';
import { User, Role } from '@/lib/types';
import { UserCog, Plus, Search, ShieldCheck, Mail, Trash2, KeyRound, Loader2, UserCheck, UserPlus } from 'lucide-react';

export function UserManagement() {
  const db = useFirestore();
  const { user: currentUser } = useUser();
  const [search, setSearch] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [isResetting, setIsResetting] = useState<string | null>(null);

  const usersQuery = useMemoFirebase(() => {
    if (!currentUser) return null;
    return collection(db, 'users');
  }, [db, currentUser]);
  
  const { data: usersData, isLoading } = useCollection(usersQuery);

  const users = (usersData || []) as User[];

  const filteredUsers = users.filter(u => 
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const handleRoleChange = (userId: string, newRole: Role) => {
    updateDocumentNonBlocking(doc(db, 'users', userId), { role: newRole });
    toast({ title: "Role Updated", description: `User role changed to ${newRole}` });
  };

  const handleDeleteUser = (userId: string, email: string) => {
    deleteDocumentNonBlocking(doc(db, 'users', userId));
    toast({ 
      title: "Staff Member Deleted", 
      description: `Access profile for ${email} has been removed.` 
    });
  };

  const handlePasswordReset = async (email: string, isPreAuthorized: boolean) => {
    if (isPreAuthorized) {
      toast({
        variant: "destructive",
        title: "User Not Registered",
        description: "This staff member has been invited but hasn't created an account yet. They must sign up first before their password can be reset.",
      });
      return;
    }

    setIsResetting(email);
    try {
      await sendPasswordReset(email);
      toast({ 
        title: "Reset Email Sent", 
        description: `A password reset link has been sent to ${email}.` 
      });
    } catch (error: any) {
      console.error("Reset error:", error);
      let message = "Ensure the user has an active account.";
      if (error.code === 'auth/user-not-found') {
        message = "No account found for this email. Ask them to sign up first.";
      }
      toast({ 
        variant: "destructive", 
        title: "Reset Failed", 
        description: error.message || message 
      });
    } finally {
      setIsResetting(null);
    }
  };

  const preAuthorizeAdmin = () => {
    if (!newAdminEmail.trim() || !newAdminEmail.includes('@')) {
      toast({ variant: "destructive", title: "Invalid Email" });
      return;
    }
    
    // Check if user already exists
    if (users.some(u => u.email.toLowerCase() === newAdminEmail.toLowerCase())) {
      toast({ variant: "destructive", title: "Already Exists", description: "This user is already in the system." });
      return;
    }

    const userId = `pre-auth-${Math.random().toString(36).substr(2, 9)}`;
    setDocumentNonBlocking(doc(db, 'users', userId), {
      email: newAdminEmail,
      role: 'admin',
      id: userId,
      isPreAuthorized: true
    }, { merge: true });

    setNewAdminEmail('');
    toast({ 
      title: "Admin Pre-authorized", 
      description: `${newAdminEmail} will be an Admin upon their first registration.` 
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-3 shadow-sm border-none rounded-xl overflow-hidden">
          <CardHeader className="bg-white/50 border-b">
            <CardTitle className="text-xl flex items-center gap-2">
              <UserCog className="w-5 h-5 text-primary" />
              Staff Directory
            </CardTitle>
            <CardDescription>Manage roles, reset credentials, or remove staff access</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="mb-6 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search staff by email..." 
                className="pl-10 rounded-xl"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead>Staff Member</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Account Actions</TableHead>
                    <TableHead className="text-right">Manage Role</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-10">Loading staff...</TableCell></TableRow>
                  ) : filteredUsers.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-10 text-muted-foreground">No staff members found.</TableCell></TableRow>
                  ) : (
                    filteredUsers.map(u => (
                      <TableRow key={u.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-semibold text-sm">{u.email}</span>
                            <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-tighter">UID: {u.id}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {u.isPreAuthorized ? (
                            <Badge variant="outline" className="gap-1 px-2 py-0.5 border-amber-200 text-amber-700 bg-amber-50">
                              <UserPlus className="w-3 h-3" /> Invited
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="gap-1 px-2 py-0.5 border-green-200 text-green-700 bg-green-50">
                              <UserCheck className="w-3 h-3" /> Active
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={u.role === 'superadmin' ? 'default' : 'secondary'} className="capitalize">
                            {u.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-8 px-2 text-xs gap-2"
                              onClick={() => handlePasswordReset(u.email, !!u.isPreAuthorized)}
                              disabled={isResetting === u.email}
                              title={u.isPreAuthorized ? "Cannot reset until user signs up" : "Send reset link"}
                            >
                              {isResetting === u.email ? <Loader2 className="w-3 h-3 animate-spin" /> : <KeyRound className="w-3 h-3 text-muted-foreground" />}
                              Reset Password
                            </Button>
                            
                            {u.email !== 'hassanali.devpro@gmail.com' && (
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/5">
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Remove Staff Member?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will delete the access profile for <strong>{u.email}</strong>. They will no longer be able to access the dashboard.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction 
                                      onClick={() => handleDeleteUser(u.id, u.email)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      Delete Profile
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Select 
                            value={u.role} 
                            onValueChange={(val) => handleRoleChange(u.id, val as Role)}
                            disabled={u.email === 'hassanali.devpro@gmail.com'}
                          >
                            <SelectTrigger className="w-[140px] ml-auto rounded-lg h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="superadmin">Super Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="shadow-sm border-none rounded-xl overflow-hidden">
            <CardHeader className="bg-primary/5">
              <CardTitle className="text-lg font-bold flex items-center gap-2 text-primary">
                <Plus className="w-5 h-5" /> Invite Staff
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Add an email to pre-assign the <strong>Admin</strong> role. 
              </p>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Work Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="staff@ainaesthetics.com" 
                    className="pl-10 rounded-xl"
                    value={newAdminEmail}
                    onChange={e => setNewAdminEmail(e.target.value)}
                  />
                </div>
              </div>
              <Button onClick={preAuthorizeAdmin} className="w-full rounded-xl font-bold gap-2 shadow-lg shadow-primary/10">
                Grant Pre-Authorization
              </Button>
              <div className="p-3 rounded-lg bg-muted/50 border text-[10px] text-muted-foreground leading-tight italic">
                Note: After pre-authorization, the user must register with this exact email to receive Admin permissions. Password reset only works for active accounts.
              </div>
            </CardContent>
          </Card>

          <div className="p-6 rounded-xl bg-accent/5 border border-accent/20 space-y-3">
            <div className="flex items-center gap-2 text-accent">
              <ShieldCheck className="w-5 h-5" />
              <h4 className="font-bold text-sm">Security Policy</h4>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed italic">
              Super Admins can manage the entire staff roster and financial data. Deleting a profile removes Firestore access immediately.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
