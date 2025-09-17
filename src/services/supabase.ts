import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: 'pkce',
    redirectTo: 'https://alumni.neeleyfellows.com'
  }
});

// Get public URL for favicon
export const getFaviconUrl = async () => {
  const { data } = await supabase
    .storage
    .from('favicon')
    .getPublicUrl('tcu.ico');
  
  return data.publicUrl;
};

// Get public URL for TCU logo
export const getTcuLogoUrl = async () => {
  const { data } = await supabase
    .storage
    .from('favicon')
    .getPublicUrl('tcu.png');
  
  return data.publicUrl;
};

// Get public URL for LinkedIn icon
export const getLinkedInIconUrl = async () => {
  const { data } = await supabase
    .storage
    .from('favicon')
    .getPublicUrl('li_tcu.png');
  
  return data.publicUrl;
};

// User-related functions
export const getUserByUsername = async (username: string) => {
  try {
    const { data, error } = await supabase.functions.invoke(
      'get-user-by-username',
      {
        body: { username }
      }
    );

    if (error) throw error;
    if (!data?.email) return null;

    return { email: data.email };
  } catch (error) {
    console.error('Error in getUserByUsername:', error);
    throw error;
  }
};

export const getAllUsers = async () => {
  const { data, error } = await supabase
    .from('users')
    .select('*');
  
  if (error) throw error;
  return data;
};

export const updateUserProfile = async (userId: string, updates: any) => {
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select();
  
  if (error) throw error;
  return data;
};

export const deleteUserProfile = async (userId: string) => {
  const { error } = await supabase
    .from('users')
    .delete()
    .eq('id', userId);
  
  if (error) throw error;
  return { success: true };
};

// Auth-related functions
export const sendOTP = async (email: string) => {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: false, // Only allow existing users
      emailRedirectTo: 'https://alumni.neeleyfellows.com'
    }
  });
  
  if (error) throw error;
  return { success: true };
};

export const verifyOTP = async (email: string, token: string) => {
  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: 'email'
  });
  
  if (error) throw error;
  return data;
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  return { success: true };
};