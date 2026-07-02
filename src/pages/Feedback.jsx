import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import Navbar from "../components/Navbar";

const CATEGORIES = [
  { id: "bug", label: "Bug technique" },
  { id: "probleme_paiement", label: "Problème de paiement" },
  { id: "probleme_commande", label: "Problème de commande" },
  { id: "suggestion", label: "Suggestion" },
  { id: "autre", label: "Autre" },
];

export default function Feedback() {
  const { user } = useAuth();
  const [category, setCategory] = useState("bug");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    const { error } = await supabase.from("feedback").insert({
      user_id: user.id,
      category,
      message,
    });
    setSending(false);
    if (error) {
      alert("Erreur : " + error.message);
    } else {
      setSent(true);
      setMessage("");
    }
  }

  return (
    <div className="min-h-screen bg-sand pb-16">
      <Navbar />
      <div className="px-4 pt-6 max-w-md mx-auto">
        <h1 className="font-display text-2xl font-bold text-ink-900">Signaler un problème</h1>
        <p className="text-ink-700 mt-1">
          Tu as trouvé un bug, un souci de paiement, ou une idée pour améliorer BudyEat ? Dis-le nous.
        </p>

        {sent ? (
          <div className="mt-6 bg-leaf-400/10 border border-leaf-400/40 rounded-2xl p-5 text-center">
            <p className="font-semibold text-leaf-600">Merci, ton message a été envoyé.</p>
            <p className="text-sm text-ink-700 mt-1">On va regarder ça rapidement.</p>
            <button
              onClick={() => setSent(false)}
              className="mt-4 text-sm text-ember-600 font-medium"
            >
              Envoyer un autre signalement
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-2">Catégorie</label>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => setCategory(c.id)}
                    className={`text-left px-3 py-2.5 rounded-xl border text-sm font-medium transition ${
                      category === c.id
                        ? "border-ember-500 bg-ember-50 text-ember-600"
                        : "border-ink-900/10 text-ink-700"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink-700 mb-2">Décris le problème</label>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Explique ce qui s'est passé, le plus précisément possible..."
                className="w-full px-4 py-3 rounded-xl border border-ink-900/10 focus:border-ember-500 focus:outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="w-full bg-ember-500 hover:bg-ember-600 text-white font-semibold py-3 rounded-xl disabled:opacity-60"
            >
              {sending ? "Envoi..." : "Envoyer le signalement"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
