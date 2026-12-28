import { Outlet } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AuthProvider } from '@/contexts/AuthContext';
import { ToastProvider } from '@/components/admin/ToastProvider';

// Todo lo que solo usa el panel: queda fuera de la descarga del sitio publico.
const AdminShell = () => (
  <TooltipProvider>
    <Toaster />
    <Sonner />
    <AuthProvider>
      <ToastProvider>
        <Outlet />
      </ToastProvider>
    </AuthProvider>
  </TooltipProvider>
);

export default AdminShell;
