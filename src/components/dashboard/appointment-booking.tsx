
"use client"

import { useState, useMemo, useCallback } from 'react';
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

// Static time slots to avoid re-calculation during render
// Expanded to full 24 hours at 30-minute intervals
const TIME_SLOTS = [
  "00:00", "00:30", "01:00", "01:30", "02:00", "02:30", "03:00", "03:30",
  "04:00", "04:30", "05:00", "05:30", "06:00", "06:30", "07:00", "07:30",
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30",
  "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30",
  "20:00", "20:30", "21:00", "21:30", "22:00", "22:30", "23:00", "23:30"
];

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

  // Memoize selections to avoid re-searching on every render
  const selectedTreatment = useMemo(() => (treatments || []).find(t => t.id === form.treatmentId), [form.treatmentId, treatments]);
  const selectedDoctor = useMemo(() => (doctors || []).find(d => d.id === form.doctorId), [form.doctorId, doctors]);
  
  const cost = useMemo(() => selectedTreatment?.cost || 0, [selectedTreatment]);
  const finalCost = useMemo(() => {
    const discountVal = parseFloat(form.discount) || 0;
    return Math.max(0, cost - discountVal);
  }, [cost, form.discount]);

  const handleAiAnalysis = useCallback(async () => {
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
  }, [form.medicalHistory]);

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

    setDocumentNonBlocking(doc(db, 'appointments', appId), appointment, { merge: true });
    
    const message = `Dear ${appointment.patientName}, your appointment is confirmed on ${form.date} at ${form.time} with Dr. ${appointment.doctorName} for ${appointment.treatmentName}.`;
    const whatsappUrl = `https://web.whatsapp.com/send?phone=${form.phone.replace(/\+/g, '')}&text=${encodeURIComponent(message)}`;
    
    toast({
      title: "Appointment Booked!",
      description: `Appointment ID: ${appointment.id}`,
    });

    window.open(whatsappUrl, '_blank');
    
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
          <CardTitle className="text-sm font-normal text-muted-foreground">Full 24-hour availability enabled</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2 font-semibold"><UserIcon className="w-4 h-4" /> Patient Name</Label>
                <Input className="rounded-xl h-11" value={form.patientName} onChange={e => setForm(prev => ({...prev, patientName: e.target.value}))} placeholder="Full Name" required />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2 font-semibold"><Phone className="w-4 h-4" /> Phone Number</Label>
                <Input className="rounded-xl h-11" value={form.phone} onChange={e => setForm(prev => ({...prev, phone: e.target.value}))} placeholder="+92XXXXXXXXXX" required />
              </div>
              <div className="space-y-2">
                <Label className="font-semibold">Age</Label>
                <Input className="rounded-xl h-11" type="number" value={form.age} onChange={e => setForm(prev => ({...prev, age: e.target.value}))} placeholder="Years" required />
              </div>
              <div className="space-y-2">
                <Label className="font-semibold">Appointment Date</Label>
                <Input className="rounded-xl h-11" type="date" value={form.date} onChange={e => setForm(prev => ({...prev, date: e.target.value}))} required />
              </div>
              <div className="space-y-2">
                <Label className="font-semibold">Appointment Time (24h)</Label>
                <Select value={form.time} onValueChange={val => setForm(prev => ({...prev, time: val}))}>
                  <SelectTrigger className="rounded-xl h-11">
                    <SelectValue placeholder="Select Slot" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {TIME_SLOTS.map(slot => (
                      <SelectItem key={slot} value={slot}>{slot}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="font-semibold">Doctor</Label>
                <Select value={form.doctorId} onValueChange={val => setForm(prev => ({...prev, doctorId: val}))}>
                  <SelectTrigger className="rounded-xl h-11">
                    <SelectValue placeholder="Select Doctor" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[250px]">
                    {(doctors || []).map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="font-semibold">Treatment</Label>
                <Select value={form.treatmentId} onValueChange={val => setForm(prev => ({...prev, treatmentId: val}))}>
                  <SelectTrigger className="rounded-xl h-11">
                    <SelectValue placeholder="Select Treatment" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[250px]">
                    {(treatments || []).map(t => <SelectItem key={t.id} value={t.id}>{t.name} (PKR {t.cost.toLocaleString()})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="font-semibold">Discount (PKR)</Label>
                <Input className="rounded-xl h-11" type="number" value={form.discount} onChange={e => setForm(prev => ({...prev, discount: e.target.value}))} />
              </div>
              <div className="space-y-2 flex flex-col justify-end">
                <div className="bg-primary/5 p-4 rounded-xl border border-primary/10">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Final Payable</p>
                  <p className="text-2xl font-black text-primary">PKR {finalCost.toLocaleString()}</p>
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch 
                  id="med-history" 
                  checked={form.hasMedicalHistory} 
                  onCheckedChange={val => setForm(prev => ({...prev, hasMedicalHistory: val}))} 
                />
                <Label htmlFor="med-history" className="text-sm font-medium">Is the patient taking any medicine or had surgery?</Label>
              </div>

              {form.hasMedicalHistory && (
                <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="relative">
                    <Textarea 
                      className="rounded-xl min-h-[120px] pr-24" 
                      placeholder="Enter details..." 
                      value={form.medicalHistory} 
                      onChange={e => setForm(prev => ({...prev, medicalHistory: e.target.value}))} 
                    />
                    <Button 
                      type="button" 
                      variant="secondary" 
                      size="sm"
                      onClick={handleAiAnalysis}
                      disabled={isAiLoading || !form.medicalHistory}
                      className="absolute bottom-3 right-3 rounded-lg shadow-sm font-bold gap-2 bg-white hover:bg-white"
                    >
                      {isAiLoading ? <Loader2 className="w-4 h-4 animate-spin text-primary" /> : <Sparkles className="w-4 h-4 text-primary" />}
                      AI Help
                    </Button>
                  </div>
                  
                  {aiSuggestions && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-primary/5 rounded-xl border border-primary/20">
                      <div className="space-y-2">
                        <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Suggested Questions</p>
                        <ul className="text-xs space-y-1.5">
                          {aiSuggestions.questions.map((q, i) => <li key={i} className="flex gap-2 text-muted-foreground leading-relaxed"><span className="text-primary font-bold">Q:</span> {q}</li>)}
                        </ul>
                      </div>
                      <div className="space-y-2">
                        <p className="text-[10px] font-black text-accent uppercase tracking-[0.2em]">Potential Conditions</p>
                        <div className="flex flex-wrap gap-1.5">
                          {aiSuggestions.conditions.map((c, i) => <Badge key={i} variant="outline" className="bg-white px-2 py-0.5 font-semibold border-accent/20 text-accent">{c}</Badge>)}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <Button type="submit" className="w-full rounded-xl h-14 text-lg font-bold gap-3 shadow-lg shadow-primary/20 hover:scale-[1.01] transition-transform">
              <MessageCircle className="w-6 h-6" />
              Confirm & Open WhatsApp
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card className="shadow-sm border-none rounded-xl overflow-hidden">
          <CardHeader className="bg-secondary/10">
            <CardTitle className="text-lg font-bold">Booking Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 pt-6">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground font-medium">Treatment:</span>
                <span className="font-bold text-foreground">{selectedTreatment?.name || '---'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground font-medium">Standard Cost:</span>
                <span className="font-bold">PKR {cost.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground font-medium">Discount:</span>
                <span className="font-bold text-destructive">- PKR {(parseFloat(form.discount) || 0).toLocaleString()}</span>
              </div>
            </div>
            <Separator />
            <div className="flex justify-between items-center bg-primary/5 p-4 rounded-xl border border-primary/10">
              <span className="text-sm font-black text-primary uppercase">Total</span>
              <span className="text-2xl font-black text-primary">PKR {finalCost.toLocaleString()}</span>
            </div>
            
            <div className="p-4 rounded-xl bg-muted/50 border border-border text-xs text-muted-foreground italic leading-relaxed">
              Patient will be redirected to WhatsApp to receive confirmation details automatically.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
