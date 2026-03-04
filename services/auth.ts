import { supabase } from './supabase';
import { User, UserRole } from '../types';

export const authService = {

  // Google Sign-In (Redirects)
  loginWithGoogle: async (role: UserRole): Promise<any> => {
    localStorage.setItem('adoptly_intended_role', role);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) throw error;
    // Will redirect
  },

  // Email/Password Register
  register: async (data: { name: string; email: string; password?: string; role: UserRole }): Promise<any> => {
    if (!data.password) throw new Error("Se requiere contraseña");

    // Store intended role for DataContext race conditions
    localStorage.setItem('adoptly_intended_role', data.role);

    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.name,
          role: data.role // Stored in metadata
        }
      }
    });

    if (error) throw error;

    if (authData.user) {
      // Manually insert into profiles if needed (or rely on Trigger)
      // For robustness, let's try to upsert profile
      const { error: profileError } = await supabase.from('profiles').upsert({
        id: authData.user.id,
        full_name: data.name,
        role: data.role === UserRole.ADOPTER ? 'adopter' : 'shelter',
        username: data.email.split('@')[0] + Math.floor(Math.random() * 1000)
      });

      if (profileError) console.error("Profile creation error:", profileError);
    }

    return authData.user;
  },

  // Login with Email/Password
  loginWithEmail: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    if (error) throw error;
    return data.user;
  },

  // Logout
  logout: async (): Promise<void> => {
    await supabase.auth.signOut();
    localStorage.removeItem('adoptly_intended_role');
  },

  // Get current user profile from DB
  getUserProfile: async (userId: string): Promise<User | null> => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    const profile = data as any;
    if (!profile) return null;

    return {
      id: profile.id,
      name: profile.full_name || '',
      email: '', // Email is in auth.users, not always in profiles. We merge it in context.
      role: profile.role?.toLowerCase() === 'shelter' ? UserRole.SHELTER : UserRole.ADOPTER,
      avatar: profile.avatar_url || undefined
    };
  }
};