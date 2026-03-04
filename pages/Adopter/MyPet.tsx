import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { MyPet as MyPetType } from '../../types';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import { supabase } from '../../services/supabase';

const MyPet: React.FC = () => {
   const { addUserPet } = useData();
   const navigate = useNavigate();
   const { showToast } = useToast();

   const [formData, setFormData] = useState({
      name: '',
      breed: '',
      species: '',
      color: '',
      age: '',
      weight: '',
      behavior: '',
      needs: 'Ninguna', // Default
      habits: '',
      images: [] as string[]
   });

   const [uploading, setUploading] = useState(false);
   const [filesToUpload, setFilesToUpload] = useState<File[]>([]);

   // Handle file selection
   const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
         const file = e.target.files[0];
         // Preview locally
         const url = URL.createObjectURL(file);

         setFormData(prev => ({ ...prev, images: [...prev.images, url] }));
         setFilesToUpload(prev => [...prev, file]);
      }
   };

   // Modified to remove both the URL and the corresponding File object
   const removeImage = (index: number) => {
      setFormData(prev => ({
         ...prev,
         images: prev.images.filter((_, i) => i !== index)
      }));
      setFilesToUpload(prev => prev.filter((_, i) => i !== index));
   };

   // Helper to upload a single file to Supabase Storage
   const uploadFile = async (file: File): Promise<string | null> => {
      try {
         const fileExt = file.name.split('.').pop();
         const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
         const filePath = `user-pets/${fileName}`;

         const { data, error } = await supabase.storage
            .from('pets')
            .upload(filePath, file);

         if (error) {
            console.error('Upload Error:', error);
            return null;
         }

         const { data: publicData } = supabase.storage
            .from('pets')
            .getPublicUrl(filePath);

         return publicData.publicUrl;
      } catch (error) {
         console.error('Upload Exception:', error);
         return null;
      }
   };

   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();

      if (formData.images.length === 0) {
         showToast("Por favor sube al menos una foto.", "error");
         return;
      }

      setUploading(true);

      // Upload all new files
      const uploadedUrls: string[] = [];
      for (const file of filesToUpload) {
         const url = await uploadFile(file);
         if (url) uploadedUrls.push(url);
      }

      // If we had existing URLs (not implemented yet for edit mode, but good practice), keep them?
      // For now, in "Add Mode", all images in formData.images are local blobs, so we replace them 
      // with the successfully uploaded URLs.

      if (uploadedUrls.length === 0 && filesToUpload.length > 0) {
         showToast("Hubo un error al subir las imágenes. Intenta de nuevo.", "error");
         setUploading(false);
         return;
      }

      const newMyPet: MyPetType = {
         id: `up-${Date.now()}`,
         name: formData.name,
         breed: formData.breed,
         species: formData.species,
         color: formData.color,
         age: Number(formData.age),
         weight: Number(formData.weight),
         behavior: formData.behavior,
         needs: formData.needs,
         habits: formData.habits,
         images: uploadedUrls // Use the Real Supabase URLs
      };

      await addUserPet(newMyPet);
      setUploading(false);
      showToast("¡Mascota Registrada Exitosamente!", "success");
      navigate('/lost-found?tab=lost');
   };

   return (
      <div className="max-w-4xl mx-auto">
         <div className="bg-white rounded-3xl shadow-soft border border-adoptly-muted/10 p-8 md:p-12 animate-fade-in">
            <div className="flex items-center gap-4 mb-8">
               <div className="w-14 h-14 bg-adoptly-light/20 rounded-2xl flex items-center justify-center text-adoptly-dark">
                  <span className="material-symbols-rounded text-3xl text-adoptly-muted">pets</span>
               </div>
               <div>
                  <h1 className="text-3xl font-extrabold text-adoptly-dark tracking-tight">Registrar Mi Mascota</h1>
                  <p className="text-adoptly-muted font-medium">Mantén la información de tu mascota segura en nuestra base de datos.</p>
               </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-10">
               {/* Section: Upload Photos */}
               <section>
                  <h3 className="text-lg font-bold text-adoptly-dark mb-4 flex items-center gap-2">
                     <span className="material-symbols-rounded text-adoptly-neon">add_a_photo</span>
                     Subir Fotos
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                     {formData.images.map((img, idx) => (
                        <div key={idx} className="aspect-square rounded-2xl overflow-hidden border border-adoptly-muted/20 relative group">
                           <img src={img} alt="Mascota" className="w-full h-full object-cover" />
                           <button type="button" onClick={() => removeImage(idx)} className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                              <span className="material-symbols-rounded text-sm">close</span>
                           </button>
                        </div>
                     ))}
                     <label className="aspect-square rounded-2xl border-2 border-dashed border-adoptly-muted/30 hover:border-adoptly-neon hover:bg-adoptly-light/10 transition-all cursor-pointer flex flex-col items-center justify-center text-adoptly-muted hover:text-adoptly-neon">
                        <span className="material-symbols-rounded text-3xl mb-1">add</span>
                        <span className="text-xs font-bold">Añadir Foto</span>
                        <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                     </label>
                  </div>
               </section>

               {/* Section: General Info */}
               <section>
                  <h3 className="text-lg font-bold text-adoptly-dark mb-4 border-b border-adoptly-bg pb-2">Información General</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     <div>
                        <label className="block text-sm font-bold text-adoptly-dark mb-2">Nombre de tu Mascota</label>
                        <input className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-adoptly-neon focus:ring-2 focus:ring-adoptly-neon/20 outline-none transition-all bg-white text-adoptly-dark font-medium"
                           required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="ej. Buddy" />
                     </div>
                     <div>
                        <label className="block text-sm font-bold text-adoptly-dark mb-2">Especie</label>
                        <select className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-adoptly-neon outline-none bg-white text-adoptly-dark font-medium"
                           value={formData.species} onChange={e => setFormData({ ...formData, species: e.target.value })}>
                           <option value="">Seleccionar Especie...</option>
                           <option value="Dog">Perro</option>
                           <option value="Cat">Gato</option>
                           <option value="Bird">Ave</option>
                           <option value="Other">Otro</option>
                        </select>
                     </div>
                     <div>
                        <label className="block text-sm font-bold text-adoptly-dark mb-2">Raza</label>
                        <input className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-adoptly-neon focus:ring-2 focus:ring-adoptly-neon/20 outline-none transition-all bg-white text-adoptly-dark font-medium"
                           required value={formData.breed} onChange={e => setFormData({ ...formData, breed: e.target.value })} placeholder="ej. Golden Retriever" />
                     </div>
                     <div>
                        <label className="block text-sm font-bold text-adoptly-dark mb-2">Color</label>
                        <input className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-adoptly-neon focus:ring-2 focus:ring-adoptly-neon/20 outline-none transition-all bg-white text-adoptly-dark font-medium"
                           required value={formData.color} onChange={e => setFormData({ ...formData, color: e.target.value })} placeholder="ej. Dorado" />
                     </div>
                     <div>
                        <label className="block text-sm font-bold text-adoptly-dark mb-2">Edad (Años)</label>
                        <input type="number" className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-adoptly-neon focus:ring-2 focus:ring-adoptly-neon/20 outline-none transition-all bg-white text-adoptly-dark font-medium"
                           required value={formData.age} onChange={e => setFormData({ ...formData, age: e.target.value })} placeholder="0" />
                     </div>
                     <div>
                        <label className="block text-sm font-bold text-adoptly-dark mb-2">Peso (kg)</label>
                        <input type="number" className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-adoptly-neon focus:ring-2 focus:ring-adoptly-neon/20 outline-none transition-all bg-white text-adoptly-dark font-medium"
                           required value={formData.weight} onChange={e => setFormData({ ...formData, weight: e.target.value })} placeholder="0.0" />
                     </div>
                  </div>
               </section>

               {/* Section: Details & Behavior */}
               <section>
                  <h3 className="text-lg font-bold text-adoptly-dark mb-4 border-b border-adoptly-bg pb-2">Detalles y Comportamiento</h3>

                  <div className="space-y-6">
                     <div>
                        <label className="block text-sm font-bold text-adoptly-dark mb-2">Comportamiento General</label>
                        <textarea className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-adoptly-neon focus:ring-2 focus:ring-adoptly-neon/20 outline-none transition-all bg-white text-adoptly-dark font-medium"
                           rows={3} required value={formData.behavior} onChange={e => setFormData({ ...formData, behavior: e.target.value })}
                           placeholder="Describe la personalidad de tu mascota..." />
                     </div>

                     <div>
                        <label className="block text-sm font-bold text-adoptly-dark mb-3">Necesidades Especiales (Elige una)</label>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                           {[
                              { val: 'Medicamento', label: 'Requiere Medicamento', icon: 'pill' },
                              { val: 'Alergias', label: 'Alergias', icon: 'coronavirus' },
                              { val: 'Discapacidad', label: 'Discapacidad Física', icon: 'accessible' }
                           ].map((opt) => (
                              <label key={opt.val} className={`cursor-pointer border-2 rounded-xl p-4 flex items-center gap-3 transition-all ${formData.needs === opt.val
                                 ? 'border-adoptly-neon bg-adoptly-light/20 text-adoptly-dark'
                                 : 'border-adoptly-muted/20 hover:border-adoptly-muted/50'
                                 }`}>
                                 <input type="radio" name="specialNeeds" value={opt.val}
                                    checked={formData.needs === opt.val}
                                    onChange={(e) => setFormData({ ...formData, needs: e.target.value })}
                                    className="w-5 h-5 accent-adoptly-neon" />
                                 <div className="flex items-center gap-2">
                                    <span className="material-symbols-rounded text-lg">{opt.icon}</span>
                                    <span className="font-bold text-sm">{opt.label}</span>
                                 </div>
                              </label>
                           ))}
                           {/* Option for None */}
                           <label className={`cursor-pointer border-2 rounded-xl p-4 flex items-center gap-3 transition-all ${formData.needs === 'Ninguna'
                              ? 'border-adoptly-dark bg-adoptly-dark text-white'
                              : 'border-adoptly-muted/20 hover:border-adoptly-muted/50'
                              }`}>
                              <input type="radio" name="specialNeeds" value="Ninguna"
                                 checked={formData.needs === 'Ninguna'}
                                 onChange={(e) => setFormData({ ...formData, needs: e.target.value })}
                                 className="w-5 h-5 accent-adoptly-neon" />
                              <span className="font-bold text-sm">Ninguna</span>
                           </label>
                        </div>
                     </div>

                     <div>
                        <label className="block text-sm font-bold text-adoptly-dark mb-2">Hábitos y Rutina</label>
                        <textarea className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-adoptly-neon focus:ring-2 focus:ring-adoptly-neon/20 outline-none transition-all bg-white text-adoptly-dark font-medium"
                           rows={3} required value={formData.habits} onChange={e => setFormData({ ...formData, habits: e.target.value })}
                           placeholder="ej. Pasea a las 7AM, duerme en su cama..." />
                     </div>
                  </div>
               </section>

               <div className="pt-4">
                  <button type="submit" className="w-full bg-adoptly-dark hover:bg-adoptly-neon hover:text-adoptly-dark text-white font-extrabold py-4 rounded-xl shadow-lg transition-all transform hover:-translate-y-1">
                     Registrar Mi Mascota
                  </button>
               </div>
            </form>
         </div>
      </div>
   );
};

export default MyPet;