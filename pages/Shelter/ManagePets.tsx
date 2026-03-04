import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Pet, PetStatus } from '../../types';
import GoogleMapComponent from '../../components/Map/GoogleMapComponent';
import { supabase } from '../../services/supabase';

const ManagePets: React.FC = () => {
    const { pets, addPet, updatePet } = useData();
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    // Expanded Form State
    const initialFormState = {
        name: '',
        breed: '',
        species: 'Dog',
        age: 1,
        size: 'Pequeño',
        gender: 'Macho',
        history: '',
        images: [] as string[],
        // C-BARQ
        energyLevel: 5,
        sociabilityHumans: 5,
        sociabilityPets: 5,
        trainability: 5,
        // Status & Health
        status: PetStatus.AVAILABLE,
        vaccinated: true,
        sterilized: true,
        specialNeeds: false,
        specialNeedsDesc: '',
        // Location
        location: { lat: 40.4167, lng: -3.7037 }
    };

    const [formData, setFormData] = useState(initialFormState);
    const [uploading, setUploading] = useState(false);
    const [filesToUpload, setFilesToUpload] = useState<File[]>([]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            // Create fake local URL for preview
            const url = URL.createObjectURL(file);
            setFormData(prev => ({ ...prev, images: [...prev.images, url] }));
            setFilesToUpload(prev => [...prev, file]);
        }
    };

    const removeImage = (index: number) => {
        setFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
        setFilesToUpload(prev => prev.filter((_, i) => i !== index));
    };

    const openAddModal = () => {
        setEditingId(null);
        setFormData(initialFormState);
        setFilesToUpload([]);
        setShowModal(true);
    };

    const handleEdit = (pet: Pet) => {
        setEditingId(pet.id);
        setFormData({
            name: pet.name,
            breed: pet.breed,
            species: pet.species,
            age: pet.age,
            size: pet.size,
            gender: pet.gender,
            history: pet.history,
            images: pet.images,
            energyLevel: pet.energyLevel,
            sociabilityHumans: pet.sociabilityHumans,
            sociabilityPets: pet.sociabilityPets,
            trainability: pet.trainability,
            status: pet.status,
            vaccinated: pet.vaccinated,
            sterilized: pet.sterilized,
            specialNeeds: pet.specialNeeds,
            specialNeedsDesc: '',
            location: pet.location ? { lat: pet.location.lat, lng: pet.location.lng } : { lat: 40.4167, lng: -3.7037 }
        });
        setFilesToUpload([]); // We don't support re-uploading existing images for now in this simple edit flow
        setShowModal(true);
    };

    // Helper to upload a single file to Supabase Storage
    const uploadFile = async (file: File): Promise<string | null> => {
        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
            const filePath = `shelter-pets/${fileName}`;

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

    const handleSave = async () => {
        // Validation basic
        if (formData.images.length === 0) {
            alert("Por favor sube al menos una foto.");
            return;
        }
        if (!formData.name) {
            alert("El nombre es obligatorio.");
            return;
        }

        setUploading(true);
        const uploadedUrls: string[] = [];

        // Upload new files
        for (const file of filesToUpload) {
            const url = await uploadFile(file);
            if (url) uploadedUrls.push(url);
        }

        // Construct final image list
        // If editing, we might Keep existing URLs (that are not local blobs)
        // For simplicity, effectively we mix existing (if URL) + new uploaded
        // But since we didn't implement sophisticated "keep vs delete" tracking for edit mode yet:
        // In "Add Mode": formData.images are blobs, we replace them with uploadedUrls.
        // In "Edit Mode": formData.images might be real URLs mixed with blobs? 
        // For now, let's assume Add Mode is priority or simpler:

        let finalImages = [...formData.images];

        if (filesToUpload.length > 0) {
            // Replace the *newly added* blob URLs with real URLs
            // This is tricky if we deleted some in between.
            // Simpler approach: If we have new files, we assume the formData.images (blobs) correspond to them.
            // We'll replace the last N images with the N uploaded URLs.

            // Actually, the best way for now given the constraints:
            // If we are adding, use uploadedUrls.
            // If we are editing, we keep existing valid URLs and append new ones.

            const existingRealUrls = formData.images.filter(img => !img.startsWith('blob:'));
            finalImages = [...existingRealUrls, ...uploadedUrls];
        }

        const petData: Pet = {
            id: editingId || `p-${Date.now()}`,
            name: formData.name,
            breed: formData.breed,
            species: formData.species,
            age: Number(formData.age),
            size: formData.size as any,
            gender: formData.gender as any,
            weight: 5,
            status: formData.status,
            images: finalImages,
            history: formData.history || 'Sin historia registrada.',
            vaccinated: formData.vaccinated,
            sterilized: formData.sterilized,
            specialNeeds: formData.specialNeeds,
            energyLevel: Number(formData.energyLevel),
            sociabilityHumans: Number(formData.sociabilityHumans),
            sociabilityPets: Number(formData.sociabilityPets),
            trainability: Number(formData.trainability),
            shelterId: 's1',
            location: { ...formData.location, address: 'Ubicación seleccionada' },
            compatibleWithKids: Number(formData.sociabilityHumans) > 7,
            compatibleWithDogs: Number(formData.sociabilityPets) > 7,
            compatibleWithCats: false,
            hypoallergenic: false
        };

        if (editingId) {
            updatePet(petData);
        } else {
            addPet(petData);
        }

        setUploading(false);
        setShowModal(false);
        setFormData(initialFormState);
        setFilesToUpload([]);
        setEditingId(null);
        alert("¡Mascota guardada exitosamente!");
    };

    // Helper to get text label for sliders
    const getLevelLabel = (val: number) => {
        if (val >= 8) return <span className="text-adoptly-neon font-bold">Muy Alto</span>;
        if (val >= 6) return <span className="text-[#13F261] font-bold">Alto</span>;
        if (val >= 4) return <span className="text-yellow-600 font-bold">Medio</span>;
        return <span className="text-gray-400 font-bold">Bajo</span>;
    };

    return (
        <>
            <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-extrabold text-adoptly-dark">Gestionar Mascotas</h1>
                    <button onClick={openAddModal} className="bg-adoptly-neon text-adoptly-dark px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-adoptly-light transition-colors flex items-center gap-2">
                        <span className="material-symbols-rounded">add</span>
                        Añadir Nueva Mascota
                    </button>
                </div>

                <div className="bg-white rounded-3xl shadow-soft border border-adoptly-muted/10 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-adoptly-bg text-adoptly-muted font-bold text-xs uppercase">
                            <tr>
                                <th className="px-6 py-4">Nombre</th>
                                <th className="px-6 py-4">Evaluación</th>
                                <th className="px-6 py-4">Estado</th>
                                <th className="px-6 py-4">Salud</th>
                                <th className="px-6 py-4">Acción</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-adoptly-bg">
                            {pets.map(pet => (
                                <tr key={pet.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 font-bold text-adoptly-dark">
                                        <div className="flex items-center gap-3">
                                            <img src={pet.images[0]} className="w-10 h-10 rounded-lg object-cover" />
                                            <div>
                                                {pet.name}
                                                <div className="text-xs text-adoptly-muted font-normal">{pet.breed}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-1">
                                            {/* Mini C-BARQ Visual */}
                                            <div className="w-1 h-4 bg-gray-200 rounded-full overflow-hidden" title="Energía">
                                                <div className="bg-adoptly-neon h-full" style={{ height: `${pet.energyLevel * 10}%` }}></div>
                                            </div>
                                            <div className="w-1 h-4 bg-gray-200 rounded-full overflow-hidden" title="Soc. Humanos">
                                                <div className="bg-blue-400 h-full" style={{ height: `${pet.sociabilityHumans * 10}%` }}></div>
                                            </div>
                                            <div className="w-1 h-4 bg-gray-200 rounded-full overflow-hidden" title="Soc. Pets">
                                                <div className="bg-orange-400 h-full" style={{ height: `${pet.sociabilityPets * 10}%` }}></div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${pet.status === PetStatus.AVAILABLE ? 'bg-green-100 text-green-700' :
                                            pet.status === PetStatus.FOSTERED ? 'bg-orange-100 text-orange-700' :
                                                pet.status === PetStatus.MEDICAL_PROCESS ? 'bg-gray-200 text-gray-600' :
                                                    'bg-blue-100 text-blue-700'
                                            }`}>
                                            {pet.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            {pet.vaccinated && <span className="material-symbols-rounded text-green-500 text-lg" title="Vacunado">vaccines</span>}
                                            {pet.sterilized && <span className="material-symbols-rounded text-green-500 text-lg" title="Esterilizado">content_cut</span>}
                                            {pet.specialNeeds && <span className="material-symbols-rounded text-orange-500 text-lg" title="Cuidados Especiales">medical_services</span>}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <button onClick={() => handleEdit(pet)} className="text-adoptly-muted hover:text-adoptly-neon font-bold text-sm">
                                            Editar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* content end */}
            </div>

            {
                showModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-adoptly-dark/60 backdrop-blur-sm p-4">
                        <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto border border-adoptly-neon/20 animate-fade-in flex flex-col relative">

                            <div className="sticky top-0 bg-white z-10 px-8 py-5 border-b border-adoptly-bg flex justify-between items-center">
                                <h2 className="text-2xl font-extrabold text-adoptly-dark flex items-center gap-2">
                                    <span className="material-symbols-rounded text-adoptly-neon">pets</span>
                                    {editingId ? 'Editar Mascota' : 'Añadir Nueva Mascota'}
                                </h2>
                                <button onClick={() => setShowModal(false)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-red-100 hover:text-red-500 transition-colors">
                                    <span className="material-symbols-rounded">close</span>
                                </button>
                            </div>

                            <div className="p-8 space-y-10">

                                {/* 1. Photos Section */}
                                <section>
                                    <h3 className="text-lg font-bold text-adoptly-dark mb-4 flex items-center gap-2">
                                        <span className="material-symbols-rounded text-adoptly-muted">add_a_photo</span>
                                        Galería de Fotos
                                    </h3>
                                    <div className="flex gap-4 overflow-x-auto pb-2">
                                        {formData.images.map((img, idx) => (
                                            <div key={idx} className="w-32 h-32 flex-shrink-0 rounded-2xl overflow-hidden relative group border border-adoptly-muted/20">
                                                <img src={img} className="w-full h-full object-cover" />
                                                <button onClick={() => removeImage(idx)} className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                                                    <span className="material-symbols-rounded text-sm">close</span>
                                                </button>
                                            </div>
                                        ))}
                                        <label className="w-32 h-32 flex-shrink-0 rounded-2xl border-2 border-dashed border-adoptly-muted/30 hover:border-adoptly-neon hover:bg-adoptly-light/10 transition-all cursor-pointer flex flex-col items-center justify-center text-adoptly-muted hover:text-adoptly-neon">
                                            <span className="material-symbols-rounded text-3xl mb-1">add</span>
                                            <span className="text-xs font-bold text-center px-2">Subir Foto</span>
                                            <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                                        </label>
                                    </div>
                                </section>

                                {/* 2. General Data */}
                                <section>
                                    <h3 className="text-lg font-bold text-adoptly-dark mb-4 border-b border-adoptly-bg pb-2">Datos Generales</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold mb-1 text-adoptly-dark uppercase tracking-wide">Nombre</label>
                                            <input className="w-full border border-adoptly-muted/20 rounded-xl px-4 py-2.5 bg-adoptly-bg focus:bg-white focus:border-adoptly-neon outline-none transition-colors font-medium"
                                                value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Ej. Max" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold mb-1 text-adoptly-dark uppercase tracking-wide">Especie</label>
                                            <select className="w-full border border-adoptly-muted/20 rounded-xl px-4 py-2.5 bg-adoptly-bg focus:bg-white focus:border-adoptly-neon outline-none transition-colors font-medium"
                                                value={formData.species} onChange={e => setFormData({ ...formData, species: e.target.value })}>
                                                <option>Dog</option>
                                                <option>Cat</option>
                                                <option>Bird</option>
                                                <option>Otro</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold mb-1 text-adoptly-dark uppercase tracking-wide">Raza</label>
                                            <input className="w-full border border-adoptly-muted/20 rounded-xl px-4 py-2.5 bg-adoptly-bg focus:bg-white focus:border-adoptly-neon outline-none transition-colors font-medium"
                                                value={formData.breed} onChange={e => setFormData({ ...formData, breed: e.target.value })} placeholder="Ej. Mestizo" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-bold mb-1 text-adoptly-dark uppercase tracking-wide">Edad (Años)</label>
                                                <input type="number" className="w-full border border-adoptly-muted/20 rounded-xl px-4 py-2.5 bg-adoptly-bg focus:bg-white focus:border-adoptly-neon outline-none transition-colors font-medium"
                                                    value={formData.age} onChange={e => setFormData({ ...formData, age: Number(e.target.value) })} />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold mb-1 text-adoptly-dark uppercase tracking-wide">Sexo</label>
                                                <select className="w-full border border-adoptly-muted/20 rounded-xl px-4 py-2.5 bg-adoptly-bg focus:bg-white focus:border-adoptly-neon outline-none transition-colors font-medium"
                                                    value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value as any })}>
                                                    <option>Macho</option>
                                                    <option>Hembra</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold mb-1 text-adoptly-dark uppercase tracking-wide">Tamaño</label>
                                            <select className="w-full border border-adoptly-muted/20 rounded-xl px-4 py-2.5 bg-adoptly-bg focus:bg-white focus:border-adoptly-neon outline-none transition-colors font-medium"
                                                value={formData.size} onChange={e => setFormData({ ...formData, size: e.target.value as any })}>
                                                <option>Pequeño</option>
                                                <option>Mediano</option>
                                                <option>Grande</option>
                                                <option>XL</option>
                                            </select>
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-xs font-bold mb-1 text-adoptly-dark uppercase tracking-wide">Historia / Bio</label>
                                            <textarea className="w-full border border-adoptly-muted/20 rounded-xl px-4 py-2.5 bg-adoptly-bg focus:bg-white focus:border-adoptly-neon outline-none transition-colors font-medium" rows={3}
                                                value={formData.history} onChange={e => setFormData({ ...formData, history: e.target.value })} placeholder="Describe su personalidad y pasado..."></textarea>
                                        </div>
                                    </div>
                                </section>

                                {/* 2.5 Location */}
                                <section>
                                    <h3 className="text-lg font-bold text-adoptly-dark mb-4 border-b border-adoptly-bg pb-2">Ubicación del Refugio / Mascota</h3>
                                    <div className="h-64 rounded-xl overflow-hidden border border-adoptly-muted/20">
                                        <GoogleMapComponent
                                            mode="select"
                                            initialLocation={formData.location}
                                            onLocationSelect={(lat, lng) => setFormData({ ...formData, location: { lat, lng } })}
                                        />
                                    </div>
                                    <p className="text-xs text-adoptly-muted mt-2 flex items-center gap-1">
                                        <span className="material-symbols-rounded text-sm">info</span>
                                        Haz clic en el mapa para actualizar la ubicación.
                                    </p>
                                </section>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    {/* 3. C-BARQ Evaluation */}
                                    <section>
                                        <div className="flex items-center justify-between mb-4 border-b border-adoptly-bg pb-2">
                                            <h3 className="text-lg font-bold text-adoptly-dark">Evaluación C-BARQ</h3>
                                            <span className="bg-adoptly-neon text-adoptly-dark text-[10px] font-bold px-2 py-0.5 rounded uppercase">IA MATCH</span>
                                        </div>

                                        <div className="space-y-6 bg-gray-50 p-6 rounded-2xl border border-gray-100">
                                            {[
                                                { label: 'Nivel de Energía', key: 'energyLevel' },
                                                { label: 'Sociabilidad (Personas)', key: 'sociabilityHumans' },
                                                { label: 'Sociabilidad (Mascotas)', key: 'sociabilityPets' },
                                                { label: 'Entrenabilidad', key: 'trainability' }
                                            ].map((item) => (
                                                <div key={item.key}>
                                                    <div className="flex justify-between mb-2">
                                                        <span className="text-xs font-bold text-adoptly-dark uppercase">{item.label}</span>
                                                        <span className="text-xs">{getLevelLabel(formData[item.key as keyof typeof formData] as number)}</span>
                                                    </div>
                                                    <input
                                                        type="range" min="1" max="10"
                                                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-adoptly-neon"
                                                        value={formData[item.key as keyof typeof formData] as number}
                                                        onChange={(e) => setFormData({ ...formData, [item.key]: Number(e.target.value) })}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </section>

                                    {/* 4. Status & Health */}
                                    <section className="space-y-6">
                                        <div>
                                            <h3 className="text-lg font-bold text-adoptly-dark mb-4 border-b border-adoptly-bg pb-2">Estado Actual</h3>
                                            <div className="space-y-2">
                                                {[PetStatus.AVAILABLE, PetStatus.FOSTERED, PetStatus.MEDICAL_PROCESS].map((status) => (
                                                    <label key={status} className={`flex items-center gap-3 cursor-pointer p-3 rounded-xl border transition-all ${formData.status === status ? 'border-adoptly-neon bg-adoptly-light/10' : 'border-gray-200 hover:bg-gray-50'}`}>
                                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${formData.status === status ? 'border-adoptly-neon' : 'border-gray-300'}`}>
                                                            {formData.status === status && <div className="w-2.5 h-2.5 bg-adoptly-neon rounded-full"></div>}
                                                        </div>
                                                        <input type="radio" name="status" className="hidden"
                                                            checked={formData.status === status}
                                                            onChange={() => setFormData({ ...formData, status: status })}
                                                        />
                                                        <span className={`text-sm font-bold ${formData.status === status ? 'text-adoptly-dark' : 'text-gray-500'}`}>
                                                            {status === PetStatus.AVAILABLE ? 'Disponible para Adopción' :
                                                                status === PetStatus.FOSTERED ? 'En Hogar de Acogida' : 'En Proceso Médico'}
                                                        </span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <h3 className="text-lg font-bold text-adoptly-dark mb-4 border-b border-adoptly-bg pb-2">Salud y Cuidados</h3>
                                            <div className="space-y-4">
                                                <div className="flex items-center justify-between">
                                                    <span className="font-bold text-sm text-adoptly-dark">Vacunado</span>
                                                    <label className="relative inline-flex items-center cursor-pointer">
                                                        <input type="checkbox" className="sr-only peer" checked={formData.vaccinated} onChange={e => setFormData({ ...formData, vaccinated: e.target.checked })} />
                                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-adoptly-neon"></div>
                                                    </label>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <span className="font-bold text-sm text-adoptly-dark">Esterilizado</span>
                                                    <label className="relative inline-flex items-center cursor-pointer">
                                                        <input type="checkbox" className="sr-only peer" checked={formData.sterilized} onChange={e => setFormData({ ...formData, sterilized: e.target.checked })} />
                                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-adoptly-neon"></div>
                                                    </label>
                                                </div>
                                                <div className="border-t border-gray-100 pt-3">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span className="font-bold text-sm text-adoptly-dark">Necesidades Especiales</span>
                                                        <label className="relative inline-flex items-center cursor-pointer">
                                                            <input type="checkbox" className="sr-only peer" checked={formData.specialNeeds} onChange={e => setFormData({ ...formData, specialNeeds: e.target.checked })} />
                                                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-400"></div>
                                                        </label>
                                                    </div>
                                                    {formData.specialNeeds && (
                                                        <textarea
                                                            className="w-full border border-orange-200 bg-orange-50 rounded-xl px-3 py-2 text-xs font-medium text-orange-900 focus:outline-none focus:border-orange-400"
                                                            rows={2}
                                                            placeholder="Describe la medicación o cuidados físicos..."
                                                            value={formData.specialNeedsDesc}
                                                            onChange={e => setFormData({ ...formData, specialNeedsDesc: e.target.value })}
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </section>
                                </div>

                            </div>

                            <div className="sticky bottom-0 bg-white border-t border-adoptly-bg p-6 flex gap-4 z-10">
                                <button onClick={() => setShowModal(false)} className="flex-1 py-3.5 rounded-xl font-bold text-adoptly-muted hover:bg-gray-50 border border-transparent transition-all">Cancelar</button>
                                <button onClick={handleSave} className="flex-1 py-3.5 rounded-xl font-bold bg-adoptly-dark text-white hover:bg-black shadow-lg transition-transform transform hover:-translate-y-1 flex items-center justify-center gap-2">
                                    <span className="material-symbols-rounded">check</span>
                                    {editingId ? 'Guardar Cambios' : 'Guardar Mascota'}
                                </button>
                            </div>

                        </div>
                    </div>
                )
            }
        </>
    );
};

export default ManagePets;