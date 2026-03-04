import { GoogleGenAI } from "@google/genai";
import { LostPet } from "../types";

// Initialize Gemini client
// Note: In a real production app, ensure the API key is handled securely via backend proxy or strict RLS if used on client.
// Note: We check multiple likely variable names for user convenience
const apiKey = import.meta.env.VITE_GOOGLE_GENAI_API_KEY
  || import.meta.env.VITE_GOOGLE_CLOUD_VISION_API_KEY
  || import.meta.env.VITE_GEMINI_API_KEY
  || '';

// Debug: Log which key is being used (first 10 chars only for security)
if (apiKey) {
  console.log('[Gemini] API Key detected:', apiKey.substring(0, 10) + '...');
} else {
  console.warn('[Gemini] No API key found! Check your .env.local file.');
}

const ai = new GoogleGenAI({ apiKey });

export const analyzeLostPetImage = async (base64Image: string): Promise<string> => {
  if (!apiKey) {
    return "Error: No se encontró la clave de API. Añade VITE_GOOGLE_GENAI_API_KEY o VITE_GOOGLE_CLOUD_VISION_API_KEY a tu archivo .env.local";
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image
            }
          },
          {
            text: "Analiza esta imagen de una mascota. Identifica la especie, raza (si es posible), color, marcas distintivas y edad aproximada. Devuelve un texto descriptivo en español con las características clave para ayudar a identificarla."
          }
        ]
      }
    });
    return response.text || "No se pudo analizar la imagen.";
  } catch (error: any) {
    console.error("[Gemini] Image Analysis Error:", error);
    // Provide more specific error messages
    if (error?.message?.includes('API_KEY_INVALID') || error?.status === 400) {
      return "Error: La clave de API es inválida. Verifica que tu API key de Gemini/Cloud Vision esté correctamente configurada.";
    }
    if (error?.message?.includes('PERMISSION_DENIED')) {
      return "Error: Permiso denegado. Asegúrate de que la API de Gemini esté habilitada en tu proyecto de Google Cloud.";
    }
    return `Error al analizar la imagen: ${error?.message || 'Error desconocido'}`;
  }
};

export const matchPetsWithGemini = async (targetDescription: string, candidates: LostPet[]): Promise<string[]> => {
  if (candidates.length === 0) return [];

  try {
    const candidateDescriptions = candidates.map(c => `ID: ${c.id}, Nombre: ${c.name}, Raza: ${c.breed}, Descrip: ${c.description}`).join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: {
        parts: [{
          text: `Actúa como un experto en reunificar mascotas perdidas.
              
              Tengo una mascota encontrada con estas características:
              "${targetDescription}"
              
              Aquí está la lista de mascotas reportadas como perdidas:
              ${candidateDescriptions}
              
              Tu tarea es identificar cuáles de las mascotas perdidas podrían ser la encontrada.
              Devuelve SOLO una lista JSON de los IDs de las mascotas que coinciden razonablemente bien (probabilidad > 70%).
              Ejemplo de formato de respuesta: ["lost-123", "lost-456"]
              Si ninguna coincide, devuelve [].`
        }]
      }
    });

    const text = response.text || "[]";
    // Clean code block if present
    const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonString);

  } catch (error) {
    console.error("Gemini Matching Error:", error);
    return [];
  }
};

export const findNearbyVetOrShelter = async (query: string, lat: number, lng: number): Promise<string> => {
  if (!apiKey) {
    return "Error: No se encontró la clave de API de Gemini.";
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: `Encuentra ${query} cerca de latitud ${lat}, longitud ${lng}. Responde en español con nombres de lugares, direcciones aproximadas y distancias.`
    });
    return response.text || "No se encontraron datos de ubicación.";
  } catch (error) {
    console.error("Gemini Location Search Error:", error);
    return "No se pudo obtener información de ubicación.";
  }
};
