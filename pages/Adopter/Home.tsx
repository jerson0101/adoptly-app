import React, { useState, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { Pet } from '../../types';
import PetCard from '../../components/PetCard';

type PersonalityType = 'calmado' | 'excitable' | 'ansioso' | 'reactivo';

const Home: React.FC = () => {
   const { pets } = useData(); // Fetch from Context

   // Filter States
   const [selectedPersonality, setSelectedPersonality] = useState<PersonalityType | null>(null);
   const [location, setLocation] = useState('');
   const [ageRange, setAgeRange] = useState<number>(15); // Max age slider
   const [selectedSize, setSelectedSize] = useState<string | null>(null);
   const [lifestyle, setLifestyle] = useState({
      kids: false,
      dogs: false,
      cats: false,
      hypoallergenic: false
   });

   // Mobile Filter Toggle State
   const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

   // AI Logic to determine Personality based on stats
   const getPetPersonality = (pet: Pet): PersonalityType => {
      if (pet.energyLevel <= 5 && pet.sociabilityHumans >= 6) return 'calmado';
      if (pet.energyLevel > 6 && pet.sociabilityHumans >= 6) return 'excitable';
      if (pet.sociabilityHumans <= 5) return 'ansioso';
      if (pet.energyLevel > 7) return 'reactivo';
      return 'calmado';
   };

   // Logic to calculate Match Percentage (0-100)
   const calculateMatchScore = (pet: Pet) => {
      let score = 75;
      let totalCriteria = 0;

      const petType = getPetPersonality(pet);
      if (selectedPersonality) {
         if (petType === selectedPersonality) {
            score += 20;
         } else {
            score -= 10;
         }
         totalCriteria++;
      }

      if (lifestyle.kids) { score += pet.compatibleWithKids ? 10 : -30; totalCriteria++; }
      if (lifestyle.dogs) { score += pet.compatibleWithDogs ? 5 : -10; totalCriteria++; }
      if (lifestyle.cats) { score += pet.compatibleWithCats ? 5 : -10; totalCriteria++; }
      if (lifestyle.hypoallergenic) { score += pet.hypoallergenic ? 15 : -40; totalCriteria++; }

      if (selectedSize) {
         score += pet.size === selectedSize ? 10 : -5;
         totalCriteria++;
      }

      if (pet.age <= ageRange) {
         score += 5;
      } else {
         score -= 10;
      }

      if (totalCriteria === 0) {
         return 85 + Math.floor(Math.random() * 10);
      }

      return Math.max(10, Math.min(score, 99));
   };

   const filteredAndScoredPets = useMemo(() => {
      return pets
         .filter(pet => {
            // Filter out Adopted pets from Home
            if (pet.status === 'Adoptado') return false;

            if (location && pet.location) {
               if (!pet.location.address?.toLowerCase().includes(location.toLowerCase())) return false;
            }
            if (pet.age > ageRange) return false;
            return true;
         })
         .map(pet => ({
            ...pet,
            score: calculateMatchScore(pet)
         }))
         .sort((a, b) => b.score - a.score);
   }, [pets, selectedPersonality, location, ageRange, selectedSize, lifestyle]);

   const PersonalityCard = ({ type, title, subtitle, icon }: { type: PersonalityType, title: string, subtitle: string, icon: string }) => {
      const isSelected = selectedPersonality === type;
      return (
         <div
            onClick={() => setSelectedPersonality(isSelected ? null : type)}
            className={`cursor-pointer rounded-2xl p-4 border-2 transition-all duration-200 flex items-center justify-between group ${isSelected
                  ? 'border-adoptly-neon bg-adoptly-neon/10 shadow-md'
                  : 'border-adoptly-muted/20 bg-white hover:border-adoptly-neon/50'
               }`}
         >
            <div className="flex items-center gap-3">
               <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isSelected ? 'bg-adoptly-dark text-adoptly-neon' : 'bg-adoptly-bg text-adoptly-dark group-hover:bg-adoptly-neon/20'}`}>
                  <span className="material-symbols-rounded text-xl">{icon}</span>
               </div>
               <div>
                  <h4 className="font-bold text-adoptly-dark text-sm leading-tight">{title}</h4>
                  <p className="text-xs text-adoptly-muted font-medium">{subtitle}</p>
               </div>
            </div>
            {isSelected && (
               <div className="w-6 h-6 bg-adoptly-neon rounded-full flex items-center justify-center text-adoptly-dark">
                  <span className="material-symbols-rounded text-sm font-bold">check</span>
               </div>
            )}
         </div>
      );
   };

   return (
      <div className="space-y-8">
         {/* Hero Section */}
         <div className="relative bg-adoptly-dark rounded-3xl overflow-hidden shadow-2xl h-80">
            <div className="absolute inset-0">
               <img
                  src="https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&q=80&w=2000"
                  className="w-full h-full object-cover opacity-40 mix-blend-overlay"
                  alt="Mascotas"
               />
               <div className="absolute inset-0 bg-gradient-to-r from-adoptly-dark via-adoptly-dark/80 to-transparent"></div>
            </div>
            <div className="relative z-10 p-10 h-full flex flex-col justify-center max-w-2xl">
               <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 leading-tight">
                  Encuentra a tu <span className="text-adoptly-neon">Compañero Ideal</span>
               </h1>
               <p className="text-gray-300 text-lg mb-0 font-medium leading-relaxed">
                  Utiliza nuestros filtros inteligentes y análisis de personalidad por IA para descubrir la mascota que mejor encaja con tu estilo de vida.
               </p>
            </div>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">

            {/* Mobile Filter Toggle Button */}
            <div className="lg:hidden">
               <button
                  onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
                  className="w-full bg-white border border-adoptly-muted/20 text-adoptly-dark font-bold py-3 px-4 rounded-xl shadow-sm flex items-center justify-between"
               >
                  <span className="flex items-center gap-2">
                     <span className="material-symbols-rounded text-adoptly-neon">tune</span>
                     Filtros de Búsqueda y Personalidad
                  </span>
                  <span className="material-symbols-rounded">
                     {isMobileFilterOpen ? 'expand_less' : 'expand_more'}
                  </span>
               </button>
            </div>

            {/* Sidebar Filter */}
            <aside className={`lg:col-span-1 space-y-6 ${!isMobileFilterOpen ? 'hidden lg:block' : ''}`}>
               <div className="bg-white rounded-3xl p-6 shadow-soft border border-adoptly-muted/10 lg:sticky lg:top-24">
                  {/* AI Personality Section */}
                  <div className="mb-8">
                     <div className="flex items-center gap-2 mb-4">
                        <span className="material-symbols-rounded text-adoptly-neon text-xl">auto_awesome</span>
                        <h3 className="font-extrabold text-lg text-adoptly-dark">Personalidad (IA)</h3>
                     </div>
                     <p className="text-xs text-adoptly-muted mb-4 leading-relaxed">
                        Selecciona los arquetipos de comportamiento que mejor encajen contigo.
                     </p>
                     <div className="space-y-3">
                        <PersonalityCard type="calmado" title="Calmado/Agradable" subtitle="Equilibrado y amigable" icon="sentiment_satisfied" />
                        <PersonalityCard type="excitable" title="Excitable/Hiperapegado" subtitle="Alta energía" icon="bolt" />
                        <PersonalityCard type="ansioso" title="Ansioso/Temeroso" subtitle="Necesita paciencia" icon="sentiment_dissatisfied" />
                        <PersonalityCard type="reactivo" title="Reactivo/Asertivo" subtitle="Protector y firme" icon="shield" />
                     </div>
                  </div>

                  {/* Location */}
                  <div className="mb-6">
                     <h3 className="font-bold text-adoptly-dark mb-3">Ubicación</h3>
                     <div className="relative">
                        <span className="absolute left-3 top-3 text-adoptly-muted material-symbols-rounded text-lg">location_on</span>
                        <input
                           type="text"
                           placeholder="Ciudad o Código Postal"
                           value={location}
                           onChange={(e) => setLocation(e.target.value)}
                           className="w-full pl-10 pr-4 py-3 bg-adoptly-bg rounded-xl border border-transparent focus:border-adoptly-neon focus:bg-white outline-none text-sm font-bold text-adoptly-dark placeholder-adoptly-muted/70 transition-all"
                        />
                     </div>
                  </div>

                  {/* Age Slider */}
                  <div className="mb-6">
                     <div className="flex justify-between items-center mb-3">
                        <h3 className="font-bold text-adoptly-dark">Edad Máxima</h3>
                        <span className="text-xs font-bold text-adoptly-neon bg-adoptly-dark px-2 py-0.5 rounded-md">{ageRange} años</span>
                     </div>
                     <input
                        type="range"
                        min="0"
                        max="20"
                        value={ageRange}
                        onChange={(e) => setAgeRange(parseInt(e.target.value))}
                        className="w-full h-2 bg-adoptly-bg rounded-lg appearance-none cursor-pointer accent-adoptly-neon"
                     />
                  </div>

                  {/* Size */}
                  <div className="mb-6">
                     <h3 className="font-bold text-adoptly-dark mb-3">Tamaño</h3>
                     <div className="grid grid-cols-4 gap-2">
                        {['Pequeño', 'Mediano', 'Grande', 'XL'].map((size) => {
                           const shortLabel = size === 'Pequeño' ? 'P' : size === 'Mediano' ? 'M' : size === 'Grande' ? 'G' : 'XL';
                           const isSelected = selectedSize === size;
                           return (
                              <button
                                 key={size}
                                 onClick={() => setSelectedSize(isSelected ? null : size)}
                                 className={`h-10 rounded-xl font-bold text-sm transition-all ${isSelected ? 'bg-adoptly-neon text-adoptly-dark shadow-neon' : 'bg-white border border-adoptly-muted/20 text-adoptly-muted hover:border-adoptly-muted'}`}
                              >
                                 {shortLabel}
                              </button>
                           );
                        })}
                     </div>
                  </div>

                  {/* Lifestyle Checkboxes */}
                  <div>
                     <h3 className="font-bold text-adoptly-dark mb-3">Estilo de Vida</h3>
                     <div className="space-y-3">
                        {[
                           { key: 'kids', label: 'Compatible con niños' },
                           { key: 'dogs', label: 'Compatible con perros' },
                           { key: 'cats', label: 'Compatible con gatos' },
                           { key: 'hypoallergenic', label: 'Hipoalergénico' },
                        ].map((item) => (
                           <label key={item.key} className="flex items-center gap-3 cursor-pointer group">
                              <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${lifestyle[item.key as keyof typeof lifestyle] ? 'bg-adoptly-neon border-adoptly-neon' : 'border-adoptly-muted/30 bg-white group-hover:border-adoptly-muted'}`}>
                                 {lifestyle[item.key as keyof typeof lifestyle] && <span className="material-symbols-rounded text-sm text-adoptly-dark font-bold">check</span>}
                              </div>
                              <input
                                 type="checkbox"
                                 className="hidden"
                                 checked={lifestyle[item.key as keyof typeof lifestyle]}
                                 onChange={() => setLifestyle(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof lifestyle] }))}
                              />
                              <span className="text-sm text-adoptly-dark font-medium">{item.label}</span>
                           </label>
                        ))}
                     </div>
                  </div>
               </div>
            </aside>

            {/* Results Grid */}
            <main className="lg:col-span-3">
               <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-extrabold text-adoptly-dark">Resultados <span className="text-adoptly-muted text-lg font-medium ml-2">({filteredAndScoredPets.length})</span></h2>
                  <div className="flex gap-2">
                     {(selectedPersonality || location || selectedSize || Object.values(lifestyle).some(Boolean)) && (
                        <button
                           onClick={() => {
                              setSelectedPersonality(null);
                              setLocation('');
                              setAgeRange(15);
                              setSelectedSize(null);
                              setLifestyle({ kids: false, dogs: false, cats: false, hypoallergenic: false });
                           }}
                           className="text-sm font-bold text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors"
                        >
                           Limpiar Filtros
                        </button>
                     )}
                  </div>
               </div>

               {filteredAndScoredPets.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                     {filteredAndScoredPets.map(pet => (
                        <PetCard key={pet.id} pet={pet} matchScore={pet.score} />
                     ))}
                  </div>
               ) : (
                  <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-adoptly-muted/30">
                     <div className="w-20 h-20 bg-adoptly-bg rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="material-symbols-rounded text-4xl text-adoptly-muted/50">search_off</span>
                     </div>
                     <h3 className="text-xl font-bold text-adoptly-dark">No se encontraron mascotas</h3>
                     <p className="text-adoptly-muted mt-2">Intenta ajustar tus filtros de búsqueda.</p>
                  </div>
               )}
            </main>
         </div>
      </div>
   );
};

export default Home;