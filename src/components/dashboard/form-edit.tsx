"use client"

import { useState } from 'react';
import { useFirestore, setDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Doctor, Treatment, Role } from '@/lib/types';
import { Plus, Trash2, Stethoscope, Scissors, Lock } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export function FormEdit({ 
  doctors = [], 
  treatments = [],
  userRole
}: { 
  doctors: Doctor[], 
  treatments: Treatment[],
  userRole: Role
}) {
  const db = useFirestore();
  const [newDoctor, setNewDoctor] = useState('');
  const [newTreatment, setNewTreatment] = useState({ name: '', cost: '' });

  const isSuperAdmin = userRole === 'superadmin';

  const addDoctor = () => {
    if (!newDoctor.trim()) return;
    const id = Math.random().toString(36).substr(2, 9);
    setDocumentNonBlocking(doc(db, 'doctors', id), { id, name: newDoctor }, { merge: true });
    setNewDoctor('');
    toast({ title: "Doctor added" });
  };

  const deleteDoctor = (id: string) => {
    deleteDocumentNonBlocking(doc(db, 'doctors', id));
    toast({ title: "Doctor deleted" });
  };

  const addTreatment = () => {
    if (!newTreatment.name.trim() || !newTreatment.cost) return;
    const id = Math.random().toString(36).substr(2, 9);
    setDocumentNonBlocking(doc(db, 'treatments', id), { 
      id, 
      name: newTreatment.name, 
      cost: parseFloat(newTreatment.cost) 
    }, { merge: true });
    setNewTreatment({ name: '', cost: '' });
    toast({ title: "Treatment added" });
  };

  const deleteTreatment = (id: string) => {
    deleteDocumentNonBlocking(doc(db, 'treatments', id));
    toast({ title: "Treatment deleted" });
  };

  return (
    <div className="space-y-6">
      {!isSuperAdmin && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-3 text-amber-800">
          <Lock className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">You have view-only access to master data. Only Super Admins can modify doctors and treatments.</p>
        </div>
      )}

      <Tabs defaultValue="doctors" className="space-y-6">
        <div className="flex justify-center">
          <TabsList className="bg-secondary p-1 rounded-xl">
            <TabsTrigger value="doctors" className="rounded-lg data-[state=active]:shadow-sm">
              <Stethoscope className="w-4 h-4 mr-2" /> Doctors
            </TabsTrigger>
            <TabsTrigger value="treatments" className="rounded-lg data-[state=active]:shadow-sm">
              <Scissors className="w-4 h-4 mr-2" /> Treatments
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="doctors" className="space-y-4">
          <Card className="shadow-sm border-none rounded-xl overflow-hidden">
            <CardHeader>
              <CardTitle>Clinic Doctors</CardTitle>
              <CardDescription>Available medical practitioners</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {isSuperAdmin && (
                <div className="flex gap-4 p-4 bg-muted/30 rounded-xl border border-dashed">
                  <div className="flex-1 space-y-2">
                    <Label>Doctor Name</Label>
                    <Input 
                      className="rounded-xl h-11" 
                      value={newDoctor} 
                      onChange={e => setNewDoctor(e.target.value)}
                      placeholder="e.g. Dr. Sarah Smith" 
                    />
                  </div>
                  <div className="flex items-end">
                    <Button onClick={addDoctor} className="rounded-xl h-11 px-6 font-bold gap-2">
                      <Plus className="w-4 h-4" /> Add Doctor
                    </Button>
                  </div>
                </div>
              )}

              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead>Doctor Name</TableHead>
                    {isSuperAdmin && <TableHead className="text-right">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {doctors.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={2} className="text-center py-10 text-muted-foreground italic">No doctors found.</TableCell>
                    </TableRow>
                  ) : (
                    doctors.map(doctor => (
                      <TableRow key={doctor.id}>
                        <TableCell className="font-medium">{doctor.name}</TableCell>
                        {isSuperAdmin && (
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" onClick={() => deleteDoctor(doctor.id)}>
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </TableCell>
                        )}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="treatments" className="space-y-4">
          <Card className="shadow-sm border-none rounded-xl overflow-hidden">
            <CardHeader>
              <CardTitle>Available Treatments</CardTitle>
              <CardDescription>Service catalog and pricing</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {isSuperAdmin && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/30 rounded-xl border border-dashed">
                  <div className="space-y-2">
                    <Label>Treatment Name</Label>
                    <Input 
                      className="rounded-xl h-11" 
                      value={newTreatment.name}
                      onChange={e => setNewTreatment({...newTreatment, name: e.target.value})}
                      placeholder="e.g. HydraFacial" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Cost (PKR)</Label>
                    <Input 
                      className="rounded-xl h-11" 
                      type="number"
                      value={newTreatment.cost}
                      onChange={e => setNewTreatment({...newTreatment, cost: e.target.value})}
                      placeholder="5000" 
                    />
                  </div>
                  <div className="flex items-end">
                    <Button onClick={addTreatment} className="w-full h-11 rounded-xl px-6 font-bold gap-2">
                      <Plus className="w-4 h-4" /> Add Treatment
                    </Button>
                  </div>
                </div>
              )}

              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead>Treatment Name</TableHead>
                    <TableHead>Standard Cost</TableHead>
                    {isSuperAdmin && <TableHead className="text-right">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {treatments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-10 text-muted-foreground italic">No treatments found.</TableCell>
                    </TableRow>
                  ) : (
                    treatments.map(treatment => (
                      <TableRow key={treatment.id}>
                        <TableCell className="font-medium">{treatment.name}</TableCell>
                        <TableCell className="font-mono">PKR {treatment.cost.toLocaleString()}</TableCell>
                        {isSuperAdmin && (
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" onClick={() => deleteTreatment(treatment.id)}>
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </TableCell>
                        )}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}