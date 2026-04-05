"use client"

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppointmentBooking } from '@/components/dashboard/appointment-booking';
import { AppointmentList } from '@/components/dashboard/appointment-list';
import { FormEdit } from '@/components/dashboard/form-edit';
import { FinanceView } from '@/components/dashboard/finance-view';
import { Doctor, Treatment, Appointment } from '@/lib/types';
import { LayoutDashboard, Users, CalendarDays, Settings, PieChart, LogOut, Heart } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export default function Dashboard() {
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('booking');

  // Local State for Mock Firestore (In real app, this would be useFirestore hook)
  const [doctors, setDoctors] = useState<Doctor[]>([
    { id: '1', name: 'Dr. Ahmed Ali' },
    { id: '2', name: 'Dr. Sara Khan' },
  ]);
  const [treatments, setTreatments] = useState<Treatment[]>([
    { id: '1', name: 'Laser Hair Removal', cost: 12000 },
    { id: '2', name: 'HydraFacial', cost: 8500 },
    { id: '3', name: 'Botox Treatment', cost: 25000 },
  ]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) return null;

  const handleSaveAppointment = (app: Appointment) => {
    setAppointments([...appointments, app]);
  };

  const handleDeleteAppointment = (id: string) => {
    setAppointments(appointments.filter(a => a.id !== id));
    toast({ title: "Appointment Deleted" });
  };

  const handleMarkDone = (id: string) => {
    setAppointments(appointments.map(a => a.id === id ? { ...a, status: 'Done' } : a));
    toast({ title: "Appointment marked as Done" });
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-background w-full">
        <Sidebar className="border-r border-border/50 bg-white/50 backdrop-blur-xl">
          <SidebarHeader className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-primary/20">
                <Heart className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Ain Aesthetics</h1>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">{user.role}</p>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent className="px-4 py-6">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  isActive={activeTab === 'booking'} 
                  onClick={() => setActiveTab('booking')}
                  className="rounded-xl h-11 px-4 mb-2"
                >
                  <CalendarDays className="w-5 h-5 mr-3" />
                  <span className="font-semibold">Booking</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  isActive={activeTab === 'list'} 
                  onClick={() => setActiveTab('list')}
                  className="rounded-xl h-11 px-4 mb-2"
                >
                  <Users className="w-5 h-5 mr-3" />
                  <span className="font-semibold">Appointments</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  isActive={activeTab === 'edit'} 
                  onClick={() => setActiveTab('edit')}
                  className="rounded-xl h-11 px-4 mb-2"
                >
                  <Settings className="w-5 h-5 mr-3" />
                  <span className="font-semibold">Manage Data</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {user.role === 'superadmin' && (
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    isActive={activeTab === 'finance'} 
                    onClick={() => setActiveTab('finance')}
                    className="rounded-xl h-11 px-4 mb-2"
                  >
                    <PieChart className="w-5 h-5 mr-3" />
                    <span className="font-semibold">Finance</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="p-6">
            <Button 
              variant="ghost" 
              className="w-full justify-start rounded-xl h-11 text-muted-foreground hover:text-destructive hover:bg-destructive/5"
              onClick={logout}
            >
              <LogOut className="w-5 h-5 mr-3" />
              Logout
            </Button>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="bg-background flex flex-col min-w-0">
          <header className="h-16 border-b bg-white/50 backdrop-blur-md flex items-center px-8 justify-between sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="lg:hidden" />
              <h2 className="text-lg font-bold text-foreground capitalize">
                {activeTab.replace('-', ' ')}
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-foreground">{user.email}</p>
                <p className="text-xs text-muted-foreground font-medium">{user.role}</p>
              </div>
              <div className="w-9 h-9 bg-secondary rounded-full flex items-center justify-center font-bold text-primary border border-primary/20">
                {user.email[0].toUpperCase()}
              </div>
            </div>
          </header>

          <main className="p-8 max-w-7xl w-full mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            {activeTab === 'booking' && (
              <AppointmentBooking 
                doctors={doctors} 
                treatments={treatments} 
                onSave={handleSaveAppointment}
              />
            )}
            {activeTab === 'list' && (
              <AppointmentList 
                appointments={appointments} 
                onDelete={handleDeleteAppointment}
                onMarkDone={handleMarkDone}
              />
            )}
            {activeTab === 'edit' && (
              <FormEdit 
                doctors={doctors} 
                treatments={treatments} 
                onUpdateDoctors={setDoctors}
                onUpdateTreatments={setTreatments}
              />
            )}
            {activeTab === 'finance' && user.role === 'superadmin' && (
              <FinanceView appointments={appointments} />
            )}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
