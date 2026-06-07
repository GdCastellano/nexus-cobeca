"use client";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

/** Cliente Supabase para componentes de cliente (clave publishable/anon). */
export const supabaseBrowser = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  { auth: { persistSession: false } },
);
