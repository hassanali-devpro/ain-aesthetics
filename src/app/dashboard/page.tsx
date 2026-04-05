
"use client"

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { 
  useCollection, 
  useFirestore, 
  useMemoFirebase,
  deleteDocumentNonBlocking,
  updateDocumentNonBlocking
} from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { 
  SidebarProvider, 
  Sidebar, 
  SidebarContent, 
  SidebarHeader, 
  SidebarFooter, 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton, 
  SidebarInset, 
  SidebarTrigger 
} from '@/components/ui/sidebar';
import { AppointmentBooking } from '@/components/dashboard/appointment-booking';
import { AppointmentList } from '@/components/dashboard/appointment-list';
import { FormEdit } from '@/components/dashboard/form-edit';
import { FinanceView } from '@/components/dashboard/finance-view';
import { UserManagement } from '@/components/dashboard/user-management';
import { 
  Users, 
  CalendarDays, 
  Settings, 
  PieChart, 
  LogOut, 
  Heart, 
  ShieldCheck, 
  UserCog
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { LoginLoader } from '@/app/login/page';

export default function Dashboard() {
  const { user, logout, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();
  const db = useFirestore();
  const [activeTab, setActiveTab] = useState('booking');

  useEffect(() => {
    // Only redirect if hydration is complete and we definitely don't have a user
    if (!isAuthLoading && !user) {
      router.push('/login');
    }
  }, [user, isAuthLoading, router]);

  // Firestore Data Subscriptions - Guarded by user existence
  const doctorsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return collection(db, 'doctors');
  }, [db, user]);
  const doctorsRes = useCollection(doctorsQuery);
  const doctors = doctorsRes.data || [];

  const treatmentsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return collection(db, 'treatments');
  }, [db, user]);
  const treatmentsRes = useCollection(treatmentsQuery);
  const treatments = treatmentsRes.data || [];

  const appointmentsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return collection(db, 'appointments');
  }, [db, user]);
  const appointmentsRes = useCollection(appointmentsQuery);
  const appointments = appointmentsRes.data || [];

  // Show a consistent loader while auth state is determined
  if (isAuthLoading || !user) {
    return <LoginLoader />;
  }

  const handleDeleteAppointment = (id: string) => {
    deleteDocumentNonBlocking(doc(db, 'appointments', id));
    toast({ title: "Appointment Deleted" });
  };

  const handleMarkDone = (id: string) => {
    updateDocumentNonBlocking(doc(db, 'appointments', id), { status: 'Done' });
    toast({ title: "Appointment marked as Done" });
  };

  const isSuperAdmin = user.role === 'superadmin';

  const handleLogout = async () => {
    await logout();
    // No need to router.push here, Dashboard's useEffect will catch the state change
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
                <h1 className="text-xl font-bold text-foreground leading-tight">Ain Aesthetics</h1>
                <div className="flex items-center gap-1 mt-0.5">
                  <ShieldCheck className="w-3 h-3 text-primary" />
                  <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">{user.role}</p>
                </div>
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
                  <span className="font-semibold">{isSuperAdmin ? 'Manage Data' : 'View Data'}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              
              {isSuperAdmin && (
                <>
                  <div className="px-4 py-4">
                    <p className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-[0.2em]">Super Admin</p>
                  </div>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      isActive={activeTab === 'finance'} 
                      onClick={() => setActiveTab('finance')}
                      className="rounded-xl h-11 px-4 mb-2"
                    >
                      <PieChart className="w-5 h-5 mr-3" />
                      <span className="font-semibold">Finance Hub</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      isActive={activeTab === 'users'} 
                      onClick={() => setActiveTab('users')}
                      className="rounded-xl h-11 px-4 mb-2"
                    >
                      <UserCog className="w-5 h-5 mr-3" />
                      <span className="font-semibold">User Management</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </>
              )}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="p-6">
            <Button 
              variant="ghost" 
              className="w-full justify-start rounded-xl h-11 text-muted-foreground hover:text-destructive hover:bg-destructive/5"
              onClick={handleLogout}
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
                doctors={doctors as any} 
                treatments={treatments as any} 
              />
            )}
            {activeTab === 'list' && (
              <AppointmentList 
                appointments={appointments as any} 
                doctors={doctors as any}
                treatments={treatments as any}
                onDelete={handleDeleteAppointment}
                onMarkDone={handleMarkDone}
              />
            )}
            {activeTab === 'edit' && (
              <FormEdit 
                doctors={doctors as any} 
                treatments={treatments as any} 
                userRole={user.role}
              />
            )}
            {activeTab === 'finance' && isSuperAdmin && (
              <FinanceView appointments={appointments as any} />
            )}
            {activeTab === 'users' && isSuperAdmin && (
              <UserManagement />
            )}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
