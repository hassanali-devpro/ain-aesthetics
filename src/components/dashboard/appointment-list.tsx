"use client"

import { useState } from 'react';
import { useFirestore, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Appointment, Doctor, Treatment } from '@/lib/types';
import { Search, Filter, Edit, Trash2, CheckCircle, Printer, ArrowUpDown } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { toast } from '@/hooks/use-toast';

export function AppointmentList({ 
  appointments = [], 
  doctors = [],
  treatments = [],
  onDelete, 
  onMarkDone 
}: { 
  appointments: Appointment[], 
  doctors: Doctor[],
  treatments: Treatment[],
  onDelete: (id: string) => void,
  onMarkDone: (id: string) => void
}) {
  const db = useFirestore();
  const [filter, setFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);

  const filteredAppointments = (appointments || [])
    .filter(app => {
      const searchStr = `${app.patientName} ${app.phone} ${app.doctorName} ${app.treatmentName} ${app.id}`.toLowerCase();
      const matchesSearch = searchStr.includes(filter.toLowerCase());
      const matchesDate = !dateFilter || app.dateTime.includes(dateFilter);
      return matchesSearch && matchesDate;
    })
    .sort((a, b) => {
      const timeA = new Date(a.createdAt || 0).getTime();
      const timeB = new Date(b.createdAt || 0).getTime();
      return sortOrder === 'newest' ? timeB - timeA : timeA - timeB;
    });

  const handlePrint = (app: Appointment) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>Receipt - ${app.id}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #333; }
            .header { text-align: center; border-bottom: 2px solid #eee; padding-bottom: 20px; }
            .details { margin-top: 30px; }
            .row { display: flex; justify-content: space-between; margin-bottom: 12px; }
            .label { color: #666; font-weight: 500; }
            .value { font-weight: 600; }
            .discount { color: #e11d48; }
            .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #777; border-top: 1px solid #eee; padding-top: 20px; }
            .total { font-size: 22px; font-weight: 800; margin-top: 24px; border-top: 2px solid #333; padding-top: 12px; color: #000; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 style="margin: 0; color: #7c3aed;">Ain-Aesthetics</h1>
            <p style="margin: 5px 0 0; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; font-size: 12px; color: #666;">Official Medical Receipt</p>
          </div>
          <div class="details">
            <div class="row"><span class="label">Appointment ID:</span> <span class="value">${app.id}</span></div>
            <div class="row"><span class="label">Patient Name:</span> <span class="value">${app.patientName}</span></div>
            <div class="row"><span class="label">Doctor:</span> <span class="value">${app.doctorName}</span></div>
            <div class="row"><span class="label">Treatment:</span> <span class="value">${app.treatmentName}</span></div>
            <div class="row"><span class="label">Date & Time:</span> <span class="value">${app.dateTime}</span></div>
            <div class="row" style="margin-top: 20px; border-top: 1px dashed #eee; padding-top: 10px;">
              <span class="label">Treatment Cost:</span> <span class="value">PKR ${app.treatmentCost.toLocaleString()}</span>
            </div>
            <div class="row">
              <span class="label">Discount:</span> <span class="value discount">-PKR ${app.discount.toLocaleString()}</span>
            </div>
            <div class="total">
              <div class="row"><span>Final Payable:</span> <span>PKR ${app.finalCost.toLocaleString()}</span></div>
            </div>
          </div>
          <div class="footer">
            <p>This is a computer-generated receipt. No signature required.</p>
            <p style="margin-top: 10px;">Thank you for choosing Ain-Aesthetics for your wellness journey.</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const handleUpdate = () => {
    if (!editingAppointment) return;
    
    const treatment = treatments.find(t => t.id === editingAppointment.treatmentId);
    const doctor = doctors.find(d => d.id === editingAppointment.doctorId);
    
    const finalData = {
      ...editingAppointment,
      doctorName: doctor?.name || editingAppointment.doctorName,
      treatmentName: treatment?.name || editingAppointment.treatmentName,
      treatmentCost: treatment?.cost || editingAppointment.treatmentCost,
      finalCost: (treatment?.cost || editingAppointment.treatmentCost) - editingAppointment.discount,
    };

    updateDocumentNonBlocking(doc(db, 'appointments', editingAppointment.id), finalData);
    toast({ title: "Appointment Updated" });
    setEditingAppointment(null);
  };

  return (
    <div className="space-y-4">
      <Card className="shadow-sm border-none rounded-xl">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Filter className="w-5 h-5" /> Filters & Sorting
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                className="pl-10 rounded-xl h-11" 
                placeholder="Search by name, phone, doctor..." 
                value={filter}
                onChange={e => setFilter(e.target.value)}
              />
            </div>
            <Input 
              type="date" 
              className="rounded-xl h-11" 
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value)}
            />
            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-4 h-4 text-muted-foreground shrink-0" />
              <Select value={sortOrder} onValueChange={(val: 'newest' | 'oldest') => setSortOrder(val)}>
                <SelectTrigger className="rounded-xl h-11">
                  <SelectValue placeholder="Sort Order" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-sm border-none rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-secondary/50">
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Doctor</TableHead>
                <TableHead>Treatment</TableHead>
                <TableHead>Date/Time</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Total Cost</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAppointments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-10 text-muted-foreground">
                    No appointments found matching your filters.
                  </TableCell>
                </TableRow>
              ) : (
                filteredAppointments.map(app => (
                  <TableRow key={app.id}>
                    <TableCell className="font-mono text-xs font-bold">{app.id}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{app.patientName}</span>
                        <span className="text-xs text-muted-foreground">{app.phone}</span>
                      </div>
                    </TableCell>
                    <TableCell>{app.doctorName}</TableCell>
                    <TableCell>{app.treatmentName}</TableCell>
                    <TableCell className="text-xs">{app.dateTime}</TableCell>
                    <TableCell className="text-destructive font-medium">-PKR {app.discount.toLocaleString()}</TableCell>
                    <TableCell className="font-bold">PKR {app.finalCost.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={app.status === 'Done' ? 'default' : 'secondary'} className={app.status === 'Done' ? 'bg-green-100 text-green-700 hover:bg-green-200' : ''}>
                        {app.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="ghost" size="icon" onClick={() => handlePrint(app)} title="Print Receipt">
                        <Printer className="w-4 h-4 text-muted-foreground" />
                      </Button>
                      
                      <Dialog open={editingAppointment?.id === app.id} onOpenChange={(open) => !open && setEditingAppointment(null)}>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="icon" onClick={() => setEditingAppointment(app)} title="Edit">
                            <Edit className="w-4 h-4 text-blue-600" />
                          </Button>
                        </DialogTrigger>
                        {editingAppointment && (
                          <DialogContent className="rounded-2xl p-6 sm:p-8 max-w-sm">
                            <DialogHeader className="mb-4">
                              <DialogTitle className="text-xl font-bold">Edit Appointment</DialogTitle>
                              <p className="text-xs text-muted-foreground font-mono">ID: {editingAppointment.id}</p>
                            </DialogHeader>
                            <div className="grid gap-4 py-2">
                              <div className="space-y-2">
                                <Label className="text-xs font-semibold">Patient Name</Label>
                                <Input className="rounded-xl h-10 text-sm" value={editingAppointment.patientName} onChange={e => setEditingAppointment({...editingAppointment, patientName: e.target.value})} />
                              </div>
                              <div className="space-y-2">
                                <Label className="text-xs font-semibold">Phone</Label>
                                <Input className="rounded-xl h-10 text-sm" value={editingAppointment.phone} onChange={e => setEditingAppointment({...editingAppointment, phone: e.target.value})} />
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label className="text-xs font-semibold">Doctor</Label>
                                  <Select value={editingAppointment.doctorId} onValueChange={val => setEditingAppointment({...editingAppointment, doctorId: val})}>
                                    <SelectTrigger className="rounded-xl h-10 text-sm"><SelectValue placeholder="Doctor" /></SelectTrigger>
                                    <SelectContent>
                                      {doctors.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs font-semibold">Treatment</Label>
                                  <Select value={editingAppointment.treatmentId} onValueChange={val => setEditingAppointment({...editingAppointment, treatmentId: val})}>
                                    <SelectTrigger className="rounded-xl h-10 text-sm"><SelectValue placeholder="Treatment" /></SelectTrigger>
                                    <SelectContent>
                                      {treatments.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label className="text-xs font-semibold">Discount (PKR)</Label>
                                  <Input className="rounded-xl h-10 text-sm" type="number" value={editingAppointment.discount} onChange={e => setEditingAppointment({...editingAppointment, discount: parseFloat(e.target.value) || 0})} />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs font-semibold">Status</Label>
                                  <Select value={editingAppointment.status} onValueChange={val => setEditingAppointment({...editingAppointment, status: val as 'Pending' | 'Done'})}>
                                    <SelectTrigger className="rounded-xl h-10 text-sm"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="Pending">Pending</SelectItem>
                                      <SelectItem value="Done">Done</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                            </div>
                            <DialogFooter className="mt-6 flex flex-row gap-3">
                              <Button variant="outline" className="rounded-xl h-10 flex-1 font-semibold text-sm" onClick={() => setEditingAppointment(null)}>Cancel</Button>
                              <Button className="rounded-xl h-10 flex-1 font-bold shadow-lg shadow-primary/20 text-sm" onClick={handleUpdate}>Save Changes</Button>
                            </DialogFooter>
                          </DialogContent>
                        )}
                      </Dialog>

                      {app.status === 'Pending' && (
                        <Button variant="ghost" size="icon" onClick={() => onMarkDone(app.id)} title="Mark as Done">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        </Button>
                      )}
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" title="Delete">
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete the appointment for {app.patientName}.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => onDelete(app.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
