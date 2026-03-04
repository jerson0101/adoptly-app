import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { AdoptionRequest } from '../../types';

const AdoptionForm: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const petId = searchParams.get('petId');
  const { addRequest, getPetById, currentUser } = useData();

  const [formData, setFormData] = useState({
    fullName: currentUser?.name || '',
    dni: '',
    email: currentUser?.email || '',
    phone: '',
    address: '',
    homeType: 'Casa' as 'Casa' | 'Departamento' | 'Finca',
    reason: ''
  });

  const selectedPet = petId ? getPetById(petId) : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPet || !currentUser) return;

    const newRequest: AdoptionRequest = {
      id: `req-${Date.now()}`,
      petId: selectedPet.id,
      petName: selectedPet.name,
      petImage: selectedPet.images[0],
      userId: currentUser.id,
      status: 'Enviada',
      date: new Date().toISOString().split('T')[0],
      applicantName: formData.fullName,
      applicantDni: formData.dni,
      applicantPhone: formData.phone,
      applicantAddress: formData.address,
      homeType: formData.homeType,
      reason: formData.reason
    };

    const success = await addRequest(newRequest);

    if (success) {
      alert("¡Solicitud Enviada con Éxito! El refugio revisará tu perfil.");
      navigate('/my-requests');
    }
  };

  if (!selectedPet) {
    return <div className="text-center py-20">Por favor selecciona una mascota primero.</div>;
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-3xl shadow-soft border border-adoptly-muted/10 p-8 lg:p-10 animate-fade-in">
        <div className="flex items-center gap-4 mb-6">
          <img src={selectedPet.images[0]} className="w-16 h-16 rounded-xl object-cover" />
          <div>
            <h1 className="text-2xl font-extrabold text-adoptly-dark">Solicitud para {selectedPet.name}</h1>
            <p className="text-adoptly-muted font-medium text-sm">Estás a un paso de cambiar su vida.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-adoptly-dark border-b border-adoptly-bg pb-2">Información Personal</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-adoptly-dark mb-2">Nombre Completo</label>
                <input required type="text" className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-adoptly-neon focus:ring-2 focus:ring-adoptly-neon/20 outline-none transition-all bg-white text-adoptly-dark font-medium"
                  value={formData.fullName} onChange={e => setFormData({ ...formData, fullName: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-bold text-adoptly-dark mb-2">DNI / Cédula</label>
                <input required type="text" className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-adoptly-neon focus:ring-2 focus:ring-adoptly-neon/20 outline-none transition-all bg-white text-adoptly-dark font-medium"
                  value={formData.dni} onChange={e => setFormData({ ...formData, dni: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-bold text-adoptly-dark mb-2">Correo Electrónico</label>
                <input required type="email" className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-adoptly-neon focus:ring-2 focus:ring-adoptly-neon/20 outline-none transition-all bg-white text-adoptly-dark font-medium"
                  value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-bold text-adoptly-dark mb-2">Celular</label>
                <input required type="tel" className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-adoptly-neon focus:ring-2 focus:ring-adoptly-neon/20 outline-none transition-all bg-white text-adoptly-dark font-medium"
                  value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-adoptly-dark mb-2">Dirección Completa</label>
              <input required type="text" className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-adoptly-neon focus:ring-2 focus:ring-adoptly-neon/20 outline-none transition-all bg-white text-adoptly-dark font-medium"
                value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} />
            </div>
          </div>

          <div className="space-y-6 pt-4">
            <h3 className="text-lg font-bold text-adoptly-dark border-b border-adoptly-bg pb-2">Detalles del Hogar</h3>
            <div>
              <label className="block text-sm font-bold text-adoptly-dark mb-2">Tipo de Vivienda</label>
              <select className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-adoptly-neon focus:ring-2 focus:ring-adoptly-neon/20 outline-none transition-all bg-white text-adoptly-dark font-medium"
                value={formData.homeType} onChange={e => setFormData({ ...formData, homeType: e.target.value as any })}>
                <option value="Casa">Casa</option>
                <option value="Departamento">Departamento</option>
                <option value="Finca">Finca</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-adoptly-dark mb-2">¿Por qué quieres adoptar en estos momentos?</label>
              <textarea required rows={4} className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-adoptly-neon focus:ring-2 focus:ring-adoptly-neon/20 outline-none transition-all bg-white text-adoptly-dark font-medium"
                placeholder="Cuéntanos sobre tu motivación..."
                value={formData.reason} onChange={e => setFormData({ ...formData, reason: e.target.value })} />
            </div>
          </div>

          <div className="pt-6">
            <button type="submit" className="w-full bg-adoptly-neon hover:bg-adoptly-light text-adoptly-dark font-extrabold py-4 rounded-xl shadow-lg shadow-adoptly-neon/30 transition-transform transform hover:-translate-y-1">
              ENVIAR SOLICITUD
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdoptionForm;