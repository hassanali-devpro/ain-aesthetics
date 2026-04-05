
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

  const filteredUsers = users.filter(u => 
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const handleRoleChange = (userId: string, newRole: Role) => {
    if (!isMainSuperAdmin) {
      toast({ variant: "destructive", title: "Access Denied", description: "Only the main Super Admin can change roles." });
      return;
    }
    updateDocumentNonBlocking(doc(db, 'users', userId), { role: newRole });
    toast({ title: "Role Updated", description: `User role changed to ${newRole}` });
  };

  const handleDeleteUser = (userId: string, email: string) => {
    if (!isMainSuperAdmin) return;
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
        title: "Account Not Found",
        description: "This staff member hasn't created their account yet. They must sign up first before a password reset can be issued.",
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
      let message = "Ensure the user has an active account.";
      if (error.code === 'auth/user-not-found') {
        message = "No Firebase Auth account found for this email. Ask them to sign up first.";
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

  const inviteStaff = async () => {
    if (!isMainSuperAdmin) {
      toast({ variant: "destructive", title: "Permission Denied", description: "Only the main Super Admin can authorize staff." });
      return;
    }

    if (!newAdminEmail.trim() || !newAdminEmail.includes('@')) {
      toast({ variant: "destructive", title: "Invalid Email" });
      return;
    }
    
    if (users.some(u => u.email.toLowerCase() === newAdminEmail.toLowerCase())) {
      toast({ variant: "destructive", title: "Already Exists", description: "This user is already in your directory." });
      return;
    }

    setIsInviting(true);
    try {
      const tempId = `invited-${Math.random().toString(36).substr(2, 9)}`;
      
      // 1. Create the pre-authorization record
      setDocumentNonBlocking(doc(db, 'users', tempId), {
        email: newAdminEmail,
        role: 'admin',
        id: tempId,
        isPreAuthorized: true
      }, { merge: true });

      // 2. Best-effort: Try to send the reset email immediately
      // This will only work if the account already exists in Auth, otherwise it catches gracefully
      try {
        await sendPasswordReset(newAdminEmail);
        toast({ 
          title: "Authorized & Email Sent", 
          description: `Invitation created and reset email sent to ${newAdminEmail}.` 
        });
      } catch (authError: any) {
        // Case: User doesn't exist in Firebase Auth yet
        toast({ 
          title: "Authorized Successfully", 
          description: `${newAdminEmail} can now sign up. (Note: Email sent fails if they don't have an account yet).` 
        });
      }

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
          <p className="text-sm font-medium">Role management is restricted. Only the main Super Admin can authorize new staff or change roles.</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-3 shadow-sm border-none rounded-xl overflow-hidden">
          <CardHeader className="bg-white/50 border-b">
            <CardTitle className="text-xl flex items-center gap-2">
              <UserCog className="w-5 h-5 text-primary" />
              Staff Directory
            </CardTitle>
            <CardDescription>Manage roles, monitor status, and control system access</CardDescription>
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
                    <TableHead>Actions</TableHead>
                    <TableHead className="text-right">Set Permission</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-10">Loading staff data...</TableCell></TableRow>
                  ) : filteredUsers.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-10 text-muted-foreground">No records found matching your search.</TableCell></TableRow>
                  ) : (
                    filteredUsers.map(u => (
                      <TableRow key={u.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-semibold text-sm">{u.email}</span>
                            <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-tighter">
                              {u.isPreAuthorized ? "Placeholder" : `UID: ${u.id}`}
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
                                    <AlertDialogTitle>Revoke Access?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will permanently remove the staff profile for <strong>{u.email}</strong>.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Keep Staff</AlertDialogCancel>
                                    <AlertDialogAction 
                                      onClick={() => handleDeleteUser(u.id, u.email)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      Confirm Deletion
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
                <Send className="w-5 h-5" /> Quick Invite
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Authorize a new staff member. The system will attempt to send a reset email if an account already exists.
              </p>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Staff Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="name@ainaesthetics.com" 
                    className="pl-10 rounded-xl h-11 bg-white"
                    value={newAdminEmail}
                    onChange={e => setNewAdminEmail(e.target.value)}
                    disabled={!isMainSuperAdmin}
                  />
                </div>
              </div>
              <Button onClick={inviteStaff} disabled={isInviting || !isMainSuperAdmin} className="w-full rounded-xl font-bold gap-2 shadow-lg shadow-primary/10 h-11">
                {isInviting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Authorize Staff
              </Button>
            </CardContent>
          </Card>

          <div className="p-6 rounded-2xl bg-secondary/30 border border-border space-y-3">
            <div className="flex items-center gap-2 text-foreground">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <h4 className="font-bold text-sm">Main Super Admin</h4>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              <strong>{MAIN_SUPER_ADMIN_EMAIL}</strong> is the only account authorized to manage user roles and revoke clinical access permissions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
