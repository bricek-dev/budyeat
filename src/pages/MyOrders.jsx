import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import Navbar from "../components/Navbar";

const STATUS_LABELS = {
  pending: "En attente de confirmation",
  accepted: "Acceptée par le vendeur",
  preparing: "En préparation",
  ready: "Prête, en attente d'un livreur",
  picked_up: "En route vers toi",
  delivered: "Livrée",
  cancelled: "Annulée",
};

export default function MyOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("orders")
        .select("*, shops(name)")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false });
      setOrders(data || []);
      setLoading(false);
    }
    if (user) load();
  }, [user]);

  return (
    <div className="min-h-screen bg-sand pb-16">
      <Navbar />
      <div className="px-4 pt-6 max-w-2xl mx-auto">
        <h1 className="font-display text-2xl font-bold text-ink-900">Mes commandes</h1>

        {loading && <p className="text-ink-700 mt-4">Chargement...</p>}

        <div className="mt-4 space-y-3">
          {!loading && orders.length === 0 && (
            <p className="text-sm text-ink-700 bg-white p-4 rounded-xl border border-ink-900/5">
              Tu n'as pas encore commandé. Va explorer les boutiques !
            </p>
          )}
          {orders.map((o) => (
            <div key={o.id} className="bg-white p-4 rounded-xl border border-ink-900/5">
              <div className="flex justify-between">
                <p className="font-semibold text-ink-900">{o.shops?.name}</p>
                <p className="font-semibold text-ember-600">{o.total_amount} FCFA</p>
              </div>
              <p className="text-sm text-ink-700 mt-1">{STATUS_LABELS[o.status]}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
