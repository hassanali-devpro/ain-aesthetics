"use client"

import { useState, useMemo } from 'react';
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
import { UserCog, Plus, Search, ShieldCheck, Mail, Trash2, KeyRound, Loader2, UserCheck, UserPlus, Send, Lock } from 'lucide-react';

const MAIN_SUPER_ADMIN_EMAIL = 'hassanali.devpro@gmail.com';

export function UserManagement() {
  const db = useFirestore();
  const { user: currentUser } = useUser();
  const [search, setSearch] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [isResetting, setIsResetting] = useState<string | null>(null);
  const [isInviting, setIsInviting] = useState(false);

  const isMainSuperAdmin = currentUser?.email === MAIN_SUPER_ADMIN_EMAIL;

  const usersQuery = useMemoFirebase(() => {
    if (!currentUser) return null;
    return collection(db, 'users');
  }, [db, currentUser]);
  
  const { data: usersData, isLoading } = useCollection(usersQuery);

  const users = (usersData || []) as User[];

  // Logic to hide "Invited" placeholder if the same email has an "Active" account
  const displayUsers = useMemo(() => {
    const map = new Map<string, User>();
    
    users.forEach(u => {
      const email = u.email.toLowerCase();
      const existing = map.get(email);
      
      // Active users (not pre-authorized) always override Invited users
      if (!existing || (!u.isPreAuthorized && existing.isPreAuthorized)) {
        map.set(email, u);
      }
    });
    
    return Array.from(map.values());
  }, [users]);

  const filteredUsers = displayUsers.filter(u => 
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const handleRoleChange = (userId: string, newRole: Role) => {
    if (!isMainSuperAdmin) {
      toast({ variant: "destructive", title: "Access Denied" });
      return;
    }
    updateDocumentNonBlocking(doc(db, 'users', userId), { role: newRole });
    toast({ title: "Role Updated" });
  };

  const handleDeleteUser = (userId: string, email: string) => {
    if (!isMainSuperAdmin) return;
    deleteDocumentNonBlocking(doc(db, 'users', userId));
    toast({ title: "Staff Profile Removed" });
  };

  const handlePasswordReset = async (email: string, isPreAuthorized: boolean) => {
    if (isPreAuthorized) {
      toast({
        variant: "destructive",
        title: "Account Not Active",
        description: "Invite must be accepted first. Staff must sign up to activate.",
      });
      return;
    }

    setIsResetting(email);
    try {
      await sendPasswordReset(email);
      toast({ title: "Reset Email Sent", description: `Link sent to ${email}` });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Failed", description: "Account must be registered first." });
    } finally {
      setIsResetting(null);
    }
  };

  const inviteStaff = async () => {
    if (!isMainSuperAdmin) {
      toast({ variant: "destructive", title: "Permission Denied" });
      return;
    }

    if (!newAdminEmail.trim() || !newAdminEmail.includes('@')) {
      toast({ variant: "destructive", title: "Invalid Email" });
      return;
    }
    
    if (users.some(u => u.email.toLowerCase() === newAdminEmail.toLowerCase())) {
      toast({ variant: "destructive", title: "Already Exists" });
      return;
    }

    setIsInviting(true);
    try {
      const tempId = `invited-${Math.random().toString(36).substr(2, 9)}`;
      setDocumentNonBlocking(doc(db, 'users', tempId), {
        email: newAdminEmail,
        role: 'admin',
        id: tempId,
        isPreAuthorized: true
      }, { merge: true });

      toast({ 
        title: "Staff Invited", 
        description: `${newAdminEmail} can now register to access the clinic.` 
      });

      setNewAdminEmail('');
    } finally {
      setIsInviting(false);
    }
  };

  return (
    <div className="space-y-6">
      {!isMainSuperAdmin && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-3 text-amber-800 animate-in fade-in slide-in-from-top-2">
          <Lock className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">Restricted: Only the main Super Admin can manage staff roles or invites.</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-3 shadow-sm border-none rounded-xl overflow-hidden">
          <CardHeader className="bg-white/50 border-b">
            <CardTitle className="text-xl flex items-center gap-2">
              <UserCog className="w-5 h-5 text-primary" />
              Staff Directory
            </CardTitle>
            <CardDescription>Monitor staff status and clinical permissions</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="mb-6 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                placeholder="Search staff..." 
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all"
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
                    <TableHead>Actions</TableHead>
                    <TableHead className="text-right">Permission</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-10">Syncing directory...</TableCell></TableRow>
                  ) : filteredUsers.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-10 text-muted-foreground italic">No staff records found.</TableCell></TableRow>
                  ) : (
                    filteredUsers.map(u => (
                      <TableRow key={u.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-semibold text-sm">{u.email}</span>
                            <span className="text-[10px] font-mono text-muted-foreground tracking-tighter">
                              {u.isPreAuthorized ? "PENDING ACTIVATION" : `ID: ${u.id.slice(0, 8)}...`}
                            </span>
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
                            >
                              {isResetting === u.email ? <Loader2 className="w-3 h-3 animate-spin" /> : <KeyRound className="w-3 h-3 text-muted-foreground" />}
                              Reset
                            </Button>
                            
                            {u.email !== MAIN_SUPER_ADMIN_EMAIL && isMainSuperAdmin && (
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/5">
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Remove Staff?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will revoke all clinical access for <strong>{u.email}</strong>.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction 
                                      onClick={() => handleDeleteUser(u.id, u.email)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      Confirm Removal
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
                            disabled={!isMainSuperAdmin || u.email === MAIN_SUPER_ADMIN_EMAIL}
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
          <Card className={`shadow-sm border-none rounded-xl overflow-hidden border-primary/20 bg-primary/5 ${!isMainSuperAdmin ? 'opacity-60 grayscale' : ''}`}>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-bold flex items-center gap-2 text-primary">
                <Send className="w-5 h-5" /> Authorize Staff
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Add a work email to the clinic directory. They will be granted Admin access automatically upon signup.
              </p>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="doctor@ainaesthetics.com" 
                    className="pl-10 rounded-xl h-11 bg-white"
                    value={newAdminEmail}
                    onChange={e => setNewAdminEmail(e.target.value)}
                    disabled={!isMainSuperAdmin}
                  />
                </div>
              </div>
              <Button onClick={inviteStaff} disabled={isInviting || !isMainSuperAdmin} className="w-full rounded-xl font-bold gap-2 shadow-lg shadow-primary/10 h-11">
                {isInviting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Authorize Email
              </Button>
            </CardContent>
          </Card>

          <div className="p-6 rounded-2xl bg-secondary/30 border border-border space-y-3">
            <div className="flex items-center gap-2 text-foreground">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <h4 className="font-bold text-sm">Security Policy</h4>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              New personnel must register an account to activate their authorization. Once registered, their status will switch from "Invited" to "Active."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}