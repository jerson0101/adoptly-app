import { supabase } from './supabase';
import { LostPet } from '../types';

// Cloud Vision API endpoint
const VISION_API_URL = 'https://vision.googleapis.com/v1/images:annotate';

// Get API key from environment
const getApiKey = () => {
    return import.meta.env.VITE_GOOGLE_CLOUD_VISION_API_KEY || '';
};

interface VisionLabel {
    description: string;
    score: number;
}

interface VisionResponse {
    responses: Array<{
        labelAnnotations?: VisionLabel[];
        error?: { message: string };
    }>;
}

export interface ImageAnalysisResult {
    labels: string[];
    animal: string | null;
    breed: string | null;
    colors: string[];
    size: string | null;
    rawLabels: VisionLabel[];
}

/**
 * Analyze an image using Google Cloud Vision API
 */
export const analyzeImage = async (base64Image: string): Promise<ImageAnalysisResult> => {
    const apiKey = getApiKey();

    if (!apiKey) {
        throw new Error('No se encontró la clave de API de Cloud Vision. Añade VITE_GOOGLE_CLOUD_VISION_API_KEY a tu archivo .env.local');
    }

    const requestBody = {
        requests: [
            {
                image: {
                    content: base64Image // Base64 encoded image (without data:image prefix)
                },
                features: [
                    { type: 'LABEL_DETECTION', maxResults: 20 },
                    { type: 'OBJECT_LOCALIZATION', maxResults: 10 }
                ]
            }
        ]
    };

    try {
        const response = await fetch(`${VISION_API_URL}?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || `HTTP error ${response.status}`);
        }

        const data: VisionResponse = await response.json();

        if (data.responses[0]?.error) {
            throw new Error(data.responses[0].error.message);
        }

        const labels = data.responses[0]?.labelAnnotations || [];

        return extractPetInfo(labels);
    } catch (error: any) {
        console.error('[CloudVision] Error:', error);
        throw error;
    }
};

/**
 * Extract pet-specific information from Cloud Vision labels
 */
const extractPetInfo = (labels: VisionLabel[]): ImageAnalysisResult => {
    const labelDescriptions = labels.map(l => l.description.toLowerCase());
    const labelsStr = labelDescriptions.join(' ');

    // Animal detection
    let detectedAnimal = null;
    if (labelsStr.includes('dog') || labelsStr.includes('canine') || labelsStr.includes('puppy') || labelsStr.includes('perro') || labelsStr.includes('cachorro')) {
        detectedAnimal = 'dog';
    } else if (labelsStr.includes('cat') || labelsStr.includes('feline') || labelsStr.includes('kitten') || labelsStr.includes('gato')) {
        detectedAnimal = 'cat';
    } else if (labelsStr.includes('bird') || labelsStr.includes('parrot') || labelsStr.includes('pájaro') || labelsStr.includes('loro')) {
        detectedAnimal = 'bird';
    }

    // Breed detection (common breeds)
    const breedKeywords = [
        'labrador', 'golden retriever', 'bulldog', 'poodle', 'beagle', 'husky',
        'german shepherd', 'chihuahua', 'pug', 'rottweiler', 'boxer', 'dachshund',
        'siamese', 'persian', 'maine coon', 'british shorthair', 'ragdoll',
        'mestizo', 'mixed breed', 'terrier', 'spaniel', 'collie', 'pit bull', 'shih tzu', 'mastiff'
    ];
    let detectedBreed = labelDescriptions.find(l => breedKeywords.some(k => l.includes(k))) || null;
    if (!detectedBreed) {
        // Fallback: looking for words identifying it as a breed
        detectedBreed = labelDescriptions.find(l => l.includes('breed') || l.includes('hound') || l.includes('retriever')) || null;
    }

    // Color detection
    const colorKeywords = ['black', 'white', 'brown', 'golden', 'grey', 'orange', 'tan', 'cream', 'spotted', 'striped', 'calico', 'tortoiseshell',
        'negro', 'blanco', 'marrón', 'cafe', 'dorado', 'gris', 'naranja', 'manchado', 'rayado', 'atigrado'];
        
    const detectedColors = colorKeywords.filter(c => labelsStr.includes(c));

    // Size detection
    const sizeKeywords = {
        'small': ['small', 'tiny', 'puppy', 'kitten', 'pequeño', 'cachorro', 'gatito', 'chihuahua', 'toy'],
        'medium': ['medium', 'mediano'],
        'large': ['large', 'big', 'grande', 'husky', 'german shepherd', 'mastiff', 'great dane']
    };
    let detectedSize: string | null = null;
    for (const [size, keywords] of Object.entries(sizeKeywords)) {
        if (labelDescriptions.some(l => keywords.some(k => l.includes(k)))) {
            detectedSize = size;
            break;
        }
    }

    return {
        labels: labelDescriptions,
        animal: detectedAnimal,
        breed: detectedBreed,
        colors: detectedColors,
        size: detectedSize,
        rawLabels: labels
    };
};

/**
 * Find matching pets based on Cloud Vision analysis
 * Searches both local lost pets and adoption pets from database
 */
/**
 * Find matching pets based on Cloud Vision analysis
 * Searches strict matches in both lost_pets and adoption pets tables
 */
export const findMatchingPets = async (
    analysisResult: ImageAnalysisResult,
    // We will ignore localLostPets and fetch fresh from DB to ensure "database" accuracy
    _localLostPets: LostPet[] = []
): Promise<Array<{ pet: LostPet; similarity: number; source: 'lost' | 'adoption' }>> => {
    const results: Array<{ pet: LostPet; similarity: number; source: 'lost' | 'adoption' }> = [];

    // STRICT MATCHING LOGIC
    const calculateSimilarity = (pet: any): number => {
        let totalScore = 0;
        
        const pSpecies = normalizeString(pet.species || pet.kind || '');
        const pName = normalizeString(pet.name || '');
        const pDesc = normalizeString(pet.description || pet.history || '');
        const pBreed = normalizeString(pet.breed || '');
        const pColor = normalizeString(pet.color || '');
        
        const isDog = pSpecies.includes('perro') || pSpecies.includes('dog') || pDesc.includes('perro') || pDesc.includes('dog') || pBreed.includes('perro');
        const isCat = pSpecies.includes('gato') || pSpecies.includes('cat') || pDesc.includes('gato') || pDesc.includes('cat');

        // 1. SPECIES (Max 40 points)
        if (analysisResult.animal === 'dog') {
            if (isCat && !isDog) return 0; // Strict contradiction
            if (isDog) totalScore += 40;
            else totalScore += 20; // Unknown species in pet record, give benefit of doubt
        } else if (analysisResult.animal === 'cat') {
            if (isDog && !isCat) return 0;
            if (isCat) totalScore += 40;
            else totalScore += 20;
        } else {
            totalScore += 20; // We didn't detect animal, don't punish completely
        }

        // 2. BREED (Max 30 points)
        if (pBreed) {
            const petBreedWords = pBreed.split(' ').filter(w => w.length > 3);
            let breedMatched = false;
            
            // Check against analysis breed
            if (analysisResult.breed && (analysisResult.breed.includes(pBreed) || pBreed.includes(analysisResult.breed))) {
                breedMatched = true;
            }
            
            // Check against all labels
            if (!breedMatched) {
                const allLabels = analysisResult.labels.join(' ');
                if (allLabels.includes(pBreed)) breedMatched = true;
                
                // Check word by word
                if (!breedMatched && petBreedWords.length > 0) {
                    for (const w of petBreedWords) {
                        if (allLabels.includes(w)) {
                            breedMatched = true; break;
                        }
                    }
                }
            }
            // Mestizo fallback
            if (pBreed.includes('mestizo') || pBreed.includes('criollo') || pBreed.includes('cruza') || pBreed.includes('mix')) {
               totalScore += 15; // Mixed breeds are hard to match perfectly, give partial points
            } else if (breedMatched) {
               totalScore += 30;
            }
        } else {
            // no breed listed
            totalScore += 10; 
        }

        // 3. COLOR & DESCRIPTION (Max 20 points)
        const petText = pColor + ' ' + pDesc;
        const detectedColors = analysisResult.colors; // array of colors we found in the image
        
        let colorMatched = false;
        if (detectedColors.length > 0 && petText) {
            for (const c of detectedColors) {
                // If the color from vision is english, check spanish mapping
                const colorMap: {[key: string]: string[]} = {
                    'black': ['negro', 'oscura', 'negrita'],
                    'white': ['blanco', 'blanca', 'claro'],
                    'brown': ['marron', 'marrón', 'cafe', 'café', 'chocolate'],
                    'golden': ['dorado', 'rubio', 'miel', 'golden'],
                    'grey': ['gris', 'plomo'],
                    'orange': ['naranja', 'amarillo'],
                    'tan': ['crema', 'arena', 'beige', 'beige'],
                    'calico': ['tricolor', 'calico', 'manchada', 'carey'],
                    'spotted': ['manchado', 'manchas', 'puntos'],
                    'striped': ['rayado', 'atigrado', 'tigre']
                };
                
                const termsToCheck = [c];
                if (colorMap[c]) termsToCheck.push(...colorMap[c]);
                
                for (const term of termsToCheck) {
                    if (petText.includes(term)) {
                        colorMatched = true;
                        break;
                    }
                }
                if (colorMatched) break;
            }
        }
        
        if (colorMatched) {
            totalScore += 20;
        } else {
            totalScore += 10; // Partial points if no contradiction
        }

        // 4. SIZE (Max 10 points)
        totalScore += 10; // Size is highly inaccurate from photos without scale, always give 10 points

        // Extra points for label matches in description
        const petDescWords = pDesc.split(' ').filter(w => w.length >= 4);
        let extraPoints = 0;
        const allLabelsStr = analysisResult.labels.join(' ');
        for (const word of petDescWords) {
            if (allLabelsStr.includes(word)) {
                extraPoints += 5;
            }
        }
        totalScore += Math.min(15, extraPoints); // Max 15 extra points
        
        return Math.min(100, Math.round(totalScore));
    };

    const normalizeString = (str: string) => str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    try {
        // Fetch ALL lost pets from DB (ignore local limit)
        const { data: dbLostPets } = await supabase.from('lost_pets').select('*');
        if (dbLostPets) {
            for (const p of dbLostPets as any[]) {
                const similarity = calculateSimilarity(p);
                // STRICT THRESHOLD: 60%
                if (similarity >= 60) {
                    results.push({
                        pet: {
                            id: p.id,
                            lat: p.lat,
                            lng: p.lng,
                            name: p.name,
                            breed: p.breed,
                            image: p.image,
                            timeLost: p.time_lost,
                            description: p.description,
                            contactName: p.contact_name,
                            contactPhone: p.contact_phone
                        },
                        similarity,
                        source: 'lost'
                    });
                }
            }
        }

        // Fetch Adoption Pets
        const { data: adoptionPets } = await supabase.from('pets').select('*').eq('status', 'available');
        if (adoptionPets) {
            for (const p of adoptionPets as any[]) {
                const similarity = calculateSimilarity(p);
                // STRICT THRESHOLD: 60%
                if (similarity >= 60) {
                    results.push({
                        pet: {
                            id: p.id,
                            lat: p.lat || 0,
                            lng: p.lng || 0,
                            name: p.name,
                            breed: p.breed,
                            image: p.images?.[0] || '',
                            timeLost: 'En adopción',
                            description: p.description || p.history,
                            contactName: 'Refugio',
                            contactPhone: ''
                        } as LostPet,
                        similarity,
                        source: 'adoption'
                    });
                }
            }
        }

    } catch (e) {
        console.error("Error in matching algorithm:", e);
    }

    // Sort by similarity descending
    return results.sort((a, b) => b.similarity - a.similarity);
};

/**
 * Get a human-readable description of the analysis
 */
export const getAnalysisDescription = (result: ImageAnalysisResult): string => {
    const parts: string[] = [];

    if (result.animal) {
        parts.push(`Tipo de animal: ${result.animal}`);
    }
    if (result.breed) {
        parts.push(`Posible raza: ${result.breed}`);
    }
    if (result.colors.length > 0) {
        parts.push(`Colores detectados: ${result.colors.join(', ')}`);
    }
    if (result.size) {
        parts.push(`Tamaño: ${result.size}`);
    }

    if (parts.length === 0) {
        return 'No se pudieron detectar características específicas de mascota en la imagen.';
    }

    return parts.join('\n');
};
