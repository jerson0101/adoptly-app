export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      adoption_applications: {
        Row: {
          applicant_id: string
          created_at: string | null
          id: string
          message: string | null
          pet_id: string
          status: Database["public"]["Enums"]["adoption_status"] | null
          updated_at: string | null
        }
        Insert: {
          applicant_id: string
          created_at?: string | null
          id?: string
          message?: string | null
          pet_id: string
          status?: Database["public"]["Enums"]["adoption_status"] | null
          updated_at?: string | null
        }
        Update: {
          applicant_id?: string
          created_at?: string | null
          id?: string
          message?: string | null
          pet_id?: string
          status?: Database["public"]["Enums"]["adoption_status"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "adoption_applications_applicant_id_fkey"
            columns: ["applicant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "adoption_applications_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          created_at: string | null
          pet_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          pet_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          pet_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lost_pets: {
        Row: {
          breed: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string | null
          description: string | null
          id: string
          image: string | null
          lat: number
          lng: number
          name: string
          time_lost: string | null
        }
        Insert: {
          breed?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image?: string | null
          lat: number
          lng: number
          name: string
          time_lost?: string | null
        }
        Update: {
          breed?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image?: string | null
          lat?: number
          lng?: number
          name?: string
          time_lost?: string | null
        }
        Relationships: []
      }
      pets: {
        Row: {
          age: number | null
          breed: string | null
          compatible_with_cats: boolean | null
          compatible_with_dogs: boolean | null
          compatible_with_kids: boolean | null
          created_at: string | null
          description: string | null
          energy_level: number | null
          gender: Database["public"]["Enums"]["pet_gender"] | null
          hypoallergenic: boolean | null
          id: string
          images: string[] | null
          lat: number | null
          lng: number | null
          location: string | null
          name: string | null
          shelter_id: string
          size: string | null
          sociability_humans: number | null
          sociability_pets: number | null
          special_needs: boolean | null
          species: string | null
          status: Database["public"]["Enums"]["pet_status"] | null
          sterilized: boolean | null
          trainability: number | null
          updated_at: string | null
          vaccinated: boolean | null
          weight: number | null
        }
        Insert: {
          age?: number | null
          breed?: string | null
          compatible_with_cats?: boolean | null
          compatible_with_dogs?: boolean | null
          compatible_with_kids?: boolean | null
          created_at?: string | null
          description?: string | null
          energy_level?: number | null
          gender?: Database["public"]["Enums"]["pet_gender"] | null
          hypoallergenic?: boolean | null
          id?: string
          images?: string[] | null
          lat?: number | null
          lng?: number | null
          location?: string | null
          name?: string | null
          shelter_id: string
          size?: string | null
          sociability_humans?: number | null
          sociability_pets?: number | null
          special_needs?: boolean | null
          species?: string | null
          status?: Database["public"]["Enums"]["pet_status"] | null
          sterilized?: boolean | null
          trainability?: number | null
          updated_at?: string | null
          vaccinated?: boolean | null
          weight?: number | null
        }
        Update: {
          age?: number | null
          breed?: string | null
          compatible_with_cats?: boolean | null
          compatible_with_dogs?: boolean | null
          compatible_with_kids?: boolean | null
          created_at?: string | null
          description?: string | null
          energy_level?: number | null
          gender?: Database["public"]["Enums"]["pet_gender"] | null
          hypoallergenic?: boolean | null
          id?: string
          images?: string[] | null
          lat?: number | null
          lng?: number | null
          location?: string | null
          name?: string | null
          shelter_id?: string
          size?: string | null
          sociability_humans?: number | null
          sociability_pets?: number | null
          special_needs?: boolean | null
          species?: string | null
          status?: Database["public"]["Enums"]["pet_status"] | null
          sterilized?: boolean | null
          trainability?: number | null
          updated_at?: string | null
          vaccinated?: boolean | null
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "pets_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "shelters"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          full_name: string | null
          id: string
          role: Database["public"]["Enums"]["user_role"] | null
          updated_at: string | null
          username: string | null
          website: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          id: string
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
          username?: string | null
          website?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
          username?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      shelters: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          lat: number | null
          lng: number | null
          location: string | null
          name: string | null
          owner_id: string
          updated_at: string | null
          verified: boolean | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          lat?: number | null
          lng?: number | null
          location?: string | null
          name?: string | null
          owner_id: string
          updated_at?: string | null
          verified?: boolean | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          lat?: number | null
          lng?: number | null
          location?: string | null
          name?: string | null
          owner_id?: string
          updated_at?: string | null
          verified?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "shelters_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_pets: {
        Row: {
          age: number | null
          behavior: string | null
          breed: string | null
          color: string | null
          created_at: string | null
          habits: string | null
          id: string
          images: string[] | null
          name: string
          needs: string | null
          owner_id: string
          species: string | null
          weight: number | null
        }
        Insert: {
          age?: number | null
          behavior?: string | null
          breed?: string | null
          color?: string | null
          created_at?: string | null
          habits?: string | null
          id?: string
          images?: string[] | null
          name: string
          needs?: string | null
          owner_id: string
          species?: string | null
          weight?: number | null
        }
        Update: {
          age?: number | null
          behavior?: string | null
          breed?: string | null
          color?: string | null
          created_at?: string | null
          habits?: string | null
          id?: string
          images?: string[] | null
          name?: string
          needs?: string | null
          owner_id?: string
          species?: string | null
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "user_pets_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_: string]: never
    }
    Functions: {
      [_: string]: never
    }
    Enums: {
      adoption_status: "pending" | "approved" | "rejected" | "withdrawn"
      pet_gender: "male" | "female" | "unknown"
      pet_status: "available" | "pending" | "adopted"
      user_role: "adopter" | "shelter" | "admin"
    }
    CompositeTypes: {
      [_: string]: never
    }
  }
}
