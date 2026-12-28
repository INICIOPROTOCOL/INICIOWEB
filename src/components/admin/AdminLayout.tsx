import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Building2, Home, Menu, Users } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';

const MAIN_LINKS = [
  { to: '/admin', label: 'Inicio', icon: Home },
  { to: '/admin/leads', label: 'Leads', icon: Users },
  { to: '/admin/propiedades', label: 'Propiedades', icon: Building2 },
];

const SETUP_LINKS = [
  { to: '/admin/contenido', label: 'Contenido del sitio' },
  { to: '/admin/tipos', label: 'Tipos de Propiedad' },
  { to: '/admin/tipos-operacion', label: 'Tipos de Operación' },
  { to: '/admin/ubicaciones', label: 'Ubicaciones' },
  { to: '/admin/caracteristicas', label: 'Características' },
];

const sidebarClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-[44px] items-center rounded px-3 ${isActive ? 'bg-[#ec520b]' : 'hover:bg-[#ec520b]'}`;

const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar (tablet y escritorio) */}
      <aside className="hidden w-56 shrink-0 flex-col bg-[#022550] px-3 py-6 text-white md:flex">
        <div className="mb-8 px-3 text-2xl font-bold tracking-wide">INICIO CMS</div>
        <nav className="flex-1 space-y-1">
          {[...MAIN_LINKS, ...SETUP_LINKS].map(({ to, label }) => (
            <NavLink key={to} to={to} end={to === '/admin'} className={sidebarClass}>{label}</NavLink>
          ))}
        </nav>
      </aside>

      {/* min-w-0: sin esto el pipeline de leads ensancha toda la página. */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-white px-4 py-2 shadow">
          <div className="font-bold text-[#022550]">Panel Inicio</div>
          <div className="flex min-w-0 items-center gap-3">
            <span className="hidden truncate text-sm text-gray-700 sm:block">{user?.email}</span>
            <button onClick={logout} className="h-11 rounded bg-[#ec520b] px-4 text-white">Salir</button>
          </div>
        </header>
        <main className="flex-1 p-3 pb-28 md:p-6">
          <Outlet />
        </main>
      </div>

      {/* Barra inferior (teléfono) */}
      <nav aria-label="Secciones" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-gray-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        {MAIN_LINKS.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/admin'}
            className={({ isActive }) =>
              `flex h-16 flex-col items-center justify-center gap-1 text-xs ${isActive ? 'text-[#ec520b]' : 'text-gray-600'}`}>
            <Icon className="h-5 w-5" /> {label}
          </NavLink>
        ))}
        <button type="button" onClick={() => setMenuOpen(true)}
          className="flex h-16 flex-col items-center justify-center gap-1 text-xs text-gray-600">
          <Menu className="h-5 w-5" /> Más
        </button>
      </nav>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle className="text-[#022550]">Configuración</SheetTitle>
          </SheetHeader>
          <div className="mt-3 flex flex-col">
            {SETUP_LINKS.map(({ to, label }) => (
              <NavLink key={to} to={to} onClick={() => setMenuOpen(false)}
                className="flex min-h-[48px] items-center border-b border-gray-100 text-gray-800">
                {label}
              </NavLink>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default AdminLayout;
