-- ============================================
-- BUDYEAT — Schéma de base de données
-- À exécuter dans Supabase : SQL Editor > New Query
-- ============================================

-- 1. Profils utilisateurs (étend auth.users avec le rôle)
-- Remarque : full_name/phone/role sont nullable ici car un compte créé via
-- Google n'a pas encore de téléphone/rôle au moment de l'inscription.
-- La page "Compléter mon profil" les remplit juste après.
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  phone text,
  role text check (role in ('customer', 'vendor', 'delivery')),
  neighborhood text,
  avatar_url text,
  created_at timestamp with time zone default now()
);

-- 2. Boutiques / Vendeurs (un vendeur peut avoir une boutique)
create table shops (
  id uuid default gen_random_uuid() primary key,
  vendor_id uuid references profiles(id) on delete cascade not null,
  name text not null,
  description text,
  category text, -- ex: 'restaurant', 'epicerie', 'autre'
  address text not null,
  logo_url text,
  is_open boolean default true,
  created_at timestamp with time zone default now()
);

-- 3. Produits
create table products (
  id uuid default gen_random_uuid() primary key,
  shop_id uuid references shops(id) on delete cascade not null,
  name text not null,
  description text,
  price integer not null, -- en FCFA
  image_url text,
  is_available boolean default true,
  created_at timestamp with time zone default now()
);

-- 4. Commandes
create table orders (
  id uuid default gen_random_uuid() primary key,
  customer_id uuid references profiles(id) not null,
  shop_id uuid references shops(id) not null,
  delivery_id uuid references profiles(id), -- assigné une fois pris en charge
  status text not null default 'pending' check (
    status in ('pending', 'accepted', 'preparing', 'ready', 'picked_up', 'delivered', 'cancelled')
  ),
  delivery_address text not null,
  total_amount integer not null, -- en FCFA (produits + frais de livraison)
  delivery_fee integer not null default 500,
  commission_amount integer, -- 10% calculé à la commande
  payment_method text check (payment_method in ('flooz', 'tmoney', 'cash')),
  payment_status text default 'pending' check (payment_status in ('pending', 'paid', 'failed')),
  created_at timestamp with time zone default now()
);

-- 5. Détails des commandes (produits dans chaque commande)
create table order_items (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references orders(id) on delete cascade not null,
  product_id uuid references products(id) not null,
  quantity integer not null default 1,
  unit_price integer not null
);

-- 6. Signalements / retours de bugs (pour que les utilisateurs signalent des problèmes)
create table feedback (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete set null,
  category text not null check (category in ('bug', 'probleme_paiement', 'probleme_commande', 'suggestion', 'autre')),
  message text not null,
  order_id uuid references orders(id), -- optionnel, si lié à une commande précise
  status text not null default 'ouvert' check (status in ('ouvert', 'en_cours', 'resolu')),
  created_at timestamp with time zone default now()
);

-- ============================================
-- SÉCURITÉ : Row Level Security (RLS)
-- ============================================

alter table profiles enable row level security;
alter table shops enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table feedback enable row level security;

-- Profiles : chacun voit/modifie son propre profil, tout le monde peut lire les profils (pour afficher noms)
create policy "Profiles visibles par tous" on profiles for select using (true);
create policy "Chacun modifie son profil" on profiles for update using (auth.uid() = id);
create policy "Chacun crée son profil" on profiles for insert with check (auth.uid() = id);

-- ============================================
-- TRIGGER : création automatique du profil
-- ============================================
-- Pourquoi : au moment de l'inscription, il n'y a pas toujours de session
-- active côté client (ex: confirmation email activée), donc auth.uid() est
-- null et l'insertion directe depuis le front viole la policy RLS
-- ci-dessus ("new row violates row-level security policy").
-- Solution : ce trigger tourne côté serveur avec les droits admin
-- (SECURITY DEFINER), donc il n'est jamais bloqué par la RLS. Il lit les
-- infos (nom, téléphone, rôle, quartier) qu'on envoie dans
-- `options.data` lors de auth.signUp(), et pour Google, il récupère au
-- minimum le nom/l'avatar fournis par Google — le reste (téléphone, rôle)
-- est complété ensuite via la page "Compléter mon profil".
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, role, neighborhood, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'phone',
    new.raw_user_meta_data->>'role',
    new.raw_user_meta_data->>'neighborhood',
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Shops : visibles par tous, modifiables seulement par le vendeur propriétaire
create policy "Boutiques visibles par tous" on shops for select using (true);
create policy "Vendeur gère sa boutique" on shops for all using (auth.uid() = vendor_id);

-- Products : visibles par tous, modifiables seulement par le vendeur de la boutique
create policy "Produits visibles par tous" on products for select using (true);
create policy "Vendeur gère ses produits" on products for all using (
  auth.uid() = (select vendor_id from shops where shops.id = products.shop_id)
);

-- Orders : visible par le client, le vendeur concerné, et le livreur assigné
create policy "Client voit ses commandes" on orders for select using (auth.uid() = customer_id);
create policy "Vendeur voit ses commandes" on orders for select using (
  auth.uid() = (select vendor_id from shops where shops.id = orders.shop_id)
);
create policy "Livreur voit ses livraisons" on orders for select using (auth.uid() = delivery_id);
create policy "Client crée une commande" on orders for insert with check (auth.uid() = customer_id);
create policy "Vendeur met à jour ses commandes" on orders for update using (
  auth.uid() = (select vendor_id from shops where shops.id = orders.shop_id)
);
create policy "Livreur met à jour ses livraisons" on orders for update using (auth.uid() = delivery_id);

-- Order items : visibles si on peut voir la commande liée
create policy "Order items liés aux commandes visibles" on order_items for select using (
  exists (select 1 from orders where orders.id = order_items.order_id)
);
create policy "Client ajoute des items à sa commande" on order_items for insert with check (
  exists (select 1 from orders where orders.id = order_items.order_id and orders.customer_id = auth.uid())
);

-- Feedback : chacun peut envoyer un signalement, et voir uniquement les siens
create policy "Chacun envoie un signalement" on feedback for insert with check (auth.uid() = user_id);
create policy "Chacun voit ses propres signalements" on feedback for select using (auth.uid() = user_id);
