import { getFreshAccessToken } from "@/lib/api/client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

function createSupabaseClient(): SupabaseClient | null {
    if (!supabaseUrl || !supabaseAnonKey) {
        if (__DEV__) {
            console.warn(
                "[realtime] EXPO_PUBLIC_SUPABASE_URL/ANON_KEY belum diset; Realtime dinonaktifkan.",
            );
        }
        return null;
    }

    // Token dikelola apiClient + keychain (satu sumber). Supabase memanggil
    // callback ini saat connect dan setiap heartbeat; apiClient memperbarui
    // token sebelum kedaluwarsa agar channel Realtime tetap hidup.
    return createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false,
        },
        accessToken: getFreshAccessToken,
    });
}

export const supabase = createSupabaseClient();
