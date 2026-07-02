import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadProfile(userId) {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();
    setProfile(data);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) loadProfile(session.user.id);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        if (session?.user) {
          loadProfile(session.user.id);
        } else {
          setProfile(null);
        }
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function signUp({ email, password, fullName, phone, role, neighborhood }) {
    // On passe les infos dans options.data (= raw_user_meta_data côté serveur).
    // C'est le trigger SQL "on_auth_user_created" qui s'occupe ensuite de
    // créer la ligne dans "profiles" — plus d'insert manuel ici, donc plus
    // de risque de blocage RLS si la session n'est pas encore active.
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, phone, role, neighborhood },
      },
    });
    if (error) throw error;
    if (data.user) await loadProfile(data.user.id);
    return data;
  }

  async function signIn({ email, password }) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }

  async function signInWithGoogle() {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) throw error;
    return data;
  }

  // Utilisé par la page "Compléter mon profil" (après connexion Google,
  // où on n'a pas encore le téléphone/rôle/quartier de l'utilisateur).
  async function updateProfile({ fullName, phone, role, neighborhood }) {
    if (!user) throw new Error("Non connecté");
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName, phone, role, neighborhood })
      .eq("id", user.id);
    if (error) throw error;
    await loadProfile(user.id);
  }

  async function signOut() {
    await supabase.auth.signOut();
    setProfile(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, profile, loading, signUp, signIn, signInWithGoogle, updateProfile, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
