import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://supabase.invalid'; // reserva estática: banco antigo fora
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'reserva';

if (!supabaseUrl || !supabaseUrl.startsWith('http')) {
  console.error('❌ Supabase URL inválida!');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);