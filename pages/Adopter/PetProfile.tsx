import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { Pet } from '../../types';

const PetProfile: React.FC = () => {
    const { pets } = useData();
    const { id } = useParams<{ id: string }>();
    const pet = pets.find(p => p.id === id);

    if (!pet) return <div>Mascota no encontrada</div>;

    // Logic to find similar pets (Simulated Matching Algorithm)
    const similarPets = pets
        .filter(p => p.id !== pet.id)
        .map(p => {
            const energyDiff = Math.abs(p.energyLevel - pet.energyLevel);
            const socDiff = Math.abs(p.sociabilityPets - pet.sociabilityPets);
            let score = 100 - (energyDiff * 3 + socDiff * 2) - Math.floor(Math.random() * 5);
            if (p.species !== pet.species) score -= 15;
            return { ...p, matchScore: Math.max(Math.min(score, 99), 60) };
        })
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, 4);

    const getPersonalityTags = (p: Pet) => {
        const tags = [];
        if (p.energyLevel > 7) tags.push('Activo');
        if (p.energyLevel < 4) tags.push('Tranquilo');
        if (p.sociabilityHumans > 8) tags.push('Sociable');
        if (p.sociabilityHumans < 5) tags.push('Timido');
        return tags.slice(0, 2);
    };

    // Helper for AI Personality Text
    const getAIPersonalityAnalysis = (p: Pet) => {
        if (p.energyLevel >= 7 && p.sociabilityHumans >= 7) {
            return {
                title: "Explorador Social",
                desc: `Nuestro análisis de IA identifica a ${p.name} como una compañera entusiasta. Muestra altos niveles de curiosidad pero con una base emocional estable. Es ideal para familias activas que disfrutan de paseos al aire libre pero que también valoran la interacción constante.`
            };
        } else if (p.energyLevel <= 4 && p.sociabilityHumans >= 6) {
            return {
                title: "Compañero Sereno",
                desc: `El perfil de ${p.name} indica una personalidad calmada y afectuosa. Disfruta de la compañía humana sin demandar actividad física excesiva. Perfecto para hogares tranquilos o departamentos.`
            };
        } else if (p.sociabilityHumans <= 5) {
            return {
                title: "Espíritu Independiente",
                desc: `${p.name} valora su espacio personal. Es leal a sus dueños pero necesita tiempo para entrar en confianza. Ideal para personas pacientes que buscan un vínculo profundo y respetuoso.`
            };
        } else {
            return {
                title: "Equilibrado y Leal",
                desc: `${p.name} muestra un balance perfecto entre juego y descanso. Se adapta fácilmente a nuevas rutinas y muestra una gran capacidad de aprendizaje.`
            };
        }
    };

    const aiAnalysis = getAIPersonalityAnalysis(pet);

    // Helper for C-BARQ Bars
    const StatBar = ({ label, value }: { label: string, value: number }) => {
        let textLabel = "Bajo";
        let colorClass = "bg-adoptly-muted"; // Default

        if (value >= 8) { textLabel = "Muy Alta"; colorClass = "bg-adoptly-neon"; }
        else if (value >= 6) { textLabel = "Alta"; colorClass = "bg-[#13F261]"; }
        else if (value >= 4) { textLabel = "Medio"; colorClass = "bg-adoptly-muted"; }
        else { textLabel = "Bajo"; colorClass = "bg-gray-400"; }

        return (
            <div className="mb-4">
                <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-adoptly-dark">{label}</span>
                    <span className={`text-xs font-bold ${value >= 6 ? 'text-adoptly-neon' : 'text-adoptly-muted'}`}>{textLabel}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div className={`h-2.5 rounded-full transition-all duration-1000 ${colorClass}`} style={{ width: `${value * 10}%` }}></div>
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-16 pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

                {/* LEFT COLUMN: Images & History (matches design) */}
                <div className="lg:col-span-7 space-y-8">
                    {/* Hero Image */}
                    <div className="relative rounded-3xl overflow-hidden aspect-[4/3] group shadow-soft">
                        <img src={pet.images[0]} alt={pet.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />

                        {/* Verified Badge */}
                        <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full flex items-center gap-2 shadow-sm">
                            <span className="material-symbols-rounded text-adoptly-neon text-xl">verified</span>
                            <span className="text-xs font-extrabold text-adoptly-dark tracking-wide">VERIFICADO POR ADOPTLY</span>
                        </div>

                        {/* Play Button Overlay */}
                        <button className="absolute bottom-6 right-6 w-14 h-14 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center text-adoptly-dark hover:scale-110 transition-transform shadow-lg group-hover:bg-adoptly-neon">
                            <span className="material-symbols-rounded text-3xl ml-1">play_arrow</span>
                        </button>
                    </div>

                    {/* Thumbnails */}
                    <div className="grid grid-cols-4 gap-4">
                        {pet.images.slice(0, 3).map((img, idx) => (
                            <div key={idx} className={`rounded-2xl overflow-hidden aspect-square border-2 cursor-pointer transition-all ${idx === 0 ? 'border-adoptly-neon ring-2 ring-adoptly-neon/20' : 'border-transparent hover:border-adoptly-muted/30'}`}>
                                <img src={img} className="w-full h-full object-cover" />
                            </div>
                        ))}
                        {/* Fake Video Thumbnail */}
                        <div className="rounded-2xl bg-gray-100 flex items-center justify-center aspect-square cursor-pointer hover:bg-gray-200 transition-colors">
                            <span className="material-symbols-rounded text-3xl text-adoptly-muted/50">videocam</span>
                        </div>
                    </div>

                    {/* History Section */}
                    <div className="pt-4">
                        <h3 className="text-xl font-extrabold text-adoptly-dark mb-4 flex items-center gap-2">
                            <span className="material-symbols-rounded text-adoptly-neon">history_edu</span>
                            Historia de {pet.name}
                        </h3>
                        <div className="bg-white p-8 rounded-3xl shadow-sm border border-adoptly-muted/10 leading-relaxed text-adoptly-dark/80 space-y-4">
                            <p>{pet.history || "Sin descripción disponible."}</p>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: Details & Stats */}
                <div className="lg:col-span-5 space-y-8 sticky top-24">

                    {/* Header Info */}
                    <div>
                        <div className="flex justify-between items-start">
                            <div>
                                <h1 className="text-5xl font-extrabold text-adoptly-dark tracking-tight mb-2">{pet.name}</h1>
                                <p className="text-lg text-adoptly-muted font-medium">{pet.breed} • {pet.gender}</p>
                            </div>
                            {/* Match Badge Circle */}
                            <div className="w-16 h-16 rounded-full bg-green-50 flex flex-col items-center justify-center border-2 border-adoptly-neon shadow-sm">
                                <span className="text-xl font-extrabold text-adoptly-dark">98%</span>
                                <span className="text-[9px] font-bold text-adoptly-muted uppercase">Match</span>
                            </div>
                        </div>

                        {/* Pills */}
                        <div className="flex gap-3 mt-4">
                            <div className="bg-gray-100 px-4 py-2 rounded-lg text-sm font-bold text-adoptly-dark flex items-center gap-2">
                                <span className="material-symbols-rounded text-base">cake</span> {pet.age} Años
                            </div>
                            <div className="bg-gray-100 px-4 py-2 rounded-lg text-sm font-bold text-adoptly-dark flex items-center gap-2">
                                <span className="material-symbols-rounded text-base">straighten</span> {pet.size} ({pet.weight}kg)
                            </div>
                        </div>

                        {/* Checks */}
                        <div className="flex flex-wrap gap-4 mt-6">
                            <div className="flex items-center gap-2 text-sm font-medium text-adoptly-dark/70">
                                <span className={`material-symbols-rounded text-lg ${pet.vaccinated ? 'text-adoptly-neon' : 'text-gray-300'}`}>check_circle</span>
                                Vacunada
                            </div>
                            <div className="flex items-center gap-2 text-sm font-medium text-adoptly-dark/70">
                                <span className={`material-symbols-rounded text-lg ${pet.sterilized ? 'text-adoptly-neon' : 'text-gray-300'}`}>check_circle</span>
                                Esterilizada
                            </div>
                        </div>
                    </div>

                    {/* AI Personality Card */}
                    <div className="bg-[#F0FDF4] border border-green-100 p-6 rounded-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <span className="material-symbols-rounded text-8xl text-adoptly-neon">psychology</span>
                        </div>
                        <div className="relative z-10">
                            <h3 className="font-bold text-adoptly-dark mb-3 flex items-center gap-2">
                                <span className="material-symbols-rounded text-adoptly-neon">auto_awesome</span>
                                Personalidad IA: {aiAnalysis.title}
                            </h3>
                            <p className="text-sm text-adoptly-dark/80 leading-relaxed">
                                {aiAnalysis.desc}
                            </p>
                        </div>
                    </div>

                    {/* C-BARQ Linear Stats */}
                    <div className="bg-white p-6 rounded-2xl border border-adoptly-muted/10 shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-adoptly-dark flex items-center gap-2">
                                <span className="material-symbols-rounded text-adoptly-muted">bar_chart</span>
                                Análisis C-BARQ
                            </h3>
                            <span className="text-[10px] font-bold text-gray-400 border px-2 py-0.5 rounded">Basado en Obs.</span>
                        </div>

                        <div className="space-y-1">
                            <StatBar label="Sociabilidad (humanos)" value={pet.sociabilityHumans} />
                            <StatBar label="Sociabilidad (mascotas)" value={pet.sociabilityPets} />
                            <StatBar label="Entrenabilidad" value={pet.trainability} />
                            <StatBar label="Nivel de energía" value={pet.energyLevel} />
                        </div>
                    </div>

                    {/* Special Needs / Alerts */}
                    {(pet.specialNeeds || pet.hypoallergenic) && (
                        <div className="bg-orange-50 border border-orange-100 p-5 rounded-2xl flex gap-4 items-start">
                            <div className="bg-orange-100 p-2 rounded-lg text-orange-500 shrink-0">
                                <span className="material-symbols-rounded">medical_services</span>
                            </div>
                            <div>
                                <h4 className="font-bold text-[#9c4221] text-sm mb-1">Necesidades Especiales</h4>
                                <p className="text-xs text-[#9c4221]/80 leading-relaxed">
                                    {pet.name} tiene sensibilidad digestiva leve. Requiere una dieta hipoalergénica estricta para evitar malestares estomacales. No requiere medicación diaria.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* CTA - Pass Pet ID in Query */}
                    {pet.status === 'Disponible' ? (
                        <Link to={`/adopt-form?petId=${pet.id}`} className="block w-full bg-adoptly-neon hover:bg-adoptly-light text-adoptly-dark font-extrabold text-center py-4 rounded-xl shadow-lg shadow-adoptly-neon/30 transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2">
                            Solicitar Adopción
                            <span className="material-symbols-rounded">arrow_forward</span>
                        </Link>
                    ) : (
                        <button disabled className="w-full bg-gray-300 text-gray-500 font-extrabold py-4 rounded-xl cursor-not-allowed">
                            No disponible ({pet.status})
                        </button>
                    )}

                </div>
            </div>

            {/* Matches Similares Section (Preserved) */}
            <div className="pt-10 border-t border-adoptly-muted/10">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h2 className="text-3xl font-extrabold text-adoptly-dark mb-2">Matches Similares</h2>
                        <p className="text-adoptly-muted font-medium">Mascotas con personalidades y necesidades compatibles</p>
                    </div>
                    <Link to="/" className="text-adoptly-neon font-bold flex items-center gap-1 hover:text-adoptly-light transition-colors">
                        Ver Todos <span className="material-symbols-rounded">arrow_forward</span>
                    </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {similarPets.length > 0 ? similarPets.map((simPet) => (
                        <Link to={`/pet/${simPet.id}`} key={simPet.id} className="group bg-white rounded-3xl p-3 shadow-soft border border-adoptly-muted/10 hover:shadow-xl hover:shadow-adoptly-neon/10 transition-all duration-300 transform hover:-translate-y-1 block">
                            <div className="relative aspect-square rounded-2xl overflow-hidden mb-4">
                                <img src={simPet.images[0]} alt={simPet.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full shadow-sm flex items-center gap-1">
                                    <span className="text-xs font-extrabold text-adoptly-dark">{simPet.matchScore}% Match</span>
                                </div>
                            </div>
                            <div className="px-2 pb-2">
                                <div className="flex justify-between items-baseline mb-1">
                                    <h3 className="text-xl font-extrabold text-adoptly-dark">{simPet.name}</h3>
                                    <span className="text-sm font-medium text-adoptly-muted">{simPet.age} años</span>
                                </div>
                                <p className="text-xs text-adoptly-dark/60 font-medium mb-3">{simPet.breed}</p>

                                <div className="flex flex-wrap gap-2">
                                    {getPersonalityTags(simPet).map(tag => (
                                        <span key={tag} className="px-2.5 py-1 bg-adoptly-bg text-adoptly-dark/80 text-[10px] uppercase tracking-wide font-bold rounded-lg group-hover:bg-adoptly-neon/20 group-hover:text-adoptly-dark transition-colors">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </Link>
                    )) : (
                        <div className="col-span-full py-10 text-center text-adoptly-muted font-medium bg-white rounded-3xl border border-dashed border-adoptly-muted/20">
                            No se encontraron coincidencias cercanas en este momento.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PetProfile;