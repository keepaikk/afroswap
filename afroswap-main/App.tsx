
import React, { useState, useEffect, useMemo } from 'react';
// Fix: Added useParams to react-router-dom imports to fix errors on line 342 and 574
import { HashRouter, Routes, Route, Link, useNavigate, useLocation, useParams } from 'react-router-dom';
import { 
  ShoppingBag, 
  Store, 
  ShieldCheck, 
  User as UserIcon, 
  PlusCircle, 
  Package, 
  Search, 
  Bell, 
  Menu, 
  X,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  MapPin,
  Clock,
  ExternalLink
} from 'lucide-react';

import { UserRole, TradeStatus, Product, Order, User, CryptoCurrency } from './types';
import { MOCK_USERS, MOCK_PRODUCTS, CRYPTO_INFO } from './constants';
import { generateProductDescription } from './services/gemini';

// --- Global Context Mock ---
interface GlobalState {
  currentUser: User;
  products: Product[];
  orders: Order[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  setCurrentUser: React.Dispatch<React.SetStateAction<User>>;
}

const AppContext = React.createContext<GlobalState | null>(null);

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User>(MOCK_USERS[1]); // Default to Buyer
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>([]);

  const value = useMemo(() => ({
    currentUser,
    products,
    orders,
    setProducts,
    setOrders,
    setCurrentUser
  }), [currentUser, products, orders]);

  return (
    <AppContext.Provider value={value}>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/sell" element={<SellProduct />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/order/:id" element={<OrderEscrow />} />
            <Route path="/admin" element={<AdminPanel />} />
          </Routes>
        </Layout>
      </HashRouter>
    </AppContext.Provider>
  );
};

