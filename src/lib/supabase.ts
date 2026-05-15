import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";

import { normalizeSnapshot, type PlayerSnapshot } from "@/lib/storage";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let browserClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }

  if (!browserClient) {
    browserClient = createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  return browserClient;
}

export function mapSession(session: Session | null): { id: string; email: string } | null {
  const email = session?.user.email;
  if (!session || !email) {
    return null;
  }

  return {
    id: session.user.id,
    email,
  };
}

export async function loadRemoteSnapshot(userId: string): Promise<PlayerSnapshot | null> {
  const client = getSupabaseClient();
  if (!client) {
    return null;
  }

  const { data, error } = await client
    .from("player_snapshots")
    .select("payload")
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !data?.payload) {
    return null;
  }

  return normalizeSnapshot(data.payload);
}

export async function saveRemoteSnapshot(
  userId: string,
  email: string,
  snapshot: PlayerSnapshot
): Promise<void> {
  const client = getSupabaseClient();
  if (!client) {
    return;
  }

  const { error } = await client.from("player_snapshots").upsert(
    {
      user_id: userId,
      email,
      payload: snapshot,
    },
    {
      onConflict: "user_id",
    }
  );

  if (error) {
    throw error;
  }
}
