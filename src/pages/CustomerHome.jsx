import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import Navbar from "../components/Navbar";

export default function CustomerHome() {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();

  useEffect(() => {
    async function loadShops() {
      const { data } = await supabase
        .from("shops")
        .select("*")
        .eq("is_open", true)
        .order("created_at", { ascending: false });
      setShops(data || []);
      setLoading(false);
    }
    loadShops();
  }, []);

  return (
    <div className="min-h-screen bg-sand pb-16">
      <Navbar />

      <div className="px-4 pt-6 max-w-2xl mx-auto">
        <h1 className="font-display text-2xl font-bold text-ink-900">
          Salut {profile?.full_name?.split(" ")[0] || ""} 👋
        </h1>
        <p className="text-ink-700 mt-1">
          Qu'est-ce qu'on te livre aujourd'hui{profile?.neighborhood ? ` à ${profile.neighborhood}` : ""} ?
        </p>

        <div className="mt-6">
          {loading && <p className="text-ink-700">Chargement des boutiques...</p>}

          {!loading && shops.length === 0 && (
            <div className="text-center py-16 bg-white rounded-blob border border-ember-100">
              <p className="text-ink-700 font-medium">Aucune boutique disponible pour l'instant.</p>
              <p className="text-sm text-ink-700/70 mt-1">Reviens bientôt, on ajoute des vendeurs chaque semaine.</p>
            </div>
          )}

          <div className="grid gap-4">
            {shops.map((shop) => (
              <Link
                to={`/shop/${shop.id}`}
                key={shop.id}
                className="bg-white rounded-2xl border border-ink-900/5 p-4 flex items-center gap-4 hover:border-ember-300 transition shadow-sm"
              >
                <div className="w-16 h-16 rounded-xl bg-ember-100 flex items-center justify-center text-2xl font-display font-bold text-ember-600 shrink-0">
                  {shop.name?.[0]?.toUpperCase() || "B"}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-ink-900 truncate">{shop.name}</h3>
                  <p className="text-sm text-ink-700 truncate">{shop.description || shop.category}</p>
                  <p className="text-xs text-ink-700/60 mt-1">{shop.address}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
