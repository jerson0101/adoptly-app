import React from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { supabase } from '../../services/supabase';

const Settings: React.FC = () => {
   const { currentUser } = useData(); // Assuming currentUser is available
   const [loading, setLoading] = React.useState(false);
   const { showToast } = useToast(); // Needs ToastContext import

   const [formData, setFormData] = React.useState({
      name: '',
      description: '',
      email: '',
      phone: '',
      facebook: '',
      instagram: '',
      address: ''
   });

   React.useEffect(() => {
      if (currentUser) {
         // Fetch existing shelter data
         const fetchShelter = async () => {
            const { data } = await supabase.from('shelters').select('*').eq('id', currentUser.id).single();
            const shelterData = data as any;
            if (shelterData) {
               setFormData({
                  name: shelterData.name || '',
                  description: shelterData.description || '',
                  email: currentUser.email || '', // Email usually from auth
                  phone: '', // Add phone col if exists
                  facebook: '',
                  instagram: '',
                  address: shelterData.location || ''
               });
            }
         };
         fetchShelter();
      }
   }, [currentUser]);

   const handleSave = async () => {
      if (!currentUser) return;
      setLoading(true);

      const updates = {
         id: currentUser.id,
         owner_id: currentUser.id,
         name: formData.name,
         description: formData.description,
         location: formData.address,
         updated_at: new Date().toISOString()
         // Add other fields if table supports them
      };

      const { error } = await supabase.from('shelters').upsert(updates);

      if (error) {
         console.error("Error updating settings:", error);
         showToast("Error al guardar cambios", "error");
      } else {
         showToast("Configuración guardada", "success");
      }
      setLoading(false);
   };

   return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
         <h1 className="text-3xl font-extrabold text-adoptly-dark">Configuración</h1>

         <div className="bg-white p-8 rounded-3xl shadow-soft border border-adoptly-muted/10 space-y-6">
            <div className="flex items-center gap-6">
               <div className="w-20 h-20 bg-adoptly-bg rounded-full overflow-hidden">
                  {/* Avatar placeholder */}
                  <img src={`https://ui-avatars.com/api/?name=${formData.name}&background=random`} alt="Avatar" className="w-full h-full object-cover" />
               </div>
               <button className="text-adoptly-muted hover:text-adoptly-neon font-bold text-sm">Cambiar Foto de Perfil</button>
            </div>

            <div className="grid grid-cols-1 gap-6">
               <div>
                  <label className="block text-sm font-bold text-adoptly-dark mb-1">Nombre del Refugio</label>
                  <input
                     value={formData.name}
                     onChange={e => setFormData({ ...formData, name: e.target.value })}
                     className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 bg-white text-adoptly-dark focus:border-adoptly-neon outline-none"
                  />
               </div>
               <div>
                  <label className="block text-sm font-bold text-adoptly-dark mb-1">Descripción</label>
                  <textarea
                     value={formData.description}
                     onChange={e => setFormData({ ...formData, description: e.target.value })}
                     className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 bg-white text-adoptly-dark focus:border-adoptly-neon outline-none" rows={3}
                  />
               </div>
               <div className="grid grid-cols-2 gap-6">
                  <div>
                     <label className="block text-sm font-bold text-adoptly-dark mb-1">Correo Electrónico</label>
                     <input
                        value={formData.email}
                        disabled
                        className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 bg-gray-50 text-adoptly-muted focus:border-adoptly-neon outline-none cursor-not-allowed"
                     />
                  </div>
                  <div>
                     <label className="block text-sm font-bold text-adoptly-dark mb-1">Celular</label>
                     <input
                        value={formData.phone}
                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 bg-white text-adoptly-dark focus:border-adoptly-neon outline-none"
                     />
                  </div>
               </div>
               {/* Socials logic omitted for now as table cols likely missing, keeping UI static or local state */}
            </div>

            <div className="pt-6 border-t border-adoptly-bg flex justify-end gap-3">
               <button className="px-6 py-3 rounded-xl font-bold text-adoptly-muted hover:bg-adoptly-bg">Cancelar</button>
               <button onClick={handleSave} disabled={loading} className="px-6 py-3 rounded-xl font-bold bg-adoptly-neon text-adoptly-dark hover:bg-adoptly-light shadow-lg disabled:opacity-50">
                  {loading ? 'Guardando...' : 'Guardar Cambios'}
               </button>
            </div>
         </div>
      </div>
   );
};

export default Settings;