import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import Navbar from "../components/Navbar";

export default function VendorDashboard() {
  const { user } = useAuth();
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // formulaires
  const [showShopForm, setShowShopForm] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [shopForm, setShopForm] = useState({ name: "", description: "", category: "", address: "" });
  const [productForm, setProductForm] = useState({ name: "", description: "", price: "" });

  async function loadAll() {
    const { data: shopData } = await supabase
      .from("shops")
      .select("*")
      .eq("vendor_id", user.id)
      .maybeSingle();
    setShop(shopData);

    if (shopData) {
      const { data: productsData } = await supabase
        .from("products")
        .select("*")
        .eq("shop_id", shopData.id)
        .order("created_at", { ascending: false });
      setProducts(productsData || []);

      const { data: ordersData } = await supabase
        .from("orders")
        .select("*")
        .eq("shop_id", shopData.id)
        .order("created_at", { ascending: false });
      setOrders(ordersData || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (user) loadAll();
  }, [user]);

  async function createShop(e) {
    e.preventDefault();
    const { data, error } = await supabase
      .from("shops")
      .insert({ ...shopForm, vendor_id: user.id })
      .select()
      .single();
    if (!error) {
      setShop(data);
      setShowShopForm(false);
    } else {
      alert(error.message);
    }
  }

  async function createProduct(e) {
    e.preventDefault();
    const { error } = await supabase.from("products").insert({
      ...productForm,
      price: parseInt(productForm.price, 10),
      shop_id: shop.id,
    });
    if (!error) {
      setProductForm({ name: "", description: "", price: "" });
      setShowProductForm(false);
      loadAll();
    } else {
      alert(error.message);
    }
  }

  async function updateOrderStatus(orderId, status) {
    await supabase.from("orders").update({ status }).eq("id", orderId);
    loadAll();
  }

  const STATUS_LABELS = {
    pending: "En attente",
    accepted: "Acceptée",
    preparing: "En préparation",
    ready: "Prête",
    picked_up: "Récupérée",
    delivered: "Livrée",
    cancelled: "Annulée",
  };

  if (loading) return <div className="p-6 text-ink-700">Chargement...</div>;

  if (!shop) {
    return (
      <div className="min-h-screen bg-sand">
        <Navbar />
        <div className="px-4 pt-10 max-w-md mx-auto text-center">
          <h1 className="font-display text-2xl font-bold text-ink-900">Crée ta boutique</h1>
          <p className="text-ink-700 mt-2 mb-6">Avant de vendre, configure ta boutique BudyEat.</p>
          <form onSubmit={createShop} className="space-y-3 text-left bg-white p-5 rounded-2xl border border-ink-900/5">
            <input required placeholder="Nom de la boutique" value={shopForm.name}
              onChange={(e) => setShopForm({ ...shopForm, name: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-ink-900/10" />
            <input placeholder="Description" value={shopForm.description}
              onChange={(e) => setShopForm({ ...shopForm, description: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-ink-900/10" />
            <input placeholder="Catégorie (resto, épicerie...)" value={shopForm.category}
              onChange={(e) => setShopForm({ ...shopForm, category: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-ink-900/10" />
            <input required placeholder="Adresse / quartier" value={shopForm.address}
              onChange={(e) => setShopForm({ ...shopForm, address: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-ink-900/10" />
            <button className="w-full bg-ember-500 text-white font-semibold py-3 rounded-xl">
              Créer ma boutique
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sand pb-16">
      <Navbar />
      <div className="px-4 pt-6 max-w-2xl mx-auto">
        <h1 className="font-display text-2xl font-bold text-ink-900">{shop.name}</h1>
        <p className="text-ink-700">{products.length} produits · {orders.length} commandes</p>

        <div className="mt-6 flex items-center justify-between">
          <h2 className="font-semibold text-ink-900">Mes produits</h2>
          <button onClick={() => setShowProductForm(!showProductForm)} className="text-sm text-ember-600 font-semibold">
            + Ajouter un produit
          </button>
        </div>

        {showProductForm && (
          <form onSubmit={createProduct} className="mt-3 space-y-3 bg-white p-4 rounded-2xl border border-ink-900/5">
            <input required placeholder="Nom du produit" value={productForm.name}
              onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
              className="w-full px-4 py-2 rounded-xl border border-ink-900/10" />
            <input placeholder="Description" value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              className="w-full px-4 py-2 rounded-xl border border-ink-900/10" />
            <input required type="number" placeholder="Prix en FCFA" value={productForm.price}
              onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
              className="w-full px-4 py-2 rounded-xl border border-ink-900/10" />
            <button className="w-full bg-ember-500 text-white font-semibold py-2 rounded-xl">Ajouter</button>
          </form>
        )}

        <div className="mt-3 space-y-2">
          {products.map((p) => (
            <div key={p.id} className="bg-white p-3 rounded-xl border border-ink-900/5 flex justify-between">
              <span className="font-medium text-ink-900">{p.name}</span>
              <span className="text-ember-600 font-semibold">{p.price} FCFA</span>
            </div>
          ))}
        </div>

        <h2 className="font-semibold text-ink-900 mt-8 mb-3">Commandes reçues</h2>
        <div className="space-y-2">
          {orders.length === 0 && <p className="text-sm text-ink-700">Aucune commande pour l'instant.</p>}
          {orders.map((o) => (
            <div key={o.id} className="bg-white p-4 rounded-xl border border-ink-900/5">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold text-ink-900">{o.total_amount} FCFA</span>
                <span className="text-xs px-2 py-1 rounded-full bg-ember-50 text-ember-600 font-medium">
                  {STATUS_LABELS[o.status]}
                </span>
              </div>
              <p className="text-sm text-ink-700 mb-2">Livraison : {o.delivery_address} · {o.payment_method}</p>
              {o.status === "pending" && (
                <button onClick={() => updateOrderStatus(o.id, "accepted")}
                  className="text-sm text-white bg-leaf-500 px-3 py-1.5 rounded-lg font-medium mr-2">
                  Accepter
                </button>
              )}
              {o.status === "accepted" && (
                <button onClick={() => updateOrderStatus(o.id, "preparing")}
                  className="text-sm text-white bg-ember-500 px-3 py-1.5 rounded-lg font-medium mr-2">
                  Démarrer la préparation
                </button>
              )}
              {o.status === "preparing" && (
                <button onClick={() => updateOrderStatus(o.id, "ready")}
                  className="text-sm text-white bg-ember-500 px-3 py-1.5 rounded-lg font-medium mr-2">
                  Marquer prête
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
