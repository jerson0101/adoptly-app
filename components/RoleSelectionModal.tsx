import React from 'react';
import { UserRole } from '../types';

interface RoleSelectionModalProps {
    isOpen: boolean;
    userName: string;
    userAvatar?: string;
    onSelectRole: (role: UserRole) => void;
    isLoading?: boolean;
}

const RoleSelectionModal: React.FC<RoleSelectionModalProps> = ({
    isOpen,
    userName,
    userAvatar,
    onSelectRole,
    isLoading = false
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
            <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-fade-in">
                {/* Header */}
                <div className="bg-gradient-to-r from-adoptly-neon to-adoptly-light p-6 text-center">
                    {userAvatar && (
                        <img
                            src={userAvatar}
                            alt={userName}
                            className="w-20 h-20 rounded-full mx-auto mb-4 border-4 border-white shadow-lg"
                        />
                    )}
                    <h2 className="text-2xl font-extrabold text-adoptly-dark">
                        ¡Bienvenido a Adoptly!
                    </h2>
                    <p className="text-adoptly-dark/80 mt-1 font-medium">
                        Hola, {userName}
                    </p>
                </div>

                {/* Body */}
                <div className="p-6">
                    <h3 className="text-lg font-bold text-adoptly-dark text-center mb-6">
                        ¿Cómo quieres usar la plataforma?
                    </h3>

                    <div className="space-y-4">
                        {/* Shelter Option */}
                        <button
                            onClick={() => onSelectRole(UserRole.SHELTER)}
                            disabled={isLoading}
                            className="w-full p-5 bg-gradient-to-r from-purple-50 to-purple-100 border-2 border-purple-200 rounded-2xl hover:border-purple-400 hover:shadow-lg transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-purple-500 rounded-xl flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                                    <span className="material-symbols-rounded text-3xl">home</span>
                                </div>
                                <div className="text-left flex-1">
                                    <p className="font-bold text-adoptly-dark text-lg">Soy un Refugio</p>
                                    <p className="text-adoptly-muted text-sm">
                                        Quiero publicar mascotas en adopción y gestionar solicitudes
                                    </p>
                                </div>
                                <span className="material-symbols-rounded text-purple-400 group-hover:text-purple-600 text-2xl">
                                    chevron_right
                                </span>
                            </div>
                        </button>

                        {/* Adopter Option */}
                        <button
                            onClick={() => onSelectRole(UserRole.ADOPTER)}
                            disabled={isLoading}
                            className="w-full p-5 bg-gradient-to-r from-rose-50 to-rose-100 border-2 border-rose-200 rounded-2xl hover:border-rose-400 hover:shadow-lg transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-rose-500 rounded-xl flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                                    <span className="material-symbols-rounded text-3xl">favorite</span>
                                </div>
                                <div className="text-left flex-1">
                                    <p className="font-bold text-adoptly-dark text-lg">Quiero Adoptar</p>
                                    <p className="text-adoptly-muted text-sm">
                                        Busco adoptar una mascota y conectar con refugios
                                    </p>
                                </div>
                                <span className="material-symbols-rounded text-rose-400 group-hover:text-rose-600 text-2xl">
                                    chevron_right
                                </span>
                            </div>
                        </button>
                    </div>

                    {isLoading && (
                        <div className="mt-6 flex items-center justify-center gap-2 text-adoptly-muted">
                            <div className="w-5 h-5 border-2 border-adoptly-neon border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-sm font-medium">Creando tu perfil...</span>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 pb-6">
                    <p className="text-xs text-center text-adoptly-muted">
                        Al continuar, aceptas nuestros términos de servicio y política de privacidad.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default RoleSelectionModal;
