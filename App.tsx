import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Adopter/Home';
import PetProfile from './pages/Adopter/PetProfile';
import LostFound from './pages/Adopter/LostFound';
import AdoptionForm from './pages/Adopter/AdoptionForm';
import MyRequests from './pages/Adopter/MyRequests';
import MyPet from './pages/Adopter/MyPet';
import Dashboard from './pages/Shelter/Dashboard';
import ManagePets from './pages/Shelter/ManagePets';
import ShelterRequests from './pages/Shelter/ShelterRequests';
import Settings from './pages/Shelter/Settings';
import { UserRole } from './types';
import { DataProvider, useData } from './context/DataContext';
import { authService } from './services/auth';
import { ToastProvider, useToast } from './context/ToastContext';

// Wrapper component to consume Context inside Router
const AppContent: React.FC = () => {
  const { currentUser, setCurrentUser } = useData();
  const [isRegistering, setIsRegistering] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Auth Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.ADOPTER);
  const { showToast } = useToast();

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isRegistering) {
        await authService.register({
          name: fullName,
          email: email,
          password: password,
          role: selectedRole
        });
        showToast("Cuenta creada. Por favor verifica tu correo.", "success");
      } else {
        await authService.loginWithEmail(email, password);
        showToast("¡Bienvenido de nuevo!", "success");
      }
      // State is updated via DataProvider's onAuthStateChange
    } catch (err: any) {
      console.error("Auth error:", err);
      showToast(err.message || "Error de autenticación", "error");
    }
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    try {
      await authService.loginWithGoogle(selectedRole);
      // Function redirects, so code below might not run immediately
    } catch (error) {
      console.error("Login failed", error);
      showToast("Error al conectar con Google", "error");
      setIsGoogleLoading(false);
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    setCurrentUser(null);
    setIsRegistering(false);
    setFullName('');
    setEmail('');
    setPassword('');
  };

  const handleSwitchRole = () => {
    if (!currentUser) return;
    const newRole = currentUser.role === UserRole.ADOPTER ? UserRole.SHELTER : UserRole.ADOPTER;
    setCurrentUser({ ...currentUser, role: newRole });
  };

  return (
    <Layout user={currentUser} onLogout={handleLogout} onSwitchRole={handleSwitchRole}>
      <Routes>
        {/* Public / Auth */}
        {!currentUser && (
          <Route path="*" element={
            <div className="min-h-screen flex bg-white">
              {/* Left Side - Form */}
              <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-12 animate-fade-in bg-white">
                <div className="max-w-md w-full space-y-8">
                  <div className="text-center lg:text-left">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-adoptly-neon text-adoptly-dark mb-4 shadow-neon">
                      <span className="material-symbols-rounded text-3xl">pets</span>
                    </div>
                    <h1 className="text-3xl font-extrabold text-adoptly-dark tracking-tight">
                      {isRegistering ? 'Crea tu cuenta' : 'Bienvenido a ADOPTLY'}
                    </h1>
                    <p className="mt-2 text-adoptly-muted font-medium">
                      {isRegistering ? 'Únete a nuestra comunidad de amantes de las mascotas.' : 'Por favor ingresa tus datos para iniciar sesión.'}
                    </p>
                  </div>

                  <form onSubmit={handleAuthSubmit} className="space-y-5">
                    {isRegistering && (
                      <div>
                        <label className="block text-sm font-bold text-adoptly-dark mb-1">Nombre Completo</label>
                        <input type="text" required value={fullName} onChange={e => setFullName(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-adoptly-neon focus:ring-2 focus:ring-adoptly-neon/20 outline-none bg-white text-adoptly-dark placeholder-adoptly-muted/50" placeholder="Juan Pérez" />
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-bold text-adoptly-dark mb-1">Correo Electrónico</label>
                      <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-adoptly-neon focus:ring-2 focus:ring-adoptly-neon/20 outline-none bg-white text-adoptly-dark placeholder-tu@ejemplo.com" />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-adoptly-dark mb-1">Contraseña</label>
                      <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-adoptly-neon focus:ring-2 focus:ring-adoptly-neon/20 outline-none bg-white text-adoptly-dark placeholder-••••••••" />
                    </div>

                    {/* Role Selection - Visible only on Register */}
                    {isRegistering && (
                      <div className="bg-adoptly-bg p-4 rounded-xl border border-adoptly-muted/10">
                        <label className="block text-xs font-bold text-adoptly-muted uppercase tracking-wider mb-3">Selecciona tu perfil</label>
                        <div className="grid grid-cols-2 gap-3">
                          <button type="button"
                            onClick={() => setSelectedRole(UserRole.ADOPTER)}
                            className={`py-2 px-3 rounded-lg text-sm font-bold border transition-all ${selectedRole === UserRole.ADOPTER ? 'bg-adoptly-neon text-adoptly-dark border-adoptly-neon shadow-sm' : 'bg-white text-adoptly-muted border-adoptly-muted/30 hover:bg-adoptly-light/20'}`}>
                            Adoptante
                          </button>
                          <button type="button"
                            onClick={() => setSelectedRole(UserRole.SHELTER)}
                            className={`py-2 px-3 rounded-lg text-sm font-bold border transition-all ${selectedRole === UserRole.SHELTER ? 'bg-adoptly-dark text-adoptly-neon border-adoptly-dark shadow-sm' : 'bg-white text-adoptly-muted border-adoptly-muted/30 hover:bg-adoptly-dark/5'}`}>
                            Refugio
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="pt-2">
                      <button type="submit" className="w-full bg-adoptly-neon text-adoptly-dark font-extrabold py-4 rounded-xl hover:bg-adoptly-light transition-colors shadow-lg shadow-adoptly-neon/30">
                        {isRegistering ? 'Crear Cuenta' : 'Iniciar Sesión'}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleLogin}
                      disabled={isGoogleLoading}
                      className={`w-full bg-white border border-adoptly-muted/30 text-adoptly-dark font-bold py-4 rounded-xl hover:bg-adoptly-bg transition-colors flex items-center justify-center gap-2 ${isGoogleLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                      {isGoogleLoading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-adoptly-muted border-t-adoptly-neon rounded-full animate-spin"></div>
                          Conectando con Google...
                        </>
                      ) : (
                        <>
                          <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google" />
                          Continuar con Google
                        </>
                      )}
                    </button>
                  </form>

                  <div className="text-center">
                    <button onClick={() => setIsRegistering(!isRegistering)} className="text-adoptly-muted font-bold text-sm hover:text-adoptly-neon transition-colors">
                      {isRegistering ? '¿Ya tienes cuenta? Inicia sesión' : "¿No tienes cuenta? Regístrate"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Side - Image */}
              <div className="hidden lg:block w-1/2 relative overflow-hidden bg-adoptly-dark">
                <img
                  src="https://images.unsplash.com/photo-1560743641-3914f2c45636?auto=format&fit=crop&q=80&w=1600"
                  alt="Perro feliz"
                  className="absolute inset-0 w-full h-full object-cover opacity-80 mix-blend-overlay"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-adoptly-dark via-transparent to-transparent flex flex-col justify-end p-16">
                  <h2 className="text-5xl font-extrabold text-white mb-4 leading-tight">Cada mascota <br /><span className="text-adoptly-neon">merece un hogar.</span></h2>
                  <p className="text-adoptly-light text-xl font-medium">Únete a miles de refugios y adoptantes marcando la diferencia hoy.</p>
                </div>
              </div>
            </div>
          } />
        )}

        {/* Adopter Routes */}
        {currentUser?.role === UserRole.ADOPTER && (
          <>
            <Route path="/" element={<Home />} />
            <Route path="/pet/:id" element={<PetProfile />} />
            <Route path="/adopt-form" element={<AdoptionForm />} />
            <Route path="/my-requests" element={<MyRequests />} />
            <Route path="/my-pet" element={<MyPet />} />
            <Route path="/lost-found" element={<LostFound />} />
            <Route path="*" element={<Navigate to="/" />} />
          </>
        )}

        {/* Shelter Routes */}
        {currentUser?.role === UserRole.SHELTER && (
          <>
            <Route path="/" element={<Dashboard />} />
            <Route path="/manage-pets" element={<ManagePets />} />
            <Route path="/shelter-requests" element={<ShelterRequests />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" />} />
          </>
        )}
      </Routes>
    </Layout>
  );
}

const App: React.FC = () => {
  return (
    <DataProvider>
      <ToastProvider>
        <HashRouter>
          <AppContent />
        </HashRouter>
      </ToastProvider>
    </DataProvider>
  );
};

export default App;