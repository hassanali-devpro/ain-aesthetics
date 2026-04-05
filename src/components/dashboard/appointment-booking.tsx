"use client"

import { useState, useMemo } from 'react';
import { useFirestore, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/hooks/use-toast';
import { Doctor, Treatment, Appointment } from '@/lib/types';
import { medicalHistoryAssistant } from '@/ai/flows/medical-history-assistant-flow';
import { Loader2, Calendar, Phone, User as UserIcon, Sparkles, MessageCircle } from 'lucide-react';

export function AppointmentBooking({ 
  doctors = [], 
  treatments = [] 
}: { 
  doctors: Doctor[], 
  treatments: Treatment[]
}) {
  const db = useFirestore();
  const [form, setForm] = useState({
    patientName: '',
    phone: '',
    age: '',
    date: '',
    time: '',
    doctorId: '',
    treatmentId: '',
    discount: '0',
    hasMedicalHistory: false,
    medicalHistory: '',
  });

  const [aiSuggestions, setAiSuggestions] = useState<{ questions: string[], conditions: string[] } | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const selectedTreatment = useMemo(() => (treatments || []).find(t => t.id === form.treatmentId), [form.treatmentId, treatments]);
  const selectedDoctor = useMemo(() => (doctors || []).find(d => d.id === form.doctorId), [form.doctorId, doctors]);
  
  const cost = selectedTreatment?.cost || 0;
  const finalCost = cost - (parseFloat(form.discount) || 0);

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour < 18; hour++) {
      slots.push(`${hour}:00`);
      slots.push(`${hour}:30`);
    }
    return slots;
  };

  const handleAiAnalysis = async () => {
    if (!form.medicalHistory.trim()) return;
    setIsAiLoading(true);
    try {
      const result = await medicalHistoryAssistant({ medicalHistory: form.medicalHistory });
      setAiSuggestions({
        questions: result.suggestedQuestions,
        conditions: result.potentialConditions
      });
    } catch (error) {
      toast({ variant: "destructive", title: "AI Error", description: "Failed to get suggestions" });
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patientName || !form.phone || !form.age || !form.date || !form.time || !form.doctorId || !form.treatmentId) {
      toast({ variant: "destructive", title: "Error", description: "Please fill all required fields" });
      return;
    }

    const appId = `APP-${Math.floor(Math.random() * 90000) + 10000}`;
    const appointment: Appointment = {
      id: appId,
      patientName: form.patientName,
      phone: form.phone,
      age: parseInt(form.age),
      doctorId: form.doctorId,
      doctorName: selectedDoctor?.name || '',
      treatmentId: form.treatmentId,
      treatmentName: selectedTreatment?.name || '',
      treatmentCost: cost,
      discount: parseFloat(form.discount) || 0,
      finalCost: finalCost,
      dateTime: `${form.date} ${form.time}`,
      medicalHistory: form.hasMedicalHistory ? form.medicalHistory : 'None',
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    // Save to Firestore using setDoc to ensure ID matches
    setDocumentNonBlocking(doc(db, 'appointments', appId), appointment, { merge: true });
    
    // WhatsApp Integration
    const message = `Dear ${appointment.patientName}, your appointment is confirmed on ${form.date} at ${form.time} with Dr. ${appointment.doctorName} for ${appointment.treatmentName}.`;
    const whatsappUrl = `https://web.whatsapp.com/send?phone=${form.phone.replace(/\+/g, '')}&text=${encodeURIComponent(message)}`;
    
    toast({
      title: "Appointment Booked!",
      description: `Appointment ID: ${appointment.id}`,
    });

    window.open(whatsappUrl, '_blank');
    
    // Reset form
    setForm({
      patientName: '', phone: '', age: '', date: '', time: '',
      doctorId: '', treatmentId: '', discount: '0',
      hasMedicalHistory: false, medicalHistory: '',
    });
    setAiSuggestions(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2 shadow-sm border-none rounded-xl overflow-hidden">
        <CardHeader className="bg-white/50 border-b">
          <CardTitle className="text-xl flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Book New Appointment
          </CardTitle>
          <CardDescription>Fill in patient and treatment details below</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><UserIcon className="w-4 h-4" /> Patient Name</Label>
                <Input className="rounded-xl" value={form.patientName} onChange={e => setForm({...form, patientName: e.target.value})} placeholder="Full Name" required />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><Phone className="w-4 h-4" /> Phone Number</Label>
                <Input className="rounded-xl" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+92XXXXXXXXXX" required />
              </div>
              <div className="space-y-2">
                <Label>Age</Label>
                <Input className="rounded-xl" type="number" value={form.age} onChange={e => setForm({...form, age: e.target.value})} placeholder="Years" required />
              </div>
              <div className="space-y-2">
                <Label>Appointment Date</Label>
                <Input className="rounded-xl" type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label>Appointment Time</Label>
                <Select value={form.time} onValueChange={val => setForm({...form, time: val})}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select Slot" />
                  </SelectTrigger>
                  <SelectContent>
                    {generateTimeSlots().map(slot => (
                      <SelectItem key={slot} value={slot}>{slot}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Doctor</Label>
                <Select value={form.doctorId} onValueChange={val => setForm({...form, doctorId: val})}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select Doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    {(doctors || []).map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Treatment</Label>
                <Select value={form.treatmentId} onValueChange={val => setForm({...form, treatmentId: val})}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select Treatment" />
                  </SelectTrigger>
                  <SelectContent>
                    {(treatments || []).map(t => <SelectItem key={t.id} value={t.id}>{t.name} (PKR {t.cost})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Discount (PKR)</Label>
                <Input className="rounded-xl" type="number" value={form.discount} onChange={e => setForm({...form, discount: e.target.value})} />
              </div>
              <div className="space-y-2 flex flex-col justify-end">
                <div className="bg-secondary/30 p-3 rounded-xl border border-secondary">
                  <p className="text-sm font-medium text-muted-foreground">Final Cost</p>
                  <p className="text-2xl font-bold text-primary">PKR {finalCost.toLocaleString()}</p>
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch 
                  id="med-history" 
                  checked={form.hasMedicalHistory} 
                  onCheckedChange={val => setForm({...form, hasMedicalHistory: val})} 
                />
                <Label htmlFor="med-history">Is the patient taking any medicine or had surgery?</Label>
              </div>

              {form.hasMedicalHistory && (
                <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
                  <div className="relative">
                    <Textarea 
                      className="rounded-xl min-h-[120px]" 
                      placeholder="Enter details..." 
                      value={form.medicalHistory} 
                      onChange={e => setForm({...form, medicalHistory: e.target.value})} 
                    />
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm"
                      onClick={handleAiAnalysis}
                      disabled={isAiLoading || !form.medicalHistory}
                      className="absolute bottom-2 right-2 text-primary hover:text-primary/80 gap-1"
                    >
                      {isAiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      AI Suggest
                    </Button>
                  </div>
                  
                  {aiSuggestions && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-primary/5 rounded-xl border border-primary/20">
                      <div>
                        <p className="text-xs font-bold text-primary uppercase tracking-wider mb-2">Suggested Questions</p>
                        <ul className="text-sm space-y-1">
                          {aiSuggestions.questions.map((q, i) => <li key={i} className="flex gap-2 text-muted-foreground"><span className="text-primary">•</span> {q}</li>)}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-accent uppercase tracking-wider mb-2">Potential Conditions</p>
                        <div className="flex flex-wrap gap-1">
                          {aiSuggestions.conditions.map((c, i) => <Badge key={i} variant="outline" className="bg-white">{c}</Badge>)}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <Button type="submit" className="w-full rounded-xl h-12 text-lg font-bold gap-2">
              <MessageCircle className="w-5 h-5" />
              Confirm & Open WhatsApp
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card className="shadow-sm border-none rounded-xl">
          <CardHeader>
            <CardTitle className="text-lg">Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Treatment:</span>
              <span className="font-medium">{selectedTreatment?.name || '---'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Base Cost:</span>
              <span className="font-medium">PKR {cost.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Discount:</span>
              <span className="font-medium text-destructive">- PKR {(parseFloat(form.discount) || 0).toLocaleString()}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-lg font-bold text-primary">
              <span>Total:</span>
              <span>PKR {finalCost.toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
