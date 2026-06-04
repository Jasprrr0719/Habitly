import { supabase } from './supabase';
import { DEMO_MODE } from './config';
import { DEMO_USER } from './demoData';

export interface BodyProfile {
  height_cm: number | null;
  weight_kg: number | null;
  age: number | null;
}

// Im Demo-Modus halten wir die Werte hier im Speicher.
const demoProfile: BodyProfile = {
  height_cm: DEMO_USER.height_cm ?? null,
  weight_kg: DEMO_USER.weight_kg ?? null,
  age: DEMO_USER.age ?? null,
};

export async function loadBodyProfile(): Promise<BodyProfile> {
  if (DEMO_MODE) {
    return { ...demoProfile };
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { height_cm: null, weight_kg: null, age: null };

  const { data } = await supabase
    .from('profiles')
    .select('height_cm, weight_kg, age')
    .eq('id', user.id)
    .single();

  return {
    height_cm: data?.height_cm ?? null,
    weight_kg: data?.weight_kg ?? null,
    age: data?.age ?? null,
  };
}

export async function saveBodyProfile(p: BodyProfile): Promise<void> {
  if (DEMO_MODE) {
    demoProfile.height_cm = p.height_cm;
    demoProfile.weight_kg = p.weight_kg;
    demoProfile.age = p.age;
    return;
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Nicht eingeloggt.');

  const { error } = await supabase
    .from('profiles')
    .update({ height_cm: p.height_cm, weight_kg: p.weight_kg, age: p.age })
    .eq('id', user.id);
  if (error) throw error;
}
