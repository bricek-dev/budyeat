import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import Navbar from "../components/Navbar";

export default function DeliveryDashboard() {
  const { user } = useAuth();
  const [available, setAvailable] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadAll() {
    const { data: availableData } = await supabase
      .from("orders")
      .select("*, shops(name, address)")
      .eq("status", "ready")
      .is("delivery_id", null);
    setAvailable(availableData || []);

    const { data: mineData } = await supabase
      .from("orders")
      .select("*, shops(name, address)")
      .eq("delivery_id", user.id)
      .order("created_at", { ascending: false });
    setMyDeliveries(mineData || []);

    setLoading(false);
  }

  useEffect(() => {
    if (user) loadAll();
  }, [user]);

  async function acceptDelivery(orderId) {
    const { error } = await supabase
      .from("orders")
      .update({ delivery_id: user.id, status: "picked_up" })
      .eq("id", orderId)
      .is("delivery_id", null); // évite qu'un autre livreur prenne la même commande
    if (error) alert(error.message);
    loadAll();
  }

  async function markDelivered(orderId) {
    await supabase.from("orders").update({ status: "delivered" }).eq("id", orderId);
    loadAll();
  }

  if (loading) return <div className="p-6 text-ink-700">Chargement...</div>;

  return (
    <div className="min-h-screen bg-sand pb-16">
      <Navbar />
      <div className="px-4 pt-6 max-w-2xl mx-auto">
        <h1 className="font-display text-2xl font-bold text-ink-900">Livraisons disponibles</h1>
        <p className="text-ink-700">{available.length} commande(s) prête(s) à récupérer</p>

        <div className="mt-4 space-y-3">
          {available.length === 0 && (
            <p className="text-sm text-ink-700 bg-white p-4 rounded-xl border border-ink-900/5">
              Aucune commande prête pour l'instant. Reviens bientôt.
            </p>
          )}
          {available.map((o) => (
            <div key={o.id} className="bg-white p-4 rounded-xl border border-ember-200">
              <p className="font-semibold text-ink-900">{o.shops?.name}</p>
              <p className="text-sm text-ink-700">{o.shops?.address} → {o.delivery_address}</p>
              <p className="text-sm text-ember-600 font-semibold mt-1">Frais de livraison : {o.delivery_fee} FCFA</p>
              <button
                onClick={() => acceptDelivery(o.id)}
                className="mt-2 text-sm text-white bg-ember-500 px-3 py-1.5 rounded-lg font-medium"
              >
                Accepter cette livraison
              </button>
            </div>
          ))}
        </div>

        <h2 className="font-semibold text-ink-900 mt-8 mb-3">Mes livraisons en cours</h2>
        <div className="space-y-2">
          {myDeliveries.filter((o) => o.status !== "delivered").map((o) => (
            <div key={o.id} className="bg-white p-4 rounded-xl border border-ink-900/5">
              <p className="font-semibold text-ink-900">{o.shops?.name}</p>
              <p className="text-sm text-ink-700">→ {o.delivery_address}</p>
              {o.status === "picked_up" && (
                <button
                  onClick={() => markDelivered(o.id)}
                  className="mt-2 text-sm text-white bg-leaf-500 px-3 py-1.5 rounded-lg font-medium"
                >
                  Marquer comme livrée
                </button>
              )}
            </div>
          ))}
          {myDeliveries.filter((o) => o.status !== "delivered").length === 0 && (
            <p className="text-sm text-ink-700">Aucune livraison en cours.</p>
          )}
        </div>
      </div>
    </div>
  );
}
