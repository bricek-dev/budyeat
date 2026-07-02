import { useAuth } from "../contexts/AuthContext";
import { useNavigate, Link } from "react-router-dom";

export default function Navbar() {
  const { signOut, profile } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate("/auth");
  }

  return (
    <div className="bg-white border-b border-ink-900/5 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
      <Link to="/" className="font-display text-lg font-bold text-ink-900">
        Budy<span className="text-ember-500">Eat</span>
      </Link>
      <div className="flex items-center gap-3">
        <span className="text-xs px-2 py-1 rounded-full bg-leaf-400/20 text-leaf-600 font-medium capitalize">
          {profile?.role === "customer" ? "Client" : profile?.role === "vendor" ? "Vendeur" : "Livreur"}
        </span>
        <Link to="/feedback" className="text-sm text-ink-700 hover:text-ember-600 font-medium">
          Signaler
        </Link>
        <button
          onClick={handleSignOut}
          className="text-sm text-ink-700 hover:text-ember-600 font-medium"
        >
          Déconnexion
        </button>
      </div>
    </div>
  );
}
