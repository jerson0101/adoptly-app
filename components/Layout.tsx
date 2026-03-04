import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Link, useLocation } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
  onSwitchRole: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, onSwitchRole }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  if (!user) return <>{children}</>;

  const getLinkClasses = (path: string) => {
    const isActive = location.pathname === path;
    return `group flex items-center px-4 py-3 text-sm font-bold rounded-xl transition-all duration-200 ${isActive
      ? 'bg-adoptly-neon text-adoptly-dark shadow-neon'
      : 'text-adoptly-dark/60 hover:bg-white hover:text-adoptly-dark hover:shadow-soft'
      }`;
  };

  const getHeaderLinkClasses = (path: string, searchParam?: string) => {
    const isPathMatch = location.pathname === path;
    const isSearchMatch = searchParam ? location.search.includes(searchParam) : true;
    const isActive = isPathMatch && isSearchMatch;

    return `inline-flex items-center px-3 pt-1 border-b-4 text-sm font-bold transition-all duration-200 whitespace-nowrap ${isActive
      ? 'border-adoptly-neon text-adoptly-dark'
      : 'border-transparent text-adoptly-dark/60 hover:text-adoptly-muted hover:border-adoptly-muted/30'
      }`;
  };

  const getMobileNavClasses = (path: string, searchParam?: string) => {
    const isPathMatch = location.pathname === path;
    const isSearchMatch = searchParam ? location.search.includes(searchParam) : true;
    const isActive = isPathMatch && isSearchMatch;

    return `flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${isActive ? 'text-adoptly-neon' : 'text-adoptly-muted hover:text-adoptly-dark'
      }`;
  };

  // ADOPTER LAYOUT (Header Nav)
  if (user.role === UserRole.ADOPTER) {
    return (
      <div className="min-h-screen flex flex-col bg-adoptly-bg">
        <header className="sticky top-0 z-50 glass-panel bg-white/90">
          <div className="hidden lg:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-20">
              <div className="flex items-center overflow-x-auto no-scrollbar">
                <Link to="/" className="flex-shrink-0 flex items-center gap-2 group mr-8">
                  <div className="bg-adoptly-dark p-2 rounded-xl group-hover:scale-105 transition-transform">
                    <span className="material-symbols-rounded text-adoptly-neon text-3xl">pets</span>
                  </div>
                  <span className="font-extrabold text-2xl tracking-tight text-adoptly-dark hidden sm:block">ADOPTLY</span>
                </Link>

                {/* Desktop Nav */}
                <div className="hidden lg:flex lg:space-x-6 h-full">
                  <Link to="/" className={getHeaderLinkClasses('/')}>
                    Adopción
                  </Link>
                  <Link to="/my-pet" className={getHeaderLinkClasses('/my-pet')}>
                    Mi Mascota
                  </Link>
                  <Link to="/my-requests" className={getHeaderLinkClasses('/my-requests')}>
                    Mis Solicitudes
                  </Link>
                  <Link to="/lost-found?tab=lost" className={getHeaderLinkClasses('/lost-found', 'tab=lost')}>
                    Mascota Perdida
                  </Link>
                  <Link to="/lost-found?tab=found" className={getHeaderLinkClasses('/lost-found', 'tab=found')}>
                    Encontraste una Mascota
                  </Link>
                </div>
              </div>

              <div className="flex items-center gap-4 flex-shrink-0">
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-end hidden md:flex">
                    <span className="text-sm font-bold text-adoptly-dark">{user.name}</span>
                    <span className="text-xs text-adoptly-muted font-medium">Adoptante</span>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-adoptly-dark to-adoptly-muted flex items-center justify-center text-white font-bold ring-2 ring-adoptly-neon">
                    {user.name.charAt(0)}
                  </div>
                  <button onClick={onLogout} className="text-adoptly-muted hover:text-red-500 transition-colors ml-2" title="Cerrar Sesión">
                    <span className="material-symbols-rounded">logout</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Nav Header (Title Only) */}
          <div className="lg:hidden flex items-center justify-between px-4 h-16 border-b border-adoptly-muted/10 bg-white">
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-adoptly-dark p-1.5 rounded-lg">
                <span className="material-symbols-rounded text-adoptly-neon text-xl">pets</span>
              </div>
              <span className="font-extrabold text-lg tracking-tight text-adoptly-dark">ADOPTLY</span>
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-adoptly-dark to-adoptly-muted flex items-center justify-center text-white font-bold text-xs ring-2 ring-adoptly-neon">
                {user.name.charAt(0)}
              </div>
              <button onClick={onLogout} className="text-adoptly-muted hover:text-red-500">
                <span className="material-symbols-rounded text-xl">logout</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 mb-20 lg:mb-0 animate-fade-in">
          {children}
        </main>

        {/* Mobile Bottom Navigation Bar */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-adoptly-muted/10 z-50 flex justify-around items-center px-2 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
          <Link to="/" className={getMobileNavClasses('/')}>
            <span className="material-symbols-rounded text-xl">home</span>
            <span className="text-[10px] font-bold">Adoptar</span>
          </Link>
          <Link to="/my-requests" className={getMobileNavClasses('/my-requests')}>
            <span className="material-symbols-rounded text-xl">description</span>
            <span className="text-[10px] font-bold">Trámites</span>
          </Link>
          <Link to="/my-pet" className={getMobileNavClasses('/my-pet')}>
            <span className="material-symbols-rounded text-xl">pets</span>
            <span className="text-[10px] font-bold">Mi Mascota</span>
          </Link>
          <Link to="/lost-found?tab=lost" className={getMobileNavClasses('/lost-found', 'tab=lost')}>
            <span className="material-symbols-rounded text-xl">campaign</span>
            <span className="text-[10px] font-bold">Perdidos</span>
          </Link>
          <Link to="/lost-found?tab=found" className={getMobileNavClasses('/lost-found', 'tab=found')}>
            <span className="material-symbols-rounded text-xl">search</span>
            <span className="text-[10px] font-bold">Encontré</span>
          </Link>
        </nav>
      </div>
    );
  }

  // SHELTER LAYOUT
  return (
    <div className="min-h-screen flex bg-adoptly-bg">
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-adoptly-bg border-r border-adoptly-muted/10 transform ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition-transform duration-300 ease-in-out`}>
        <div className="h-full flex flex-col p-6">
          <div className="h-16 flex items-center gap-3 mb-8">
            <div className="bg-adoptly-dark p-2 rounded-xl shadow-lg">
              <span className="material-symbols-rounded text-adoptly-neon text-2xl">home_work</span>
            </div>
            <div>
              <span className="font-bold text-xl text-adoptly-dark block leading-tight">Refugio</span>
              <span className="text-xs font-bold text-adoptly-muted tracking-wider uppercase">Panel</span>
            </div>
          </div>

          <nav className="flex-1 space-y-2">
            <Link to="/" className={getLinkClasses('/')}>
              <span className={`material-symbols-rounded mr-3 text-xl ${location.pathname === '/' ? 'text-adoptly-dark' : 'text-adoptly-muted'}`}>dashboard</span>
              Panel de Control
            </Link>
            <Link to="/manage-pets" className={getLinkClasses('/manage-pets')}>
              <span className={`material-symbols-rounded mr-3 text-xl ${location.pathname === '/manage-pets' ? 'text-adoptly-dark' : 'text-adoptly-muted'}`}>pets</span>
              Mascotas
            </Link>
            <Link to="/shelter-requests" className={getLinkClasses('/shelter-requests')}>
              <span className={`material-symbols-rounded mr-3 text-xl ${location.pathname === '/shelter-requests' ? 'text-adoptly-dark' : 'text-adoptly-muted'}`}>assignment</span>
              Solicitudes
            </Link>
            <Link to="/settings" className={getLinkClasses('/settings')}>
              <span className={`material-symbols-rounded mr-3 text-xl ${location.pathname === '/settings' ? 'text-adoptly-dark' : 'text-adoptly-muted'}`}>settings</span>
              Configuración
            </Link>
          </nav>

          <div className="mt-auto pt-6 border-t border-adoptly-muted/10">
            <div className="bg-white p-4 rounded-2xl mb-4 shadow-soft">
              <div className="flex items-center mb-3">
                <div className="w-10 h-10 rounded-full bg-adoptly-muted/20 text-adoptly-dark flex items-center justify-center font-bold">S</div>
                <div className="ml-3">
                  <p className="text-sm font-bold text-adoptly-dark">{user.name}</p>
                  <p className="text-xs text-adoptly-muted">Administrador</p>
                </div>
              </div>
              {/* Logic to keep switching role if needed in dev, or remove it here too if strict. Keeping it here as per strict request only for Adopter view */}

            </div>

            <button onClick={onLogout} className="w-full flex items-center justify-center px-4 py-3 border border-adoptly-muted/20 rounded-xl text-sm font-bold text-adoptly-dark hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-colors">
              <span className="material-symbols-rounded mr-2">logout</span>
              Cerrar Sesión
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        <header className="md:hidden glass-panel h-16 flex items-center justify-between px-4 sticky top-0 z-40 bg-white">
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 rounded-lg bg-white shadow-sm text-adoptly-dark">
            <span className="material-symbols-rounded">menu</span>
          </button>
          <span className="font-bold text-lg text-adoptly-dark">ADOPTLY</span>
          <div className="w-10"></div>
        </header>
        <main className="flex-1 overflow-y-auto p-6 md:p-10 animate-fade-in bg-adoptly-bg">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;