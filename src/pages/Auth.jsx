import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import heroImage from "../assets/hero.png";

const ROLES = [
  { id: "customer", label: "Client", desc: "Je commande à manger" },
  { id: "vendor", label: "Vendeur", desc: "Je vends mes produits" },
  { id: "delivery", label: "Livreur", desc: "Je livre les commandes" },
];

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9c1.7-1.57 2.7-3.87 2.7-6.62z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.84.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.94v2.33A9 9 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.95 10.7A5.4 5.4 0 0 1 3.67 9c0-.59.1-1.17.28-1.7V4.97H.94A9 9 0 0 0 0 9c0 1.45.35 2.83.94 4.03l3.01-2.33z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.51.46 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .94 4.97l3.01 2.33C4.66 5.17 6.65 3.58 9 3.58z"
      />
    </svg>
  );
}

function EyeIcon({ open }) {
  if (open) {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a19.7 19.7 0 0 1 4.22-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a19.6 19.6 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <path d="M1 1l22 22" />
    </svg>
  );
}

export default function Auth() {
  const [mode, setMode] = useState("signin"); // signin | signup
  const [role, setRole] = useState("customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const { signIn, signUp, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "signin") {
        await signIn({ email, password });
      } else {
        await signUp({ email, password, fullName, phone, role, neighborhood });
      }
      navigate("/");
    } catch (err) {
      setError(err.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      // La redirection vers Google se fait automatiquement ici,
      // le reste (Complete Profile) se gère au retour sur le site.
    } catch (err) {
      setError(err.message || "Connexion Google impossible");
      setGoogleLoading(false);
    }
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-10">
      {/* Fond photo nourriture + voile sombre pour la lisibilité */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      <div className="absolute inset-0 bg-ink-900/70" />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl font-bold text-white drop-shadow">
            Budy<span className="text-ember-500">Eat</span>
          </h1>
          <p className="text-white/90 mt-2 drop-shadow">Ta livraison de quartier, à Lomé.</p>
        </div>

        <div className="bg-white rounded-blob shadow-xl border border-ember-100 p-6">
          <div className="flex mb-6 bg-ember-50 rounded-full p-1">
            <button
              className={`flex-1 py-2 rounded-full text-sm font-semibold transition ${
                mode === "signin" ? "bg-white shadow text-ember-600" : "text-ink-700"
              }`}
              onClick={() => setMode("signin")}
            >
              Connexion
            </button>
            <button
              className={`flex-1 py-2 rounded-full text-sm font-semibold transition ${
                mode === "signup" ? "bg-white shadow text-ember-600" : "text-ink-700"
              }`}
              onClick={() => setMode("signup")}
            >
              Inscription
            </button>
          </div>

          <button
            type="button"
            onClick={handleGoogle}
            disabled={googleLoading}
            className="w-full flex items-center justify-center gap-2 border border-ink-900/15 rounded-xl py-3 font-medium text-ink-900 hover:bg-ink-900/5 transition disabled:opacity-60 mb-4"
          >
            <GoogleIcon />
            {googleLoading ? "Connexion..." : "Continuer avec Google"}
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div className="h-px bg-ink-900/10 flex-1" />
            <span className="text-xs text-ink-700/60">ou</span>
            <div className="h-px bg-ink-900/10 flex-1" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <>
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
              </>
            )}

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl border border-ink-900/10 focus:border-ember-500 focus:outline-none"
            />

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-4 py-3 pr-11 rounded-xl border border-ink-900/10 focus:border-ember-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-700/60 hover:text-ink-900"
                aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                tabIndex={-1}
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-ember-500 hover:bg-ember-600 text-white font-semibold py-3 rounded-xl transition disabled:opacity-60"
            >
              {loading ? "Chargement..." : mode === "signin" ? "Se connecter" : "Créer mon compte"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
