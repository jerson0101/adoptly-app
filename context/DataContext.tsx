import React, { createContext, useContext, useState, useEffect } from 'react';
import { Pet, AdoptionRequest, User, PetStatus, UserRole, LostPet, MyPet } from '../types';
import { supabase } from '../services/supabase';
import { authService } from '../services/auth';

// Initial Mock Data
const INITIAL_PETS: Pet[] = [];

const INITIAL_REQUESTS: AdoptionRequest[] = [];

const INITIAL_LOST_PETS: LostPet[] = [];

const INITIAL_USER_PETS: MyPet[] = [];

// Pending auth user from Google OAuth (before profile is created)
export interface PendingAuthUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
}

interface DataContextType {
  pets: Pet[];
  requests: AdoptionRequest[];
  lostPets: LostPet[];
  userPets: MyPet[];
  currentUser: User | null;
  pendingAuthUser: PendingAuthUser | null;
  setCurrentUser: (user: User | null) => void;
  addPet: (pet: Pet) => void;
  updatePet: (pet: Pet) => void;
  updatePetStatus: (petId: string, status: PetStatus) => void;
  addRequest: (request: AdoptionRequest) => void;
  updateRequestStatus: (requestId: string, status: string) => void;
  addLostPet: (lostPet: LostPet) => void;
  removeLostPet: (petId: string) => Promise<void>;
  addUserPet: (myPet: MyPet) => void;
  getPetById: (id: string) => Pet | undefined;
  completeUserProfile: (role: UserRole) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pets, setPets] = useState<Pet[]>(INITIAL_PETS);
  const [requests, setRequests] = useState<AdoptionRequest[]>(INITIAL_REQUESTS);
  const [lostPets, setLostPets] = useState<LostPet[]>(INITIAL_LOST_PETS);
  const [userPets, setUserPets] = useState<MyPet[]>(INITIAL_USER_PETS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [pendingAuthUser, setPendingAuthUser] = useState<PendingAuthUser | null>(null);

  useEffect(() => {
    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        handleUserSession(session.user);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        handleUserSession(session.user);
      } else {
        setCurrentUser(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleUserSession = async (authUser: any) => {
    try {
      // 1. Get profile from DB
      let userProfile = await authService.getUserProfile(authUser.id);

      // 2. If profile exists, set currentUser directly
      if (userProfile) {
        setCurrentUser({ ...userProfile, email: authUser.email });
        setPendingAuthUser(null);
        return;
      }

      // 3. No profile exists - check if we have a pre-selected role from the UI
      const intendedRole = localStorage.getItem('adoptly_intended_role') as UserRole;

      // If role was pre-selected (via localStorage flag set before Google login), auto-create profile
      if (intendedRole) {
        const { error } = await supabase.from('profiles').insert({
          id: authUser.id,
          full_name: authUser.user_metadata.full_name || authUser.email?.split('@')[0],
          role: intendedRole === UserRole.SHELTER ? 'shelter' : 'adopter',
          avatar_url: authUser.user_metadata?.avatar_url || authUser.user_metadata?.picture
        });

        if (!error) {
          // If shelter, create shelter record immediately
          if (intendedRole === UserRole.SHELTER) {
            await supabase.from('shelters').insert({
              id: authUser.id, // Using same ID for simplicity or uuid-ossp
              owner_id: authUser.id,
              name: authUser.user_metadata.full_name || 'Nuevo Refugio',
              email: authUser.email
            } as any);
          }

          userProfile = await authService.getUserProfile(authUser.id);
          if (userProfile) {
            setCurrentUser({ ...userProfile, email: authUser.email });
          }
        }
        localStorage.removeItem('adoptly_intended_role');
        return;
      }

      // 4. First-time Google login - show role selection modal
      setPendingAuthUser({
        id: authUser.id,
        email: authUser.email || '',
        fullName: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'Usuario',
        avatarUrl: authUser.user_metadata?.avatar_url || authUser.user_metadata?.picture
      });

    } catch (err) {
      console.error("Error handling user session:", err);
    }
  };

  // Complete profile creation after role selection
  const completeUserProfile = async (role: UserRole) => {
    if (!pendingAuthUser) return;

    try {
      // 1. Create profile
      const { error: profileError } = await supabase.from('profiles').insert({
        id: pendingAuthUser.id,
        full_name: pendingAuthUser.fullName,
        role: role === UserRole.SHELTER ? 'shelter' : 'adopter',
        avatar_url: pendingAuthUser.avatarUrl
      });

      if (profileError) {
        console.error("Error creating profile:", profileError);
        return;
      }

      // 2. If shelter, create shelter record
      if (role === UserRole.SHELTER) {
        const { error: shelterError } = await supabase.from('shelters').insert({
          id: pendingAuthUser.id,
          owner_id: pendingAuthUser.id, // Ensure ownership relation
          name: pendingAuthUser.fullName,
          email: pendingAuthUser.email,
          address: '',
          phone: ''
        } as any);

        if (shelterError) {
          console.error("Error creating shelter:", shelterError);
        }
      }

      // 3. Get the newly created profile and set currentUser
      const userProfile = await authService.getUserProfile(pendingAuthUser.id);
      if (userProfile) {
        setCurrentUser({ ...userProfile, email: pendingAuthUser.email });
      }

      // 4. Clear pending state
      setPendingAuthUser(null);
      localStorage.removeItem('adoptly_intended_role');

    } catch (err) {
      console.error("Error completing user profile:", err);
    }
  };

  // Fetch Pets from Supabase
  useEffect(() => {
    const fetchPets = async () => {
      const { data, error } = await supabase.from('pets').select('*');
      if (error) {
        console.error("Error fetching pets:", error);
      } else if (data) {
        // Transform Supabase data to App types (simplified mapping)
        const mappedPets: Pet[] = data.map((p: any) => ({
          id: p.id,
          name: p.name,
          species: p.species,
          breed: p.breed,
          age: p.age,
          size: p.size,
          weight: p.weight,
          gender: p.gender === 'male' ? 'Macho' : 'Hembra',
          status: p.status === 'adopted' ? PetStatus.ADOPTED : (p.status === 'pending' ? PetStatus.MEDICAL_PROCESS : PetStatus.AVAILABLE),
          images: p.images || [],
          history: p.description || '',
          // Default bools if null
          vaccinated: p.vaccinated || false,
          sterilized: p.sterilized || false,
          specialNeeds: p.special_needs || false,
          energyLevel: p.energy_level || 5,
          sociabilityHumans: p.sociability_humans || 5,
          sociabilityPets: p.sociability_pets || 5,
          trainability: p.trainability || 5,
          shelterId: p.shelter_id,
          location: p.location ? { lat: p.lat || 0, lng: p.lng || 0, address: p.location } : undefined,
          compatibleWithKids: p.compatible_with_kids || false,
          compatibleWithDogs: p.compatible_with_dogs || false,
          compatibleWithCats: p.compatible_with_cats || false,
          hypoallergenic: p.hypoallergenic || false
        }));
        setPets(mappedPets);
      }
    };
    fetchPets();
  }, []);

  // Fetch Requests (if user is logged in)
  useEffect(() => {
    if (!currentUser) return;

    const fetchRequests = async () => {
      let query = supabase.from('adoption_applications').select('*, pet:pets(*), applicant:profiles(*)');

      if (currentUser.role === UserRole.ADOPTER) {
        query = query.eq('applicant_id', currentUser.id);
      } else {
        // Shelter logic: Fetch requests for pets belonging to this shelter
        // Note: Supabase filtering on joined tables can be tricky.
        // We might need to filter client-side or use !inner join if supported by RLS
        // For now, let's try fetching all requests where the pet belongs to the shelter
        // A better approach is to filter by pet.owner_id (shelter_id) if we can

        // Alternative: First get all pets for this shelter
        const { data: myPets } = await supabase.from('pets').select('id').eq('shelter_id', currentUser.id);
        const myPetIds = myPets?.map(p => p.id) || [];

        if (myPetIds.length > 0) {
          query = query.in('pet_id', myPetIds);
        } else {
          setRequests([]);
          return;
        }
      }

      const { data, error } = await query;
      if (error) {
        console.error("Error fetching requests:", error);
      } else if (data) {
        const mappedRequests: AdoptionRequest[] = data.map((r: any) => ({
          id: r.id,
          petId: r.pet_id,
          petName: r.pet?.name || 'Mascota',
          petImage: r.pet?.images?.[0] || '',
          userId: r.applicant_id,
          status: r.status === 'pending' ? 'Enviada' :
            (r.status === 'approved' ? 'Aprobado' :
              (r.status === 'rejected' ? 'Rechazado' :
                (r.status === 'review' ? 'En Revisión' :
                  (r.status === 'interview' ? 'Entrevista' : 'Enviada')))),
          date: new Date(r.created_at).toLocaleDateString(),
          applicantName: r.applicant_name || r.applicant?.full_name || 'Usuario',
          applicantDni: r.applicant_dni || '',
          applicantPhone: r.applicant_phone || '',
          applicantAddress: r.applicant_address || '',
          homeType: r.home_type || 'Casa',
          reason: r.message || ''
        }));
        setRequests(mappedRequests);
      }
    };

    fetchRequests();

    // Realtime Subscription
    const channel = supabase
      .channel('adoption_changes')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'adoption_applications' }, (payload: any) => {
        const newStatusRaw = payload.new.status;
        const newStatusUI = newStatusRaw === 'pending' ? 'Enviada' :
          (newStatusRaw === 'approved' ? 'Aprobado' :
            (newStatusRaw === 'rejected' ? 'Rechazado' :
              (newStatusRaw === 'review' ? 'En Revisión' :
                (newStatusRaw === 'interview' ? 'Entrevista' : 'Enviada'))));

        setRequests(prev => prev.map(r => r.id === payload.new.id ? { ...r, status: newStatusUI } : r));
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [currentUser]);

  useEffect(() => {
    // Fetch Lost Pets
    const fetchLostPets = async () => {
      const { data, error } = await supabase.from('lost_pets').select('*').order('created_at', { ascending: false });
      if (error) {
        console.error("Error fetching lost pets:", error);
      } else if (data) {
        const mappedLostPets: LostPet[] = data.map((p: any) => ({
          id: p.id,
          lat: p.lat,
          lng: p.lng,
          name: p.name,
          breed: p.breed,
          image: p.image,
          description: p.description,
          contactName: p.contact_name,
          contactPhone: p.contact_phone,
          timeLost: p.time_lost
        }));
        setLostPets(mappedLostPets);
      }
    };
    fetchLostPets();
  }, []);

  // Fetch User Pets (My Pets)
  useEffect(() => {
    if (!currentUser || currentUser.role !== UserRole.ADOPTER) return;

    const fetchUserPets = async () => {
      const { data, error } = await supabase.from('user_pets').select('*').eq('owner_id', currentUser.id);
      if (data) {
        const mappedUserPets: MyPet[] = data.map((p: any) => ({
          id: p.id,
          name: p.name,
          species: p.species,
          breed: p.breed,
          age: p.age,
          weight: p.weight,
          gender: 'Macho', // Default or add col
          behavior: p.behavior,
          needs: p.needs, // Updated to match DB column 'needs'
          habits: p.habits,
          images: p.images || [],
          color: p.color
        }));
        setUserPets(mappedUserPets);
      }
    };
    fetchUserPets();
  }, [currentUser]);


  const addPet = async (pet: Pet) => {
    // Optimistic Update
    setPets(prev => [pet, ...prev]);

    // DB Insert
    if (currentUser) {
      // 1. Get correct shelter_id
      const { data: shelterData, error: shelterError } = await supabase
        .from('shelters')
        .select('id')
        .eq('owner_id', currentUser.id)
        .single();

      if (shelterError || !shelterData) {
        console.error("Error finding shelter for user:", shelterError);
        alert("Error: No se encontró un perfil de refugio asociado a tu cuenta. " + (shelterError?.message || ''));
        return;
      }

      const { data: petData, error } = await supabase.from('pets').insert({
        // id: pet.id, // Let DB generate UUID
        shelter_id: shelterData.id, // Use real shelter UUID, NOT auth UUID
        name: pet.name,
        species: pet.species,
        breed: pet.breed,
        age: pet.age,
        size: pet.size,
        weight: pet.weight,
        gender: pet.gender === 'Macho' ? 'male' : 'female',
        description: pet.history,
        images: pet.images,
        status: 'available',
        lat: pet.location?.lat,
        lng: pet.location?.lng
      }).select().single();

      if (error) {
        console.error("Error adding pet to DB:", error);
        alert("Error al guardar en base de datos: " + error.message);
      } else if (petData) {
        // Update the optimistic item with real numeric/UUID from DB
        setPets(prev => prev.map(p => p.id === pet.id ? { ...p, id: (petData as any).id } : p));
      }
    } else {
      alert("Error: No hay sesión de usuario activa.");
    }
  };

  const updatePet = (updatedPet: Pet) => {
    setPets(prev => prev.map(p => p.id === updatedPet.id ? updatedPet : p));
  };

  const updatePetStatus = (petId: string, status: PetStatus) => {
    setPets(prev => prev.map(p => p.id === petId ? { ...p, status } : p));
  };

  const addRequest = async (request: AdoptionRequest): Promise<boolean> => {
    // Optimistic
    setRequests(prev => [request, ...prev]);

    // DB Insert
    if (currentUser) {
      const { error } = await supabase.from('adoption_applications').insert({
        pet_id: request.petId,
        applicant_id: currentUser.id,
        message: request.reason,
        status: 'pending',
        applicant_name: request.applicantName,
        applicant_dni: request.applicantDni,
        applicant_phone: request.applicantPhone,
        applicant_address: request.applicantAddress,
        home_type: request.homeType
      } as any);
      if (error) {
        console.error("Error creating request:", error);
        alert("Error al enviar solicitud: " + error.message);
        // Revert optimistic update? For now just return false
        setRequests(prev => prev.filter(r => r.id !== request.id));
        return false;
      }
      return true;
    }
    return false;
  };

  // Critical Logic Fix: Interconnection between Shelter and Adopter
  const updateRequestStatus = async (requestId: string, status: any) => {
    setRequests(prev => {
      const updatedRequests = prev.map(r => r.id === requestId ? { ...r, status } : r);
      return updatedRequests;
    });

    // DB Update
    let dbStatus = 'pending';
    if (status === 'Aprobado') dbStatus = 'approved';
    else if (status === 'Rechazado') dbStatus = 'rejected';
    else if (status === 'En Revisión') dbStatus = 'review';
    else if (status === 'Entrevista') dbStatus = 'interview';

    if (currentUser) {
      // Cast dbStatus to any to avoid strict Enum type mismatch if definitions are outdated
      const { error, count } = await supabase
        .from('adoption_applications')
        .update({ status: dbStatus } as any)
        .eq('id', requestId)
        .select('id', { count: 'exact' } as any); // Cast options to any or remove if unsupported by client version

      if (error) {
        console.error("Error updating status:", error);
        alert("Error al actualizar: " + error.message);
      } else if (count === 0) {
        console.error("No rows updated. Check RLS policies.");
        // Try to update one more time without SELECT to see if it works silent
        await supabase.from('adoption_applications').update({ status: dbStatus } as any).eq('id', requestId);
      }
    }

    // If approved, trigger cascade updates
    if (status === 'Aprobado') {
      const targetRequest = requests.find(r => r.id === requestId);

      if (targetRequest) {
        // 1. Mark Pet as Adopted
        updatePetStatus(targetRequest.petId, PetStatus.ADOPTED);
        // DB Update Pet
        await supabase.from('pets').update({ status: 'adopted' }).eq('id', targetRequest.petId);

        // 2. Auto-reject other pending requests
        const toReject = requests.filter(r => r.id !== requestId && r.petId === targetRequest.petId && (r.status === 'Enviada' || r.status === 'En Revisión'));

        setRequests(prevRequests => prevRequests.map(r => {
          if (toReject.find(tr => tr.id === r.id)) {
            return { ...r, status: 'Rechazado' };
          }
          if (r.id === requestId) return { ...r, status: 'Aprobado' };
          return r;
        }));

        // DB Update Rejections (Optional for now, but good practice)
        // for (const rej of toReject) {
        //    await supabase.from('adoption_applications').update({ status: 'rejected' }).eq('id', rej.id);
        // }
      }
    }
  };

  const addLostPet = async (lostPet: LostPet) => {
    // Optimistic Update
    setLostPets(prev => [lostPet, ...prev]);

    // DB Insert
    const { data, error } = await supabase.from('lost_pets').insert({
      // id: lostPet.id, // Let DB generate UUID
      name: lostPet.name,
      breed: lostPet.breed,
      lat: lostPet.lat,
      lng: lostPet.lng,
      image: lostPet.image,
      description: lostPet.description,
      contact_name: lostPet.contactName,
      contact_phone: lostPet.contactPhone,
      time_lost: lostPet.timeLost,
      user_id: currentUser?.id
    }).select() as any;

    if (error) {
      console.error("Error adding lost pet to DB:", error);
      alert("Error al guardar en base de datos: " + error.message);
      // Optional: Rollback optimistic update here if needed
    } else if (data && data[0]) {
      // Update the optimistic item with real ID from DB
      const dbId = data[0].id; // The real UUID
      setLostPets(prev => prev.map(p => p.id === lostPet.id ? { ...p, id: dbId } : p));
    }
  };

  const removeLostPet = async (petId: string) => {
    // Optimistic Update
    setLostPets(prev => prev.filter(p => p.id !== petId));

    // DB Delete
    const { error } = await supabase.from('lost_pets').delete().eq('id', petId);
    if (error) {
      console.error("Error deleting lost pet:", error);
      // Optional: Revert optimistic update if needed, but for now simple logging
    }
  };

  const addUserPet = async (myPet: MyPet) => {
    // Optimistic
    setUserPets(prev => [myPet, ...prev]);

    // DB Insert
    if (currentUser) {
      const { error } = await supabase.from('user_pets').insert({
        owner_id: currentUser.id,
        name: myPet.name,
        breed: myPet.breed,
        species: myPet.species,
        color: myPet.color,
        age: myPet.age,
        weight: myPet.weight,
        behavior: myPet.behavior,
        needs: myPet.needs, // Updated to match DB column 'needs'
        habits: myPet.habits,
        images: myPet.images
      });

      if (error) console.error("Error saving user pet:", error);
    }
  };

  const getPetById = (id: string) => pets.find(p => p.id === id);

  return (
    <DataContext.Provider value={{
      pets,
      requests,
      lostPets,
      userPets,
      currentUser,
      setCurrentUser,
      addPet,
      updatePet,
      updatePetStatus,
      addRequest,
      updateRequestStatus,
      addLostPet,
      removeLostPet,
      addUserPet,
      getPetById
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};