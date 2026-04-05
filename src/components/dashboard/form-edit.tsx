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
import { Doctor, Treatment } from '@/lib/types';
import { Plus, Trash2, Stethoscope, Scissors } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export function FormEdit({ 
  doctors = [], 
  treatments = [] 
}: { 
  doctors: Doctor[], 
  treatments: Treatment[]
}) {
  const db = useFirestore();
  const [newDoctor, setNewDoctor] = useState('');
  const [newTreatment, setNewTreatment] = useState({ name: '', cost: '' });

  const addDoctor = () => {
    if (!newDoctor.trim()) return;
    const id = Math.random().toString(36).substr(2, 9);
    // Use setDocumentNonBlocking with specific ID to align with security rules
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
    // Use setDocumentNonBlocking with specific ID to align with security rules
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
            <CardTitle>Manage Doctors</CardTitle>
            <CardDescription>Add or remove doctors from the clinic</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex gap-4">
              <div className="flex-1 space-y-2">
                <Label>Doctor Name</Label>
                <Input 
                  className="rounded-xl" 
                  value={newDoctor} 
                  onChange={e => setNewDoctor(e.target.value)}
                  placeholder="e.g. Dr. Sarah Smith" 
                />
              </div>
              <div className="flex items-end">
                <Button onClick={addDoctor} className="rounded-xl px-6 font-bold gap-2">
                  <Plus className="w-4 h-4" /> Add Doctor
                </Button>
              </div>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Doctor Name</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(doctors || []).map(doctor => (
                  <TableRow key={doctor.id}>
                    <TableCell className="font-medium">{doctor.name}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => deleteDoctor(doctor.id)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="treatments" className="space-y-4">
        <Card className="shadow-sm border-none rounded-xl overflow-hidden">
          <CardHeader>
            <CardTitle>Manage Treatments</CardTitle>
            <CardDescription>Add or remove treatments and their costs</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Treatment Name</Label>
                <Input 
                  className="rounded-xl" 
                  value={newTreatment.name}
                  onChange={e => setNewTreatment({...newTreatment, name: e.target.value})}
                  placeholder="e.g. HydraFacial" 
                />
              </div>
              <div className="space-y-2">
                <Label>Cost (PKR)</Label>
                <Input 
                  className="rounded-xl" 
                  type="number"
                  value={newTreatment.cost}
                  onChange={e => setNewTreatment({...newTreatment, cost: e.target.value})}
                  placeholder="5000" 
                />
              </div>
              <div className="flex items-end">
                <Button onClick={addTreatment} className="w-full rounded-xl px-6 font-bold gap-2">
                  <Plus className="w-4 h-4" /> Add Treatment
                </Button>
              </div>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Treatment Name</TableHead>
                  <TableHead>Standard Cost</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(treatments || []).map(treatment => (
                  <TableRow key={treatment.id}>
                    <TableCell className="font-medium">{treatment.name}</TableCell>
                    <TableCell>PKR {treatment.cost.toLocaleString()}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => deleteTreatment(treatment.id)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