// --- Layout Component ---
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, setCurrentUser } = React.useContext(AppContext)!;
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const switchRole = (role: UserRole) => {
    const user = MOCK_USERS.find(u => u.role === role);
    if (user) setCurrentUser(user);
    setIsMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="sticky top-0 z-50 glass-card border-b border-white/10 px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 cta-gradient rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
              AS
            </div>
            <span className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-amber-400 to-emerald-400 heading-font hidden sm:block">
              AfroSwap
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium">
            <Link to="/marketplace" className="hover:text-amber-400 transition-colors flex items-center gap-1">
              <ShoppingBag size={18} /> Marketplace
            </Link>
            <Link to="/sell" className="hover:text-emerald-400 transition-colors flex items-center gap-1">
              <PlusCircle size={18} /> Sell Item
            </Link>
            <Link to="/dashboard" className="hover:text-purple-400 transition-colors flex items-center gap-1">
              <Package size={18} /> My Trades
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex flex-col items-end mr-2">
              <span className="text-xs text-slate-400 uppercase tracking-widest font-bold">Persona:</span>
              <span className="text-sm font-semibold text-amber-400">{currentUser.name}</span>
            </div>
            
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 glass-button rounded-xl"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile / Role Switcher Menu */}
        {isMenuOpen && (
          <div className="absolute top-full left-0 right-0 bg-slate-900/95 border-b border-white/10 p-6 shadow-2xl animate-in slide-in-from-top-4 duration-200">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="text-slate-400 text-xs font-bold uppercase tracking-widest">Navigation</h3>
                <div className="grid grid-cols-2 gap-4">
                   <Link to="/" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-4 glass-button rounded-2xl">
                    <TrendingUp size={20} className="text-amber-500" /> Home
                   </Link>
                   <Link to="/marketplace" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-4 glass-button rounded-2xl">
                    <ShoppingBag size={20} className="text-emerald-500" /> Market
                   </Link>
                   <Link to="/dashboard" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-4 glass-button rounded-2xl">
                    <Package size={20} className="text-purple-500" /> Trades
                   </Link>
                   <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-4 glass-button rounded-2xl">
                    <ShieldCheck size={20} className="text-red-500" /> Admin
                   </Link>
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="text-slate-400 text-xs font-bold uppercase tracking-widest">Switch Simulator Persona</h3>
                <div className="flex flex-wrap gap-3">
                  <button onClick={() => switchRole(UserRole.BUYER)} className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${currentUser.role === UserRole.BUYER ? 'success-gradient text-white' : 'glass-button'}`}>Buyer Mode</button>
                  <button onClick={() => switchRole(UserRole.SELLER)} className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${currentUser.role === UserRole.SELLER ? 'success-gradient text-white' : 'glass-button'}`}>Seller Mode</button>
                  <button onClick={() => switchRole(UserRole.ADMIN)} className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${currentUser.role === UserRole.ADMIN ? 'bg-red-500 text-white shadow-lg shadow-red-500/30' : 'glass-button'}`}>Admin Mode</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8">
        {children}
      </main>

      <footer className="border-t border-white/10 py-12 px-8 bg-slate-900/50 mt-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 success-gradient rounded-lg flex items-center justify-center text-white font-bold">AS</div>
              <span className="text-xl font-bold heading-font">AfroSwap</span>
            </div>
            <p className="text-slate-400 max-w-md">
              The next-generation P2P crypto marketplace for physical goods in Africa. Safe, decentralized escrow and dispute resolution for Ghana and beyond.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4 text-amber-400">Support</h4>
            <ul className="text-slate-400 space-y-2 text-sm font-medium">
              <li className="hover:text-white cursor-pointer transition-colors">Escrow Guide</li>
              <li className="hover:text-white cursor-pointer transition-colors">Shipping Tips</li>
              <li className="hover:text-white cursor-pointer transition-colors">Dispute Center</li>
              <li className="hover:text-white cursor-pointer transition-colors">Trust & Safety</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4 text-emerald-400">Community</h4>
            <ul className="text-slate-400 space-y-2 text-sm font-medium">
              <li className="hover:text-white cursor-pointer transition-colors">Telegram Group</li>
              <li className="hover:text-white cursor-pointer transition-colors">Twitter / X</li>
              <li className="hover:text-white cursor-pointer transition-colors">African Crypto Hub</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-white/5 text-center text-slate-500 text-sm font-bold uppercase tracking-widest">
          &copy; 2024 AfroSwap. Built for the African Digital Economy.
        </div>
      </footer>
    </div>
  );
};

// --- Components ---

const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const crypto = CRYPTO_INFO[product.currency];
  return (
    <Link to={`/product/${product.id}`} className="group glass-card rounded-3xl overflow-hidden hover:scale-[1.03] transition-all hover:shadow-2xl hover:shadow-emerald-500/10 block border border-white/10">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-700" />
        <div className="absolute top-3 left-3 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-bold border border-white/20 uppercase tracking-widest">
          {product.condition}
        </div>
        <div className="absolute bottom-3 right-3 px-4 py-1.5 success-gradient rounded-full text-xs font-black shadow-lg">
          {crypto.icon} {product.cryptoPrice} {product.currency}
        </div>
      </div>
      <div className="p-6">
        <div className="text-[10px] text-amber-400 mb-2 flex items-center gap-1 uppercase tracking-widest font-black">
          <MapPin size={12} /> {product.location}
        </div>
        <h3 className="font-bold text-lg mb-2 line-clamp-1 group-hover:text-amber-400 transition-colors">{product.title}</h3>
        <div className="flex justify-between items-center mt-5 pt-4 border-t border-white/5">
          <span className="text-sm font-black text-slate-100">~${product.price} USD</span>
          <div className="flex items-center gap-1 text-[10px] text-slate-500 font-bold uppercase">
            <Clock size={12} /> {new Date(product.createdAt).toLocaleDateString()}
          </div>
        </div>
      </div>
    </Link>
  );
};

// --- Pages ---

const Home: React.FC = () => {
  const { products } = React.useContext(AppContext)!;
  return (
    <div className="space-y-20">
      <section className="relative py-24 px-10 rounded-[2.5rem] overflow-hidden">
        <div className="absolute inset-0 bg-slate-900/40 z-0"></div>
        <div className="absolute inset-0 cta-gradient opacity-5 z-0"></div>
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-5 py-2 glass-button rounded-full text-amber-400 font-black text-xs uppercase tracking-widest mb-8">
            <ShieldCheck size={16} /> Escrow Secured Trading
          </div>
          <h1 className="text-6xl md:text-8xl font-black mb-8 leading-[1.05] heading-font tracking-tight">
            Trade <span className="text-emerald-400">Goods</span> <br /> With <span className="bg-clip-text text-transparent cta-gradient">Crypto</span>.
          </h1>
          <p className="text-xl text-slate-300 mb-12 leading-relaxed max-w-xl font-medium">
            The elite P2P marketplace for Africa. Swap anything using BTC, ETH, SOL or XLM with institutional-grade escrow.
          </p>
          <div className="flex flex-wrap gap-5">
            <Link to="/marketplace" className="px-10 py-5 cta-gradient rounded-2xl font-black text-xl shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3">
              Explore Now <ChevronRight size={24} />
            </Link>
            <Link to="/sell" className="px-10 py-5 glass-button rounded-2xl font-black text-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3">
              Start Selling
            </Link>
          </div>
        </div>
        <div className="hidden lg:block absolute right-[-10%] top-1/2 -translate-y-1/2 w-2/3 aspect-square bg-emerald-500/10 blur-[150px] rounded-full"></div>
      </section>

      <section>
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="text-4xl font-black heading-font mb-2">Top Picks</h2>
            <p className="text-emerald-400 uppercase tracking-[0.2em] text-xs font-black">Verified local inventory</p>
          </div>
          <Link to="/marketplace" className="glass-button px-6 py-3 rounded-2xl text-sm font-black flex items-center gap-2 group">
            View Market <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {products.slice(0, 3).map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="glass-card p-10 rounded-[2rem] border-t-4 border-amber-500 hover:border-amber-400 transition-colors">
          <div className="w-16 h-16 cta-gradient rounded-2xl flex items-center justify-center text-white mb-8 shadow-lg">
            <ShieldCheck size={36} />
          </div>
          <h3 className="text-2xl font-black mb-4 heading-font">Escrow Lock</h3>
          <p className="text-slate-400 font-medium leading-relaxed">Safety first. Your crypto is only released when you confirm receipt. Zero risk, total trust.</p>
        </div>
        <div className="glass-card p-10 rounded-[2rem] border-t-4 border-emerald-500 hover:border-emerald-400 transition-colors">
          <div className="w-16 h-16 success-gradient rounded-2xl flex items-center justify-center text-white mb-8 shadow-lg">
            <TrendingUp size={36} />
          </div>
          <h3 className="text-2xl font-black mb-4 heading-font">Hyper-Growth</h3>
          <p className="text-slate-400 font-medium leading-relaxed">The fastest growing P2P network in Ghana. Join thousands of merchants scaling with crypto.</p>
        </div>
        <div className="glass-card p-10 rounded-[2rem] border-t-4 border-purple-500 hover:border-purple-400 transition-colors">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white mb-8 shadow-lg">
            <AlertTriangle size={36} />
          </div>
          <h3 className="text-2xl font-black mb-4 heading-font">Fair Resolve</h3>
          <p className="text-slate-400 font-medium leading-relaxed">Disputes are handled by real African market experts. Fast, transparent, and undeniably fair.</p>
        </div>
      </section>
    </div>
  );
};

const Marketplace: React.FC = () => {
  const { products } = React.useContext(AppContext)!;
  const [search, setSearch] = useState("");
  const filtered = products.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
        <div>
          <h2 className="text-4xl font-black heading-font">Browse Market</h2>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Found {filtered.length} products near you</p>
        </div>
        <div className="relative w-full md:w-[450px]">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={22} />
          <input 
            type="text" 
            placeholder="What are you looking for today?" 
            className="w-full pl-14 pr-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500/50 transition-all font-medium text-lg"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filtered.map(p => <ProductCard key={p.id} product={p} />)}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-24 glass-card rounded-[2.5rem] border-2 border-dashed border-white/10">
          <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search size={40} className="text-slate-600" />
          </div>
          <h3 className="text-2xl font-black mb-2">Empty Search</h3>
          <p className="text-slate-400 font-medium">We couldn't find anything matching your request.</p>
          <button onClick={() => setSearch("")} className="mt-8 glass-button px-8 py-3 rounded-2xl text-sm font-black">Clear Search</button>
        </div>
      )}
    </div>
  );
};

const ProductDetail: React.FC = () => {
  const { id } = useParams();
  const { products, currentUser, orders, setOrders } = React.useContext(AppContext)!;
  const navigate = useNavigate();
  const product = products.find(p => p.id === id);

  if (!product) return <div>Product not found.</div>;

  const crypto = CRYPTO_INFO[product.currency];

  const handleBuy = () => {
    const newOrder: Order = {
      id: 'ord_' + Math.random().toString(36).substr(2, 9),
      productId: product.id,
      buyerId: currentUser.id,
      sellerId: product.sellerId,
      amount: product.cryptoPrice,
      currency: product.currency,
      status: TradeStatus.PENDING_PAYMENT,
      escrowAddress: '0x' + Math.random().toString(36).substr(2, 20),
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    setOrders([newOrder, ...orders]);
    navigate(`/order/${newOrder.id}`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
      <div className="space-y-8 sticky top-28">
        <div className="aspect-[4/3] rounded-[2.5rem] overflow-hidden glass-card border-2 border-white/10 shadow-2xl group">
          <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
        </div>
        <div className="grid grid-cols-4 gap-4">
           {[...Array(4)].map((_, i) => (
             <div key={i} className="aspect-square rounded-2xl bg-white/5 border border-white/10 overflow-hidden hover:border-amber-500/50 cursor-pointer transition-all">
               <img src={`https://picsum.photos/seed/${product.id}-${i}/200`} className="w-full h-full object-cover opacity-60 hover:opacity-100 transition-opacity" />
             </div>
           ))}
        </div>
      </div>

      <div className="space-y-10">
        <div>
          <div className="flex items-center gap-2 text-amber-400 font-black mb-4 text-xs uppercase tracking-[0.2em]">
            <Store size={18} /> Verified Physical Merchant
          </div>
          <h1 className="text-5xl font-black heading-font leading-[1.1] mb-6">{product.title}</h1>
          <div className="flex items-center gap-4">
            <div className="px-4 py-1.5 glass-button rounded-full text-[10px] font-black uppercase tracking-widest text-emerald-400">
               Stock: Ready to Ship
            </div>
            <div className="px-4 py-1.5 glass-button rounded-full text-[10px] font-black uppercase tracking-widest text-amber-400">
               Escrow Enabled
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="p-8 glass-card rounded-[2rem] border-l-8 border-emerald-500 shadow-xl">
            <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest block mb-2">Swap Price</span>
            <span className="text-3xl font-black text-emerald-400 tracking-tight">{product.cryptoPrice} {product.currency}</span>
          </div>
          <div className="p-8 glass-card rounded-[2rem] border-l-8 border-amber-500 shadow-xl">
            <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest block mb-2">Fiat Reference</span>
            <span className="text-3xl font-black text-white tracking-tight">~${product.price} <span className="text-sm font-medium text-slate-500">USD</span></span>
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="font-black text-xl flex items-center gap-3 heading-font uppercase tracking-widest">
            <div className="w-1 h-6 cta-gradient rounded-full"></div> Product Details
          </h3>
          <p className="text-slate-300 leading-relaxed text-lg whitespace-pre-line bg-white/5 p-8 rounded-3xl border border-white/10 font-medium">
            {product.description}
          </p>
          <div className="grid grid-cols-2 gap-8 px-4">
            <div className="flex items-center gap-3 text-slate-400 font-bold">
              <MapPin size={22} className="text-amber-500" /> <span className="text-sm uppercase tracking-widest">{product.location}</span>
            </div>
            <div className="flex items-center gap-3 text-slate-400 font-bold">
              <CheckCircle2 size={22} className="text-emerald-500" /> <span className="text-sm uppercase tracking-widest">{product.condition}</span>
            </div>
          </div>
        </div>

        <div className="pt-10 border-t border-white/10">
          <button 
            onClick={handleBuy}
            className="w-full py-7 cta-gradient rounded-[2.5rem] font-black text-2xl shadow-2xl hover:scale-[1.03] active:scale-95 transition-all flex items-center justify-center gap-4 group"
          >
            Secure Buy Now <CreditCard size={28} className="group-hover:rotate-12 transition-transform" />
          </button>
          <div className="flex items-center justify-center gap-4 mt-6 text-slate-500">
             <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest">
                <ShieldCheck size={14} className="text-emerald-500" /> Anti-Fraud Escrow
             </div>
             <div className="w-1 h-1 bg-slate-700 rounded-full"></div>
             <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest">
                <Package size={14} className="text-amber-500" /> Delivery Guaranteed
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SellProduct: React.FC = () => {
  const { currentUser, setProducts, products } = React.useContext(AppContext)!;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    category: "Electronics",
    price: 0,
    cryptoPrice: 0,
    currency: CryptoCurrency.BTC,
    location: "Accra, Ghana",
    condition: "New" as any,
    description: ""
  });

  const handleAISuggest = async () => {
    if (!formData.title) return;
    setLoading(true);
    const desc = await generateProductDescription(formData.title, formData.category);
    setFormData(prev => ({ ...prev, description: desc }));
    setLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newProduct: Product = {
      id: 'p' + Math.random().toString(36).substr(2, 9),
      sellerId: currentUser.id,
      ...formData,
      images: ['https://picsum.photos/seed/' + Math.random() + '/800/600'],
      createdAt: Date.now()
    };
    setProducts([newProduct, ...products]);
    navigate('/marketplace');
  };

  return (
    <div className="max-w-3xl mx-auto glass-card p-12 rounded-[3rem] border-2 border-white/10 shadow-2xl">
      <div className="flex items-center gap-6 mb-12">
        <div className="w-16 h-16 success-gradient rounded-[1.5rem] flex items-center justify-center text-white shadow-xl">
          <Store size={32} />
        </div>
        <div>
          <h2 className="text-4xl font-black heading-font tracking-tight">Post Listing</h2>
          <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">Cash out physical goods in crypto</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="space-y-3">
          <label className="text-[10px] font-black text-amber-400 uppercase tracking-[0.2em] ml-2">What are you selling?</label>
          <input 
            type="text" 
            required 
            placeholder="e.g. Brand New Sony PlayStation 5" 
            className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all font-bold text-lg"
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
          />
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">Category</label>
            <select 
              className="w-full px-6 py-4 bg-slate-800 border border-white/10 rounded-2xl font-bold cursor-pointer hover:border-white/30 transition-all"
              value={formData.category}
              onChange={(e) => setFormData({...formData, category: e.target.value})}
            >
              <option>Electronics</option>
              <option>Furniture</option>
              <option>Fashion</option>
              <option>Automotive</option>
              <option>Health</option>
            </select>
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">Item Condition</label>
            <select 
              className="w-full px-6 py-4 bg-slate-800 border border-white/10 rounded-2xl font-bold cursor-pointer hover:border-white/30 transition-all"
              value={formData.condition}
              onChange={(e) => setFormData({...formData, condition: e.target.value as any})}
            >
              <option>New</option>
              <option>Used - Like New</option>
              <option>Used - Good</option>
              <option>Used - Fair</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">Target USD</label>
            <input type="number" required className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl font-bold" value={formData.price} onChange={(e) => setFormData({...formData, price: +e.target.value})} />
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] ml-2">Crypto Price</label>
            <input type="number" step="0.0001" required className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl font-bold text-emerald-400" value={formData.cryptoPrice} onChange={(e) => setFormData({...formData, cryptoPrice: +e.target.value})} />
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">Blockchain</label>
            <select className="w-full px-6 py-4 bg-slate-800 border border-white/10 rounded-2xl font-bold" value={formData.currency} onChange={(e) => setFormData({...formData, currency: e.target.value as any})}>
              <option value={CryptoCurrency.BTC}>BTC (Bitcoin)</option>
              <option value={CryptoCurrency.ETH}>ETH (Ethereum)</option>
              <option value={CryptoCurrency.SOL}>SOL (Solana)</option>
              <option value={CryptoCurrency.XLM}>XLM (Stellar)</option>
              <option value={CryptoCurrency.XRP}>XRP (Ripple)</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center px-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Full Description</label>
            <button 
              type="button" 
              onClick={handleAISuggest}
              disabled={loading || !formData.title}
              className="px-4 py-2 glass-button rounded-xl text-[10px] font-black text-emerald-400 flex items-center gap-2 hover:bg-emerald-500/10 disabled:opacity-50 transition-all uppercase tracking-widest"
            >
              <TrendingUp size={14} /> AI Autocomplete
            </button>
          </div>
          <textarea 
            required 
            rows={6} 
            placeholder="Tell buyers exactly what they are getting..."
            className="w-full px-6 py-5 bg-white/5 border border-white/10 rounded-3xl font-medium focus:ring-4 focus:ring-emerald-500/10 transition-all"
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
          />
        </div>

        <button type="submit" className="w-full py-6 success-gradient rounded-[2rem] font-black text-2xl shadow-2xl hover:scale-[1.02] active:scale-95 transition-all mt-6 uppercase tracking-widest">
          Go Live On Market
        </button>
      </form>
    </div>
  );
};

