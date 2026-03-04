import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { analyzeImage, findMatchingPets, getAnalysisDescription, ImageAnalysisResult } from '../../services/cloudVisionService';
import GoogleMapComponent from '../../components/Map/GoogleMapComponent';
import { useData } from '../../context/DataContext';
import { LostPet } from '../../types';


const LostFound: React.FC = () => {
   const [searchParams, setSearchParams] = useSearchParams();
   const initialTab = (searchParams.get('tab') as 'lost' | 'found' | 'list') || 'lost';
   const { lostPets, addLostPet, removeLostPet, currentUser, userPets } = useData();

   const [activeTab, setActiveTab] = useState<'lost' | 'found' | 'list'>(initialTab);
   const [selectedImage, setSelectedImage] = useState<string | null>(null);
   const [analysisResult, setAnalysisResult] = useState<string | null>(null);
   const [isAnalyzing, setIsAnalyzing] = useState(false);
   const [alertActive, setAlertActive] = useState(false);

   // Matching State
   const [matchedPets, setMatchedPets] = useState<Array<{ pet: LostPet; similarity: number; source: 'lost' | 'adoption' }>>([]);
   const [showMatches, setShowMatches] = useState(false);

   // Map States
   const [userLocation, setUserLocation] = useState({ lat: 40.4168, lng: -3.7038 }); // Default Madrid
   const [selectedLocation, setSelectedLocation] = useState<{ lat: number, lng: number } | null>(null);
   const [selectedLostPet, setSelectedLostPet] = useState<LostPet | null>(null);

   // Form States for Activating Alert
   const [selectedMyPetId, setSelectedMyPetId] = useState('');
   const [description, setDescription] = useState('');
   const [contactPhone, setContactPhone] = useState(currentUser?.phone || '');

   // Get User Geolocation
   useEffect(() => {
      if (navigator.geolocation) {
         navigator.geolocation.getCurrentPosition(
            (position) => {
               setUserLocation({
                  lat: position.coords.latitude,
                  lng: position.coords.longitude
               });
            },
            () => console.log("Ubicación no disponible, usando defecto.")
         );
      }
   }, []);

   useEffect(() => {
      const tab = searchParams.get('tab') as 'lost' | 'found' | 'list';
      if (tab && tab !== activeTab) {
         setActiveTab(tab);
      }
   }, [searchParams]);

   const handleTabChange = (tab: 'lost' | 'found' | 'list') => {
      setActiveTab(tab);
      setSearchParams({ tab });
      if (tab !== 'list') setSelectedLostPet(null);
   };

   const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
         const reader = new FileReader();
         reader.onloadend = async () => {
            const base64String = reader.result as string;
            setSelectedImage(base64String);
            const base64Data = base64String.split(',')[1];

            setIsAnalyzing(true);
            setShowMatches(false);
            setMatchedPets([]);

            try {
               // 1. Analyze Image with Cloud Vision
               const analysis = await analyzeImage(base64Data);
               const description = getAnalysisDescription(analysis);
               setAnalysisResult(description);

               // 2. Find Matches in database and local lost pets
               const matches = await findMatchingPets(analysis, lostPets);
               setMatchedPets(matches);

               // Always show match results section, whether empty or not, to display feedback
               setShowMatches(true);
            } catch (error: any) {
               setAnalysisResult(`Error: ${error.message}`);
            }

            setIsAnalyzing(false);
         };
         reader.readAsDataURL(file);
      }
   };

   const handleMapClick = (lat: number, lng: number) => {
      setSelectedLocation({ lat, lng });
   };

   const handleActivateAlert = () => {
      if (!selectedMyPetId) {
         alert("Por favor selecciona una mascota.");
         return;
      }
      if (!selectedLocation) {
         alert("Por favor marca la ubicación en el mapa.");
         return;
      }
      if (!description.trim()) {
         alert("Por favor añade una descripción de cómo se perdió.");
         return;
      }
      if (!contactPhone.trim()) {
         alert("Por favor añade un número de contacto.");
         return;
      }

      const pet = userPets.find(p => p.id === selectedMyPetId);
      if (!pet) return;

      const newLostPet: LostPet = {
         id: `lost-${Date.now()}`,
         lat: selectedLocation.lat,
         lng: selectedLocation.lng,
         name: pet.name,
         breed: pet.breed,
         image: pet.images[0] || 'https://placehold.co/300x300?text=No+Image', // Fallback
         timeLost: 'Hace un momento',
         description: description,
         contactName: currentUser?.name || 'Usuario',
         contactPhone: contactPhone
      };

      addLostPet(newLostPet);
      setAlertActive(true);
      alert("¡Alerta Activada! Se han enviado correos a usuarios cercanos.");
   };

   const handleSelectLostPet = (pet: LostPet) => {
      setSelectedLocation({ lat: pet.lat, lng: pet.lng });
      setSelectedLostPet(pet);
   };

   if (alertActive) {
      return (
         <div className="max-w-xl mx-auto text-center py-20 animate-fade-in">
            <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse shadow-neon">
               <span className="material-symbols-rounded text-5xl text-red-600">notifications_active</span>
            </div>
            <h1 className="text-3xl font-extrabold text-adoptly-dark mb-2">ALERTA DE MASCOTA PERDIDA ACTIVADA</h1>
            <p className="text-adoptly-muted mb-8 font-medium">Hemos notificado a la comunidad. Tu mascota ahora aparece en la lista pública de perdidos.</p>
            <div className="h-48 rounded-2xl overflow-hidden mb-6 border border-adoptly-dark shadow-lg">
               <GoogleMapComponent center={selectedLocation || userLocation} markers={selectedLocation ? [{ ...selectedLocation, title: 'Tu Mascota' }] : []} mode="view" />
            </div>
            <div className="flex flex-col gap-3">
               <button onClick={() => { setAlertActive(false); handleTabChange('list'); }} className="bg-adoptly-dark text-white px-8 py-3 rounded-xl font-bold hover:bg-black transition-colors">
                  Ver en Lista de Perdidos
               </button>
               <button onClick={() => setAlertActive(false)} className="text-red-500 font-bold hover:underline">
                  Apagar Alerta (Encontrado)
               </button>
            </div>
         </div>
      );
   }

   return (
      <div className="max-w-5xl mx-auto space-y-8 pb-10">
         {/* Custom Tabs */}
         <div className="flex flex-col sm:flex-row bg-white p-1.5 rounded-2xl shadow-sm border border-adoptly-muted/10 gap-2 sm:gap-0">
            <button onClick={() => handleTabChange('lost')} className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all ${activeTab === 'lost' ? 'bg-red-500 text-white shadow-md' : 'text-adoptly-muted hover:bg-adoptly-bg'}`}>
               <span className="flex items-center justify-center gap-2">
                  <span className="material-symbols-rounded">campaign</span>
                  <span className="text-sm md:text-base">Perdida</span>
               </span>
            </button>
            <button onClick={() => handleTabChange('list')} className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all ${activeTab === 'list' ? 'bg-adoptly-dark text-white shadow-md' : 'text-adoptly-muted hover:bg-adoptly-bg'}`}>
               <span className="flex items-center justify-center gap-2">
                  <span className="material-symbols-rounded">format_list_bulleted</span>
                  <span className="text-sm md:text-base">Lista</span>
               </span>
            </button>
            <button onClick={() => handleTabChange('found')} className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all ${activeTab === 'found' ? 'bg-adoptly-neon text-adoptly-dark shadow-md' : 'text-adoptly-muted hover:bg-adoptly-bg'}`}>
               <span className="flex items-center justify-center gap-2">
                  <span className="material-symbols-rounded">search</span>
                  Encontraste una Mascota
               </span>
            </button>
         </div>

         {activeTab === 'lost' && (
            <div className="bg-white rounded-3xl shadow-soft border border-adoptly-muted/10 p-8 lg:p-12 animate-fade-in">
               <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                     <span className="material-symbols-rounded text-2xl">warning</span>
                  </div>
                  <div>
                     <h2 className="text-2xl font-bold text-adoptly-dark">Activar Alerta de Mascota</h2>
                     <p className="text-adoptly-muted font-medium">Notifica instantáneamente a todos los usuarios en un radio de 5km.</p>
                  </div>
               </div>

               <div className="space-y-6 max-w-2xl mx-auto">
                  <div>
                     <label className="block text-sm font-bold text-adoptly-dark mb-2">Selecciona tu Mascota Registrada</label>
                     <select
                        className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-red-500 outline-none bg-white text-adoptly-dark font-medium"
                        value={selectedMyPetId}
                        onChange={(e) => setSelectedMyPetId(e.target.value)}
                     >
                        <option value="">Seleccionar mascota...</option>
                        {userPets.length > 0 ? (
                           userPets.map(p => <option key={p.id} value={p.id}>{p.name} ({p.breed})</option>)
                        ) : (
                           <option disabled>No tienes mascotas registradas</option>
                        )}
                     </select>
                     {userPets.length === 0 && (
                        <p className="text-xs text-red-500 mt-2">
                           No tienes mascotas registradas. Ve a "Mi Mascota" para registrar una primero.
                        </p>
                     )}
                  </div>

                  <div>
                     <label className="block text-sm font-bold text-adoptly-dark mb-2">Ubicación (Última vez visto)</label>
                     <p className="text-xs text-adoptly-muted mb-2">Haz clic en el mapa para marcar dónde se perdió.</p>
                     <div className="h-64 bg-adoptly-bg rounded-2xl overflow-hidden border-2 border-adoptly-muted/20 relative">
                        <GoogleMapComponent
                           center={selectedLocation || userLocation}
                           onLocationSelect={handleMapClick}
                           markers={selectedLocation ? [{ ...selectedLocation, title: 'Ubicación Perdida' }] : []}
                           mode="select"
                        />
                     </div>
                  </div>

                  <div>
                     <label className="block text-sm font-bold text-adoptly-dark mb-2">
                        {selectedMyPetId ? `Cuéntanos cómo se perdió ${userPets.find(p => p.id === selectedMyPetId)?.name}` : 'Cuéntanos cómo se perdió'}
                     </label>
                     <textarea
                        className="w-full px-4 py-3 rounded-xl border border-adoptly-muted/30 focus:border-red-500 outline-none bg-white text-adoptly-dark font-medium placeholder-gray-400"
                        rows={3}
                        placeholder="Ej: Se asustó con fuegos artificiales y corrió hacia el parque..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                     />
                  </div>

                  <div>
                     <label className="block text-sm font-bold text-adoptly-dark mb-2">Número de Teléfono de Contacto</label>
                     <div className="flex items-center bg-white border border-adoptly-muted/30 rounded-xl px-4 py-3 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100">
                        <span className="material-symbols-rounded text-adoptly-muted mr-3">phone</span>
                        <input
                           type="tel"
                           className="w-full outline-none text-adoptly-dark font-medium placeholder-gray-400"
                           placeholder="Ej: 666-123-456"
                           value={contactPhone}
                           onChange={(e) => setContactPhone(e.target.value)}
                        />
                     </div>
                  </div>

                  <button onClick={handleActivateAlert} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl shadow-lg transition-transform transform hover:-translate-y-1 flex items-center justify-center gap-2 mt-4">
                     <span className="material-symbols-rounded">broadcast_on_personal</span>
                     ACTIVAR ALERTA AHORA
                  </button>
               </div>
            </div>
         )}

         {activeTab === 'list' && (
            <div className="bg-white rounded-3xl shadow-soft border border-adoptly-muted/10 overflow-hidden animate-fade-in flex flex-col md:flex-row h-[700px]">
               {/* Left List */}
               <div className="w-full md:w-1/3 border-r border-adoptly-muted/10 overflow-y-auto">
                  <div className="p-5 border-b bg-adoptly-bg font-extrabold text-adoptly-muted uppercase tracking-wider text-xs sticky top-0 z-10">
                     Mascotas Perdidas Recientes
                  </div>
                  {lostPets.map((pet) => (
                     <div
                        key={pet.id}
                        onClick={() => handleSelectLostPet(pet)}
                        className={`p-5 border-b border-adoptly-bg transition-colors flex gap-4 cursor-pointer group ${selectedLostPet?.id === pet.id ? 'bg-adoptly-light/10 border-l-4 border-l-adoptly-neon' : 'hover:bg-adoptly-light/5'}`}
                     >
                        <div className="w-16 h-16 bg-adoptly-muted/20 rounded-xl overflow-hidden flex-shrink-0 group-hover:scale-105 transition-transform">
                           <img src={pet.image} className="w-full h-full object-cover" alt={pet.name} />
                        </div>
                        <div className="flex-1 min-w-0">
                           <div className="flex justify-between items-start w-full">
                              <p className="font-bold text-adoptly-dark text-lg truncate">{pet.name}</p>
                              <span className="text-[10px] font-bold text-white bg-red-500 px-2 py-0.5 rounded-full whitespace-nowrap">PERDIDO</span>
                           </div>
                           <p className="text-xs text-red-500 font-bold mt-1 flex items-center gap-1">
                              <span className="material-symbols-rounded text-sm">schedule</span>
                              {pet.timeLost}
                           </p>
                           <p className="text-xs text-adoptly-muted mt-1 truncate">{pet.breed}</p>
                        </div>
                     </div>
                  ))}
                  {lostPets.length === 0 && (
                     <div className="p-8 text-center text-adoptly-muted">No hay mascotas perdidas reportadas actualmente.</div>
                  )}
               </div>

               {/* Right Map & Details */}
               <div className="flex-1 bg-adoptly-bg relative flex flex-col">
                  <div className="flex-1 relative">
                     <GoogleMapComponent
                        center={selectedLocation || userLocation}
                        markers={lostPets.map(p => ({ lat: p.lat, lng: p.lng, title: p.name }))}
                        mode="view"
                     />

                     {/* Default Overlay if no selection */}
                     {!selectedLostPet && (
                        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md p-3 rounded-xl shadow-lg border border-adoptly-muted/10 pointer-events-none">
                           <p className="text-xs font-bold text-adoptly-dark flex items-center gap-2">
                              <span className="w-3 h-3 rounded-full bg-adoptly-neon border border-adoptly-dark"></span>
                              Selecciona una mascota de la lista
                           </p>
                        </div>
                     )}

                     {/* Selected Pet Detail Card Overlay */}
                     {selectedLostPet && (
                        <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-md p-6 rounded-3xl shadow-neon border border-adoptly-muted/20 flex flex-col md:flex-row gap-6 animate-fade-in z-10 max-h-[60%] overflow-y-auto">
                           <div className="w-full md:w-32 md:h-32 flex-shrink-0 rounded-2xl overflow-hidden shadow-sm aspect-square">
                              <img src={selectedLostPet.image} className="w-full h-full object-cover" alt={selectedLostPet.name} />
                           </div>
                           <div className="flex-1">
                              <div className="flex justify-between items-start">
                                 <div>
                                    <h3 className="text-2xl font-extrabold text-adoptly-dark">{selectedLostPet.name}</h3>
                                    <p className="text-adoptly-muted font-bold">{selectedLostPet.breed}</p>
                                 </div>
                                 <button onClick={(e) => { e.stopPropagation(); setSelectedLostPet(null); }} className="md:hidden text-adoptly-muted hover:text-red-500">
                                    <span className="material-symbols-rounded">close</span>
                                 </button>
                              </div>

                              <div className="flex items-center gap-2 text-red-600 text-sm font-bold mt-1 mb-3">
                                 <span className="material-symbols-rounded text-lg">schedule</span>
                                 {selectedLostPet.timeLost}
                              </div>

                              <div className="bg-red-50 p-3 rounded-xl border border-red-100 mb-4">
                                 <p className="text-xs font-bold text-red-800 mb-1">Descripción de la pérdida:</p>
                                 <p className="text-adoptly-dark/80 text-sm leading-relaxed">{selectedLostPet.description}</p>
                              </div>

                              <div className="flex gap-3 flex-wrap">
                                 <button className="flex-1 bg-adoptly-neon text-adoptly-dark font-extrabold py-3 px-4 rounded-xl shadow-lg hover:bg-adoptly-light transition-colors flex items-center justify-center gap-2 text-sm">
                                    <span className="material-symbols-rounded text-lg">call</span>
                                    Llamar al {selectedLostPet.contactPhone}
                                 </button>

                                 {/* Mark as Found Button */}
                                 {currentUser && (
                                    <button
                                       onClick={(e) => {
                                          e.stopPropagation();
                                          if (confirm('¿Confirmas que encontraste a tu mascota? Se eliminará de la lista de perdidos.')) {
                                             removeLostPet(selectedLostPet.id);
                                             setSelectedLostPet(null);
                                          }
                                       }}
                                       className="flex-1 bg-green-500 text-white font-extrabold py-3 px-4 rounded-xl shadow-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-2 text-sm"
                                    >
                                       <span className="material-symbols-rounded text-lg">check_circle</span>
                                       ¡Encontré mi mascota!
                                    </button>
                                 )}

                                 <button onClick={() => setSelectedLostPet(null)} className="hidden md:block bg-white border-2 border-adoptly-muted/20 text-adoptly-muted font-bold py-2 px-4 rounded-xl hover:bg-adoptly-bg transition-colors">
                                    Cerrar
                                 </button>
                              </div>
                           </div>
                        </div>
                     )}
                  </div>
               </div>
            </div>
         )}

         {activeTab === 'found' && (
            <div className="bg-white rounded-3xl shadow-soft border border-adoptly-muted/10 p-8 lg:p-12 animate-fade-in">
               {/* Existing Found Logic */}
               <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-full bg-adoptly-neon/20 flex items-center justify-center text-adoptly-dark">
                     <span className="material-symbols-rounded text-2xl">smart_toy</span>
                  </div>
                  <div>
                     <h2 className="text-2xl font-bold text-adoptly-dark">IA Matcher - Encontré una Mascota</h2>
                     <p className="text-adoptly-muted font-medium">Sube una foto y nuestra IA buscará coincidencias en la base de datos de perdidos.</p>
                  </div>
               </div>

               <div className="border-3 border-dashed border-adoptly-muted/30 rounded-3xl p-12 text-center hover:bg-adoptly-bg transition-colors cursor-pointer group">
                  {!selectedImage ? (
                     <label className="cursor-pointer flex flex-col items-center">
                        <div className="w-20 h-20 bg-adoptly-light/20 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                           <span className="material-symbols-rounded text-4xl text-adoptly-muted">add_a_photo</span>
                        </div>
                        <p className="text-xl font-bold text-adoptly-dark">Subir foto de la mascota encontrada</p>
                        <p className="text-adoptly-muted text-sm mt-2">Formatos soportados: JPG, PNG</p>
                        <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                     </label>
                  ) : (
                     <div className="relative inline-block">
                        <img src={selectedImage} alt="Uploaded" className="max-h-96 rounded-2xl shadow-lg" />
                        <button onClick={() => { setSelectedImage(null); setAnalysisResult(null); }} className="absolute -top-4 -right-4 bg-white text-adoptly-dark p-2 rounded-full shadow-lg hover:text-red-500">
                           <span className="material-symbols-rounded">close</span>
                        </button>
                     </div>
                  )}
               </div>

               {isAnalyzing && (
                  <div className="mt-8 flex flex-col items-center">
                     <div className="w-10 h-10 border-4 border-adoptly-light border-t-adoptly-neon rounded-full animate-spin mb-4"></div>
                     <p className="text-center text-adoptly-dark font-bold animate-pulse">Cloud Vision está analizando características...</p>
                  </div>
               )}


               {/* Show Matches */}
               {showMatches && matchedPets.length > 0 && (
                  <div className="mt-8 animate-fade-in">
                     <h3 className="text-xl font-bold text-adoptly-dark mb-4 flex items-center gap-2">
                        <span className="material-symbols-rounded text-green-500">check_circle</span>
                        ¡Similitudes Encontradas! ({matchedPets.length})
                     </h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        {matchedPets.map(({ pet, similarity, source }) => (
                           <div key={pet.id} onClick={() => { handleSelectLostPet(pet); handleTabChange('list'); }} className={`border-2 rounded-xl p-4 flex gap-4 cursor-pointer hover:shadow-md transition-shadow group ${source === 'lost' ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
                              <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                                 <img src={pet.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform" alt={pet.name} />
                              </div>
                              <div className="flex-1">
                                 <div className="flex items-center gap-2">
                                    <p className="font-bold text-adoptly-dark">{pet.name}</p>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${source === 'lost' ? 'bg-red-500 text-white' : 'bg-adoptly-neon text-adoptly-dark'}`}>
                                       {source === 'lost' ? 'PERDIDO' : 'ADOPCIÓN'}
                                    </span>
                                 </div>
                                 <p className="text-xs text-adoptly-muted text-sm">{pet.breed}</p>
                                 <p className={`text-xs font-bold mt-2 flex items-center gap-1 ${source === 'lost' ? 'text-red-600' : 'text-green-700'}`}>
                                    <span className="material-symbols-rounded text-sm">auto_awesome</span>
                                    Coincidencia: {similarity}%
                                 </p>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
               )}

               {/* No Matches Found */}
               {showMatches && matchedPets.length === 0 && (
                  <div className="mt-8 p-6 bg-red-50 rounded-2xl border-2 border-red-100 text-center animate-fade-in">
                     <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <span className="material-symbols-rounded text-3xl text-red-500">search_off</span>
                     </div>
                     <h3 className="text-xl font-bold text-adoptly-dark">No pudimos encontrar a tu mascota</h3>
                     <p className="text-adoptly-muted mt-2">No hemos encontrado coincidencias precisas en nuestra base de datos por el momento.</p>
                     <p className="text-sm text-adoptly-muted mt-4">Te recomendamos revisar la "Lista de Perdidos" manualmente o intentarlo con otra foto.</p>
                  </div>
               )}

               {analysisResult && (
                  <div className="mt-8 p-6 bg-adoptly-dark rounded-2xl text-adoptly-neon font-mono text-sm shadow-xl relative overflow-hidden">
                     <div className="absolute top-0 right-0 p-4 opacity-10">
                        <span className="material-symbols-rounded text-8xl text-white">neurology</span>
                     </div>
                     <h4 className="text-white font-bold mb-4 border-b border-adoptly-muted/50 pb-2">Resultados del Análisis</h4>
                     <pre className="whitespace-pre-wrap">{analysisResult}</pre>
                  </div>
               )}
            </div>
         )}
      </div>
   );
};

export default LostFound;