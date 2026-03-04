/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js';
import { Database } from '../types/supabase';

// Hardcoded fallbacks for immediate functionality if .env is missing/ignored
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://dmlglztswszeqeillxka.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRtbGdsenRzd3N6ZXFlaWxseGthIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgwMDY4ODUsImV4cCI6MjA4MzU4Mjg4NX0.CCP9m4OdqoSZbNHSwWVfRV1VkJBGkileslfiObOtTnM';

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);
