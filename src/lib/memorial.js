import { supabase } from './supabase.js';

export async function lightMemorialStar() {
  if (!supabase) return { error: new Error('Supabase is not configured.') };
  try {
    const { data, error } = await supabase.from('candles').insert({}).select('id').single();
    if (!error && data) {
      window.dispatchEvent(new CustomEvent('nnenna:candle-lit', { detail: { id: data.id } }));
    }
    return { id: data?.id ?? null, error };
  } catch (error) {
    return { id: null, error };
  }
}
