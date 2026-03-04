import React from 'react';
import { Pet } from '../types';
import { Link } from 'react-router-dom';

interface PetCardProps {
  pet: Pet;
  matchScore?: number;
}

const PetCard: React.FC<PetCardProps> = ({ pet, matchScore }) => {
  return (
    <div className="group bg-white rounded-3xl shadow-soft hover:shadow-xl hover:shadow-adoptly-neon/10 transition-all duration-300 transform hover:-translate-y-1 overflow-hidden border border-adoptly-muted/10 flex flex-col h-full relative">
      <div className="relative h-64 overflow-hidden">
        <img 
          src={pet.images[0]} 
          alt={pet.name} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-adoptly-dark/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        {/* Match Badge - Top Right */}
        {matchScore && matchScore > 0 && (
          <div className="absolute top-4 right-4 bg-adoptly-neon text-adoptly-dark px-3 py-1.5 rounded-full text-xs font-extrabold shadow-lg z-10 animate-fade-in flex items-center gap-1">
             {matchScore}% Match
          </div>
        )}

        {/* Status Badge - Top Left (moved to avoid conflict) */}
        <span className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm px-3 py-1 text-xs font-bold rounded-full text-adoptly-dark shadow-sm">
          {pet.status}
        </span>
        
        <button className="absolute bottom-4 right-4 bg-white text-adoptly-muted hover:text-red-500 p-2.5 rounded-full shadow-lg translate-y-10 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 z-10">
          <span className="material-symbols-rounded text-xl block">favorite</span>
        </button>
      </div>
      
      <div className="p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="text-xl font-extrabold text-adoptly-dark leading-tight flex items-center gap-2">
               {pet.name}
               {/* Personality Icon based on energy/social */}
               {pet.energyLevel > 7 ? (
                  <span className="material-symbols-rounded text-adoptly-dark text-lg" title="Energético">bolt</span>
               ) : (
                  <span className="material-symbols-rounded text-adoptly-neon text-lg" title="Amigable">sentiment_satisfied</span>
               )}
            </h3>
            <p className="text-sm font-bold text-adoptly-muted">{pet.breed} • {pet.age} años</p>
          </div>
        </div>
        
        {/* Tags Logic */}
        <div className="flex flex-wrap gap-2 mt-3 mb-4">
           {pet.compatibleWithKids && (
              <span className="px-2.5 py-1 bg-green-50 text-green-700 text-[10px] font-bold rounded-lg border border-green-100">Niños OK</span>
           )}
           {pet.compatibleWithDogs && (
              <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-lg border border-blue-100">Perros OK</span>
           )}
           {pet.age < 1 && (
              <span className="px-2.5 py-1 bg-amber-50 text-amber-700 text-[10px] font-bold rounded-lg border border-amber-100">Cachorro</span>
           )}
           <span className="px-2.5 py-1 bg-adoptly-bg text-adoptly-dark/70 text-[10px] font-bold rounded-lg border border-adoptly-muted/10">{pet.size}</span>
        </div>

        <p className="text-sm text-adoptly-dark/70 line-clamp-2 mb-4 leading-relaxed">
           {pet.history.substring(0, 80)}...
        </p>

        <div className="mt-auto pt-2">
           <Link to={`/pet/${pet.id}`} className="block w-full text-center border-2 border-adoptly-neon text-adoptly-dark hover:bg-adoptly-neon font-extrabold py-3 px-4 rounded-xl transition-all duration-300">
             Ver Perfil
           </Link>
        </div>
      </div>
    </div>
  );
};

export default PetCard;