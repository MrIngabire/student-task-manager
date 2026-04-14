// Explicitly declare process.env so TypeScript stops complaining
declare const process: {
  env: {
    EXPO_PUBLIC_SUPABASE_URL?: string;
    EXPO_PUBLIC_SUPABASE_ANON_KEY?: string;
    EXPO_PUBLIC_GEMINI_API_KEY?: string;
    [key: string]: string | undefined;
  };
};

console.log('🔍 Checking environment variables:');
console.log('EXPO_PUBLIC_SUPABASE_URL:', process.env.EXPO_PUBLIC_SUPABASE_URL ? '✅ Found' : '❌ Missing');
console.log('EXPO_PUBLIC_SUPABASE_ANON_KEY:', process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ? '✅ Found' : '❌ Missing');

export const config = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL || '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',
  geminiApiKey: process.env.EXPO_PUBLIC_GEMINI_API_KEY || '',
};

if (!config.supabaseUrl) {
  console.error('❌ EXPO_PUBLIC_SUPABASE_URL is not set');
  throw new Error('EXPO_PUBLIC_SUPABASE_URL is required. Please set it in your environment.');
}

if (!config.supabaseAnonKey) {
  console.error('❌ EXPO_PUBLIC_SUPABASE_ANON_KEY is not set');
  throw new Error('EXPO_PUBLIC_SUPABASE_ANON_KEY is required. Please set it in your environment.');
}

console.log('✅ Configuration loaded successfully');