const OrderEscrow: React.FC = () => {
  const { id } = useParams();
  const { orders, products, setOrders, currentUser } = React.useContext(AppContext)!;
  const order = orders.find(o => o.id === id);
  const product = products.find(p => p?.id === order?.productId);

  if (!order || !product) return <div>Order tracking not found.</div>;

  const steps = [
    { status: TradeStatus.PENDING_PAYMENT, label: "Wait Payment", desc: "Escrow open" },
    { status: TradeStatus.ESCROW_LOCKED, label: "Secured", desc: "Funds locked" },
    { status: TradeStatus.PENDING_SHIPMENT, label: "Processing", desc: "Seller active" },
    { status: TradeStatus.IN_TRANSIT, label: "Shipping", desc: "On the move" },
    { status: TradeStatus.DELIVERED, label: "Arrived", desc: "Review item" },
    { status: TradeStatus.COMPLETED, label: "Success", desc: "Trade closed" },
  ];

  const updateStatus = (status: TradeStatus) => {
    setOrders(orders.map(o => o.id === id ? { ...o, status, updatedAt: Date.now() } : o));
  };

  const currentStepIndex = steps.findIndex(s => s.status === order.status);

  return (
    <div className="space-y-12 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row gap-10 items-center bg-white/5 p-10 rounded-[3rem] border border-white/10">
        <div className="w-full md:w-48 aspect-square rounded-[2rem] overflow-hidden glass-card border-2 border-white/10 shadow-xl">
          <img src={product.images[0]} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 space-y-4 text-center md:text-left">
          <div className="px-5 py-1.5 glass-button text-amber-400 rounded-full text-[10px] font-black uppercase tracking-[0.2em] inline-block">
            Secure Trade ID: {order.id}
          </div>
          <h2 className="text-4xl font-black heading-font tracking-tight">{product.title}</h2>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-10">
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-2">Blockchain Value</p>
              <p className="text-2xl font-black text-emerald-400">{order.amount} {order.currency}</p>
            </div>
            <div className="h-10 w-px bg-white/10 hidden md:block"></div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-2">Current Stage</p>
              <p className="text-2xl font-black text-amber-500 uppercase tracking-tighter">{order.status.replace('_', ' ')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card p-12 rounded-[3rem] border border-white/10 shadow-2xl">
        <h3 className="text-2xl font-black mb-12 flex items-center gap-3 heading-font uppercase tracking-widest">
          <ShieldCheck className="text-emerald-400" size={32} /> Escrow Progress Tracker
        </h3>
        
        <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-10 md:gap-4 px-6">
          <div className="absolute top-1/2 left-8 right-8 h-1 bg-white/5 -translate-y-1/2 hidden md:block"></div>
          {steps.map((s, i) => {
            const isCompleted = i < currentStepIndex || order.status === TradeStatus.COMPLETED;
            const isCurrent = order.status === s.status;
            return (
              <div key={s.label} className="relative z-10 flex md:flex-col items-center gap-5 text-center transition-all duration-500">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 shadow-xl transition-all duration-500 ${
                  isCompleted ? 'success-gradient border-emerald-400 text-white' : 
                  isCurrent ? 'cta-gradient border-amber-400 text-white animate-pulse shadow-amber-500/50 scale-110' : 
                  'bg-slate-800 border-white/10 text-slate-600'
                }`}>
                  {isCompleted ? <CheckCircle2 size={28} /> : <div className="text-lg font-black">{i + 1}</div>}
                </div>
                <div className="text-left md:text-center">
                  <p className={`text-sm font-black uppercase tracking-widest ${isCurrent ? 'text-amber-400' : isCompleted ? 'text-emerald-400' : 'text-slate-600'}`}>{s.label}</p>
                  <p className="text-[10px] text-slate-500 uppercase font-black hidden md:block mt-1">{s.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="glass-card p-10 rounded-[3rem] border-2 border-white/5 space-y-6">
          <h4 className="font-black flex items-center gap-3 text-amber-400 uppercase tracking-[0.2em] text-xs">
            <CreditCard size={20} /> Payment Details
          </h4>
          <div className="p-6 bg-black/40 rounded-3xl border border-white/10 space-y-4">
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Vault Deposit Address</p>
            <div className="flex items-center justify-between gap-4">
              <code className="text-emerald-400 font-bold text-sm break-all bg-emerald-500/5 px-4 py-2 rounded-xl border border-emerald-500/20">{order.escrowAddress}</code>
              <button className="p-3 glass-button rounded-xl text-slate-400 hover:text-white"><PlusCircle size={20} /></button>
            </div>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed font-medium bg-amber-500/5 p-6 rounded-2xl border border-amber-500/10">
            Send exactly <strong className="text-amber-400">{order.amount} {order.currency}</strong> to the vault above. Do not include transaction fees in the amount.
          </p>
        </div>

        <div className="glass-card p-10 rounded-[3rem] border-2 border-white/5 space-y-8">
          <h4 className="font-black uppercase tracking-[0.2em] text-xs flex items-center gap-3">
            <TrendingUp size={20} className="text-emerald-400" /> Transaction Controls
          </h4>
          
          <div className="flex flex-col gap-5">
            {order.status === TradeStatus.PENDING_PAYMENT && currentUser.role === UserRole.BUYER && (
              <button onClick={() => updateStatus(TradeStatus.ESCROW_LOCKED)} className="w-full py-5 success-gradient rounded-2xl font-black text-lg shadow-xl hover:scale-[1.03] active:scale-95 transition-all uppercase tracking-widest">
                Confirm Payment Sent
              </button>
            )}
            
            {order.status === TradeStatus.ESCROW_LOCKED && currentUser.role === UserRole.SELLER && (
              <button onClick={() => updateStatus(TradeStatus.PENDING_SHIPMENT)} className="w-full py-5 cta-gradient rounded-2xl font-black text-lg shadow-xl hover:scale-[1.03] active:scale-95 transition-all uppercase tracking-widest">
                Initiate Shipping
              </button>
            )}

            {order.status === TradeStatus.PENDING_SHIPMENT && currentUser.role === UserRole.SELLER && (
              <button onClick={() => updateStatus(TradeStatus.IN_TRANSIT)} className="w-full py-5 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl font-black text-lg shadow-xl hover:scale-[1.03] transition-all uppercase tracking-widest">
                Mark Shipped
              </button>
            )}

            {order.status === TradeStatus.IN_TRANSIT && currentUser.role === UserRole.BUYER && (
              <button onClick={() => updateStatus(TradeStatus.DELIVERED)} className="w-full py-5 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl font-black text-lg shadow-xl hover:scale-[1.03] transition-all uppercase tracking-widest">
                Item Delivered
              </button>
            )}

            {order.status === TradeStatus.DELIVERED && currentUser.role === UserRole.BUYER && (
              <div className="grid grid-cols-2 gap-5">
                <button onClick={() => updateStatus(TradeStatus.COMPLETED)} className="py-5 success-gradient rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl">
                  Release Vault
                </button>
                <button onClick={() => updateStatus(TradeStatus.DISPUTED)} className="py-5 bg-red-500/10 text-red-500 border-2 border-red-500/30 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all">
                  Report Issue
                </button>
              </div>
            )}

            {order.status === TradeStatus.COMPLETED && (
              <div className="p-8 bg-emerald-500/10 border-2 border-emerald-500/20 rounded-[2rem] text-center shadow-2xl">
                <CheckCircle2 size={40} className="mx-auto text-emerald-400 mb-4" />
                <p className="text-emerald-400 font-black text-xl heading-font uppercase tracking-widest">Trade Finished</p>
                <p className="text-xs text-slate-500 mt-2 font-bold">Funds released to seller. Marketplace fee settled.</p>
              </div>
            )}

            {order.status === TradeStatus.DISPUTED && (
              <div className="p-8 bg-red-500/10 border-2 border-red-500/20 rounded-[2rem] text-center">
                <AlertTriangle size={40} className="mx-auto text-red-400 mb-4" />
                <p className="text-red-400 font-black text-xl heading-font uppercase tracking-widest">Under Review</p>
                <p className="text-xs text-slate-500 mt-2 font-bold">Admin mediator assigned. Expect update in 24h.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const Dashboard: React.FC = () => {
  const { currentUser, orders, products } = React.useContext(AppContext)!;
  const myOrders = orders.filter(o => o.buyerId === currentUser.id || o.sellerId === currentUser.id);

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-black heading-font">My Activity</h2>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Reputation: {currentUser.reputation} ⭐</p>
        </div>
        <div className="flex items-center gap-5 p-3 glass-card rounded-2xl pr-6">
           <div className="w-12 h-12 rounded-xl cta-gradient flex items-center justify-center text-white font-black text-xl">
             {currentUser.name[0]}
           </div>
           <div>
             <p className="text-xs text-slate-500 font-black uppercase tracking-widest">Active User</p>
             <p className="text-sm font-black text-white">{currentUser.name}</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass-card p-10 rounded-[2.5rem] text-center border-b-8 border-emerald-500 shadow-xl">
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-3">Trades Finalized</p>
          <p className="text-5xl font-black text-emerald-400">{myOrders.filter(o => o.status === TradeStatus.COMPLETED).length}</p>
        </div>
        <div className="glass-card p-10 rounded-[2.5rem] text-center border-b-8 border-amber-500 shadow-xl">
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-3">Escrow Value Locked</p>
          <p className="text-5xl font-black text-amber-500">
             {myOrders.filter(o => o.status !== TradeStatus.COMPLETED && o.status !== TradeStatus.CANCELLED).length}
          </p>
        </div>
        <div className="glass-card p-10 rounded-[2.5rem] text-center border-b-8 border-purple-500 shadow-xl">
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-3">Trust Score</p>
          <p className="text-5xl font-black text-purple-400">{(currentUser.reputation * 20).toFixed(0)}%</p>
        </div>
      </div>

      <div className="space-y-8">
        <h3 className="text-2xl font-black heading-font uppercase tracking-widest">Trade History</h3>
        <div className="space-y-5">
          {myOrders.map(o => {
            const prod = products.find(p => p.id === o.productId);
            return (
              <Link key={o.id} to={`/order/${o.id}`} className="glass-card p-8 rounded-[2rem] flex flex-col md:flex-row items-center justify-between gap-6 hover:bg-white/10 transition-all border-2 border-white/5 hover:border-amber-500/20 group">
                <div className="flex items-center gap-6 w-full md:w-auto">
                  <div className="w-20 h-20 bg-slate-800 rounded-2xl overflow-hidden border-2 border-white/10 shadow-lg">
                    <img src={prod?.images[0]} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  </div>
                  <div>
                    <h4 className="font-black text-xl group-hover:text-amber-400 transition-colors">{prod?.title}</h4>
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-1">ID: {o.id} • {new Date(o.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-10 w-full md:w-auto justify-between md:justify-end">
                  <div className="text-right">
                    <p className="text-xl font-black text-emerald-400 tracking-tight">{o.amount} {o.currency}</p>
                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Asset Value</p>
                  </div>
                  <div className={`px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest border-2 ${
                    o.status === TradeStatus.COMPLETED ? 'bg-emerald-500/5 border-emerald-500/30 text-emerald-400' :
                    o.status === TradeStatus.DISPUTED ? 'bg-red-500/5 border-red-500/30 text-red-400' :
                    'bg-amber-500/5 border-amber-500/30 text-amber-400'
                  }`}>
                    {o.status.replace('_', ' ')}
                  </div>
                  <ChevronRight size={24} className="text-slate-600 group-hover:text-white transition-colors" />
                </div>
              </Link>
            );
          })}
          {myOrders.length === 0 && (
            <div className="p-20 text-center glass-card rounded-[2.5rem] border-2 border-dashed border-white/10">
              <ShoppingBag size={48} className="mx-auto text-slate-700 mb-6" />
              <h3 className="text-2xl font-black mb-2">No Transactions</h3>
              <p className="text-slate-500 font-medium">Your trade history will appear here once you buy or sell items.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminPanel: React.FC = () => {
  const { orders, products, currentUser } = React.useContext(AppContext)!;
  if (currentUser.role !== UserRole.ADMIN) {
    return (
      <div className="text-center py-24 glass-card rounded-[3rem] border-2 border-red-500/20">
        <AlertTriangle size={80} className="mx-auto text-red-500 mb-8 animate-bounce" />
        <h2 className="text-4xl font-black mb-4 heading-font uppercase tracking-widest">Restricted Area</h2>
        <p className="text-slate-400 font-medium text-lg">System Administration requires Level 1 clearance.</p>
        <p className="text-xs text-slate-600 mt-4 font-black uppercase tracking-widest">Current ID Role: {currentUser.role}</p>
      </div>
    );
  }

  const disputes = orders.filter(o => o.status === TradeStatus.DISPUTED);

  return (
    <div className="space-y-16">
      <div className="flex flex-col md:flex-row gap-8 items-center justify-between">
        <div>
          <h2 className="text-5xl font-black heading-font flex items-center gap-4 uppercase tracking-tighter">
            <div className="w-4 h-12 bg-red-500 rounded-full"></div> Admin Dashboard
          </h2>
          <p className="text-slate-500 text-xs font-black uppercase tracking-[0.3em] mt-2 ml-8">Real-time Platform Monitoring</p>
        </div>
        <div className="flex gap-6">
          <div className="glass-card px-8 py-5 rounded-[2rem] border-l-8 border-amber-500 shadow-2xl">
            <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Fee Model</p>
            <p className="font-black text-amber-400 text-2xl">2.5% P2P</p>
          </div>
          <div className="glass-card px-8 py-5 rounded-[2rem] border-l-8 border-emerald-500 shadow-2xl">
            <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Global Health</p>
            <p className="font-black text-emerald-400 text-2xl tracking-tighter">STABLE</p>
          </div>
        </div>
      </div>

      <section className="space-y-8">
        <h3 className="text-2xl font-black text-red-400 flex items-center gap-3 uppercase tracking-widest heading-font">
          <AlertTriangle size={24} /> Urgent Disputes ({disputes.length})
        </h3>
        <div className="space-y-6">
          {disputes.map(d => {
            const p = products.find(prod => prod.id === d.productId);
            return (
              <div key={d.id} className="glass-card p-10 rounded-[2.5rem] border-2 border-red-500/20 flex flex-col lg:flex-row gap-8 items-center justify-between hover:bg-red-500/5 transition-all">
                <div className="space-y-4 flex-1">
                  <div className="flex items-center gap-4">
                    <span className="px-3 py-1 bg-red-500 text-white text-[10px] font-black rounded-lg tracking-widest">CRITICAL</span>
                    <h4 className="font-black text-2xl heading-font">{p?.title}</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="p-4 bg-black/30 rounded-2xl border border-white/5">
                        <p className="text-[10px] text-slate-500 font-black uppercase mb-1">Involved Parties</p>
                        <p className="text-sm font-bold text-slate-300">Buyer: <span className="text-white">{d.buyerId}</span></p>
                        <p className="text-sm font-bold text-slate-300">Seller: <span className="text-white">{d.sellerId}</span></p>
                     </div>
                     <div className="p-4 bg-black/30 rounded-2xl border border-white/5">
                        <p className="text-[10px] text-slate-500 font-black uppercase mb-1">Report Log</p>
                        <p className="text-sm font-medium text-red-400 italic">"Merchant sent used item instead of new. Need refund."</p>
                     </div>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
                  <button className="px-8 py-4 success-gradient text-white font-black rounded-2xl text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all">Resolve Seller</button>
                  <button className="px-8 py-4 bg-red-500 text-white font-black rounded-2xl text-xs uppercase tracking-widest shadow-lg shadow-red-500/20 hover:scale-105 active:scale-95 transition-all">Refund Buyer</button>
                  <Link to={`/order/${d.id}`} className="px-8 py-4 glass-button text-white font-black rounded-2xl text-xs uppercase tracking-widest flex items-center justify-center gap-2">
                    Review <ExternalLink size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
          {disputes.length === 0 && (
             <div className="p-16 text-center glass-card rounded-[2.5rem] border-2 border-dashed border-emerald-500/20 bg-emerald-500/5">
               <CheckCircle2 size={48} className="mx-auto text-emerald-500/50 mb-6" />
               <h3 className="text-2xl font-black mb-2 uppercase tracking-widest text-emerald-500/80">Clear Records</h3>
               <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.2em]">All trades are operating within safe parameters</p>
             </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="glass-card p-10 rounded-[2.5rem] space-y-10 shadow-2xl">
          <h3 className="text-2xl font-black heading-font uppercase tracking-widest border-b border-white/5 pb-6">Network Volume</h3>
          <div className="space-y-6">
             <div className="flex justify-between items-center p-6 bg-white/5 rounded-3xl border border-white/5 group hover:border-emerald-500/30 transition-all">
               <span className="text-slate-400 font-black uppercase text-xs tracking-widest">Rolling 30d</span>
               <span className="font-black text-emerald-400 text-3xl tracking-tight">$142,500</span>
             </div>
             <div className="flex justify-between items-center p-6 bg-white/5 rounded-3xl border border-white/5 group hover:border-amber-500/30 transition-all">
               <span className="text-slate-400 font-black uppercase text-xs tracking-widest">In Escrow</span>
               <span className="font-black text-amber-400 text-3xl tracking-tight">16.82 ETH</span>
             </div>
             <div className="flex justify-between items-center p-6 bg-white/5 rounded-3xl border border-white/5 group hover:border-purple-500/30 transition-all">
               <span className="text-slate-400 font-black uppercase text-xs tracking-widest">Revenue Hub</span>
               <span className="font-black text-purple-400 text-3xl tracking-tight">$3,562</span>
             </div>
          </div>
        </div>
        <div className="glass-card p-10 rounded-[2.5rem] space-y-10 shadow-2xl">
          <h3 className="text-2xl font-black heading-font uppercase tracking-widest border-b border-white/5 pb-6">Verified Users</h3>
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-4 scrollbar-hide">
             {MOCK_USERS.map(u => (
               <div key={u.id} className="flex items-center justify-between p-5 bg-white/5 rounded-2xl hover:bg-white/10 transition-all border border-white/5">
                 <div className="flex items-center gap-4">
                   <div className="w-12 h-12 rounded-xl bg-slate-700 flex items-center justify-center text-lg font-black">{u.name[0]}</div>
                   <div>
                     <span className="text-lg font-black block">{u.name}</span>
                     <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{u.id}</span>
                   </div>
                 </div>
                 <span className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest ${u.role === UserRole.ADMIN ? 'bg-red-500 text-white' : 'glass-button text-slate-300'}`}>
                    {u.role}
                 </span>
               </div>
             ))}
          </div>
          <button className="w-full py-4 glass-button rounded-2xl text-[10px] font-black uppercase tracking-[0.2em]">View All 1,248 Users</button>
        </div>
      </section>
    </div>
  );
};

export default App;
