"use client"

import { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase';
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
import { toast } from '@/hooks/use-toast';
import { User, Role } from '@/lib/types';
import { UserCog, Plus, Search, ShieldCheck, Mail } from 'lucide-react';

export function UserManagement() {
  const db = useFirestore();
  const [search, setSearch] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');

  const usersQuery = useMemoFirebase(() => collection(db, 'users'), [db]);
  const { data: users = [], isLoading } = useCollection(usersQuery);

  const filteredUsers = (users as User[]).filter(u => 
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleRoleChange = (userId: string, newRole: Role) => {
    updateDocumentNonBlocking(doc(db, 'users', userId), { role: newRole });
    toast({ title: "Role Updated", description: `User role changed to ${newRole}` });
  };

  const preAuthorizeAdmin = () => {
    if (!newAdminEmail.trim() || !newAdminEmail.includes('@')) {
      toast({ variant: "destructive", title: "Invalid Email" });
      return;
    }
    
    // We create a document for the email if it doesn't exist to "pre-authorize" the admin role.
    // In a real system, the user would sign up later and this doc would be merged or checked.
    const userId = `pre-auth-${Math.random().toString(36).substr(2, 9)}`;
    setDocumentNonBlocking(doc(db, 'users', userId), {
      email: newAdminEmail,
      role: 'admin',
      id: userId,
      isPreAuthorized: true
    }, { merge: true });

    setNewAdminEmail('');
    toast({ title: "Admin Pre-authorized", description: `${newAdminEmail} will be an Admin upon registration.` });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 shadow-sm border-none rounded-xl overflow-hidden">
          <CardHeader className="bg-white/50 border-b">
            <CardTitle className="text-xl flex items-center gap-2">
              <UserCog className="w-5 h-5 text-primary" />
              Manage Staff Roles
            </CardTitle>
            <CardDescription>Assign administrative privileges to clinic personnel</CardDescription>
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

            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead>Staff Member</TableHead>
                  <TableHead>Current Role</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={3} className="text-center py-10">Loading staff...</TableCell></TableRow>
                ) : filteredUsers.length === 0 ? (
                  <TableRow><TableCell colSpan={3} className="text-center py-10 text-muted-foreground">No staff members found.</TableCell></TableRow>
                ) : (
                  filteredUsers.map(u => (
                    <TableRow key={u.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-semibold text-sm">{u.email}</span>
                          <span className="text-[10px] font-mono text-muted-foreground">{u.id}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={u.role === 'superadmin' ? 'default' : 'secondary'} className="capitalize">
                          {u.role}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Select 
                          value={u.role} 
                          onValueChange={(val) => handleRoleChange(u.id, val as Role)}
                          disabled={u.email === 'hassanali.devpro@gmail.com'} // Protect primary superadmin
                        >
                          <SelectTrigger className="w-[140px] ml-auto rounded-lg">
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
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="shadow-sm border-none rounded-xl overflow-hidden">
            <CardHeader className="bg-primary/5">
              <CardTitle className="text-lg font-bold flex items-center gap-2 text-primary">
                <Plus className="w-5 h-5" /> Pre-authorize Admin
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Add an email address to pre-assign the <strong>Admin</strong> role. When the person signs up with this email, they will automatically receive clinic access.
              </p>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Staff Email</Label>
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
            </CardContent>
          </Card>

          <div className="p-6 rounded-xl bg-accent/5 border border-accent/20 space-y-3">
            <div className="flex items-center gap-2 text-accent">
              <ShieldCheck className="w-5 h-5" />
              <h4 className="font-bold text-sm">Security Policy</h4>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed italic">
              Super Admins have full oversight of financial data and can modify the master treatment catalog. Regular Admins are restricted to booking and managing the clinical schedule.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}