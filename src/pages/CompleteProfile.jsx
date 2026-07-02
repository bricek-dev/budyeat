import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const ROLES = [
  { id: "customer", label: "Client", desc: "Je commande à manger" },
  { id: "vendor", label: "Vendeur", desc: "Je vends mes produits" },
  { id: "delivery", label: "Livreur", desc: "Je livre les commandes" },
];

export default function CompleteProfile() {
  const { user, profile, updateProfile } = useAuth();
  const [role, setRole] = useState(profile?.role || "customer");
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [neighborhood, setNeighborhood] = useState(profile?.neighborhood || "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await updateProfile({ fullName, phone, role, neighborhood });
      navigate("/");
    } catch (err) {
      setError(err.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-sand flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-bold text-ink-900">
            Encore une étape 👋
          </h1>
          <p className="text-ink-700 mt-2">
            Bienvenue {user?.email} ! Complète ton profil pour continuer.
          </p>
        </div>

        <div className="bg-white rounded-blob shadow-sm border border-ember-100 p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-2">
                Je suis...
              </label>
              <div className="grid grid-cols-3 gap-2">
                {ROLES.map((r) => (
                  <button
                    type="button"
                    key={r.id}
                    onClick={() => setRole(r.id)}
                    className={`text-center px-2 py-3 rounded-xl border text-xs font-medium transition ${
                      role === r.id
                        ? "border-ember-500 bg-ember-50 text-ember-600"
                        : "border-ink-900/10 text-ink-700"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <input
              type="text"
              placeholder="Nom complet"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl border border-ink-900/10 focus:border-ember-500 focus:outline-none"
            />
            <input
              type="tel"
              placeholder="Numéro de téléphone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl border border-ink-900/10 focus:border-ember-500 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Quartier (optionnel, ex: Bè, Agoè...)"
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-ink-900/10 focus:border-ember-500 focus:outline-none"
            />

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-ember-500 hover:bg-ember-600 text-white font-semibold py-3 rounded-xl transition disabled:opacity-60"
            >
              {loading ? "Chargement..." : "Continuer"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
