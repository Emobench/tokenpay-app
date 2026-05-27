import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables!');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const testConnection = async () => {
  const { data, error } = await supabase.from('products').select('count');
  if (error) {
    console.error('Supabase error:', error);
    return false;
  }
  console.log('✅ Supabase connected!', data);
  return true;
};

export const fetchProducts = async () => {
  const { data, error } = await supabase
    .from('products')
    .select('*');
  
  if (error) {
    console.error('Error fetching products:', error);
    return [];
  }
  console.log('Products fetched:', data?.length || 0);
  return data || [];
};

export default supabase;
