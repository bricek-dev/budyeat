import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import Navbar from "../components/Navbar";

export default function ShopDetail() {
  const { shopId } = useParams();
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({}); // { productId: quantity }
  const [placing, setPlacing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("flooz");
  const { profile, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      const { data: shopData } = await supabase.from("shops").select("*").eq("id", shopId).single();
      const { data: productsData } = await supabase
        .from("products")
        .select("*")
        .eq("shop_id", shopId)
        .eq("is_available", true);
      setShop(shopData);
      setProducts(productsData || []);
    }
    load();
  }, [shopId]);

  function updateQty(productId, delta) {
    setCart((prev) => {
      const next = { ...prev };
      const qty = (next[productId] || 0) + delta;
      if (qty <= 0) delete next[productId];
      else next[productId] = qty;
      return next;
    });
  }

  const cartItems = products.filter((p) => cart[p.id]);
  const subtotal = cartItems.reduce((sum, p) => sum + p.price * cart[p.id], 0);
  const deliveryFee = 500;
  const total = subtotal + deliveryFee;

  async function placeOrder() {
    if (!user) {
      navigate("/auth");
      return;
    }
    setPlacing(true);
    try {
      const commission = Math.round(subtotal * 0.1);
      const { data: order, error } = await supabase
        .from("orders")
        .insert({
          customer_id: user.id,
          shop_id: shopId,
          delivery_address: profile?.neighborhood || "Adresse à préciser",
          total_amount: total,
          delivery_fee: deliveryFee,
          commission_amount: commission,
          payment_method: paymentMethod,
        })
        .select()
        .single();

      if (error) throw error;

      const items = cartItems.map((p) => ({
        order_id: order.id,
        product_id: p.id,
        quantity: cart[p.id],
        unit_price: p.price,
      }));
      const { error: itemsError } = await supabase.from("order_items").insert(items);
      if (itemsError) throw itemsError;

      navigate("/orders");
    } catch (err) {
      alert("Erreur lors de la commande : " + err.message);
    } finally {
      setPlacing(false);
    }
  }

  if (!shop) return <div className="p-6 text-ink-700">Chargement...</div>;

  return (
    <div className="min-h-screen bg-sand pb-32">
      <Navbar />

      <div className="px-4 pt-6 max-w-2xl mx-auto">
        <h1 className="font-display text-2xl font-bold text-ink-900">{shop.name}</h1>
        <p className="text-ink-700">{shop.description}</p>

        <div className="mt-6 space-y-3">
          {products.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl border border-ink-900/5 p-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-ink-900">{p.name}</h3>
                <p className="text-sm text-ink-700">{p.description}</p>
                <p className="text-ember-600 font-semibold mt-1">{p.price} FCFA</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => updateQty(p.id, -1)}
                  className="w-8 h-8 rounded-full bg-ember-50 text-ember-600 font-bold"
                >
                  −
                </button>
                <span className="w-4 text-center">{cart[p.id] || 0}</span>
                <button
                  onClick={() => updateQty(p.id, 1)}
                  className="w-8 h-8 rounded-full bg-ember-500 text-white font-bold"
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {cartItems.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-ink-900/10 p-4">
          <div className="max-w-2xl mx-auto">
            <div className="flex gap-2 mb-3">
              {["flooz", "tmoney", "cash"].map((m) => (
                <button
                  key={m}
                  onClick={() => setPaymentMethod(m)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium border ${
                    paymentMethod === m
                      ? "border-ember-500 bg-ember-50 text-ember-600"
                      : "border-ink-900/10 text-ink-700"
                  }`}
                >
                  {m === "flooz" ? "Flooz" : m === "tmoney" ? "T-Money" : "Cash"}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between mb-3 text-sm text-ink-700">
              <span>Sous-total : {subtotal} FCFA + livraison {deliveryFee} FCFA</span>
              <span className="font-bold text-ink-900">{total} FCFA</span>
            </div>
            <button
              onClick={placeOrder}
              disabled={placing}
              className="w-full bg-ember-500 hover:bg-ember-600 text-white font-semibold py-3 rounded-xl disabled:opacity-60"
            >
              {placing ? "Commande en cours..." : `Commander — ${total} FCFA`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
