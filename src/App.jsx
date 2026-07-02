import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import Auth from "./pages/Auth";
import CompleteProfile from "./pages/CompleteProfile";
import CustomerHome from "./pages/CustomerHome";
import ShopDetail from "./pages/ShopDetail";
import MyOrders from "./pages/MyOrders";
import VendorDashboard from "./pages/VendorDashboard";
import DeliveryDashboard from "./pages/DeliveryDashboard";
import Feedback from "./pages/Feedback";

// Un profil est "incomplet" typiquement après une connexion Google :
// le trigger SQL crée bien la ligne dans profiles, mais sans rôle/téléphone
// (Google ne fournit pas ces infos). On force alors un passage par
// /complete-profile avant d'accéder au reste de l'app.
function isProfileIncomplete(profile) {
  return !profile || !profile.role || !profile.phone;
}

function Gate({ children }) {
  const { user, profile, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-ink-700">Chargement...</div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (isProfileIncomplete(profile)) return <Navigate to="/complete-profile" replace />;
  return children;
}

function RoleHome() {
  const { profile, loading } = useAuth();
  if (loading || !profile) return <div className="min-h-screen flex items-center justify-center text-ink-700">Chargement...</div>;
  if (profile.role === "vendor") return <VendorDashboard />;
  if (profile.role === "delivery") return <DeliveryDashboard />;
  return <CustomerHome />;
}

function CompleteProfileRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-ink-700">Chargement...</div>;
  if (!user) return <Navigate to="/auth" replace />;
  return <CompleteProfile />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/auth" element={<Auth />} />
      <Route path="/complete-profile" element={<CompleteProfileRoute />} />
      <Route path="/" element={<Gate><RoleHome /></Gate>} />
      <Route path="/shop/:shopId" element={<Gate><ShopDetail /></Gate>} />
      <Route path="/orders" element={<Gate><MyOrders /></Gate>} />
      <Route path="/feedback" element={<Gate><Feedback /></Gate>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
