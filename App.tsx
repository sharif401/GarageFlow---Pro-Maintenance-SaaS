
import React, { useState, useEffect, createContext, useContext } from 'react';
import { MemoryRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { 
  LayoutDashboard, Wrench, Users, FileText, Settings as SettingsIcon, LogOut, Menu,
  BarChart3, Box, CreditCard, Building2, Truck, Users2, Headphones, ShieldCheck, ArrowLeft, Wallet, ShieldAlert
} from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Reports from './pages/Reports';
import Jobs from './pages/Jobs';
import Customers from './pages/Customers';
import Invoices from './pages/Invoices';
import Settings from './pages/Settings';
import Inventory from './pages/Inventory';
import Suppliers from './pages/Suppliers';
import Login from './pages/Login';
import SuperAdmin from './pages/SuperAdmin';
import Support from './pages/Support';
import Landing from './pages/Landing';
import Staff from './pages/Staff';
import Expenses from './pages/Expenses';
import Companies from './pages/Companies';
import { User } from './types';
import { db, MASTER_UUID } from './services/dbService';

interface ConfigContextType {
  language: string;
  setLanguage: (l: string) => void;
  currency: string;
  setCurrency: (c: string) => void;
  t: (key: string) => string;
  user: User | null;
  refreshUser: () => Promise<void>;
}

const translations: any = {
  en: { 
    dashboard: "Dashboard", jobs: "Repair Jobs", inventory: "Inventory", reports: "Reports", 
    customers: "Staff Salary", invoices: "Invoices", settings: "Settings", support: "Support", 
    logout: "Logout", expenses: "Expenses", companies: "Companies & Fleets",
    staff: "Staff Management", suppliers: "Supplier Ledger", signIn: "Sign In", getStarted: "Get Started",
    masterConsole: "Master Console"
  },
  bn: { 
    dashboard: "ড্যাশবোর্ড", jobs: "মেরামত কাজ", inventory: "স্টক / পার্টস", reports: "রিপোর্ট", 
    customers: "ইস্ট্যাপ স্যালারি", invoices: "ইনভয়েস", settings: "সেটিংস", support: "সাপোর্ট", 
    logout: "লগআউট", expenses: "খরচ", companies: "কোম্পানি ও ফ্লিট",
    staff: "স্টাফ ম্যানেজমেন্ট", suppliers: "সাপ্লায়ার লেজার", signIn: "লগইন", শুরু: "শুরু করুন",
    masterConsole: "মাস্টার কন্ট্রোল"
  }
};

export const ConfigContext = createContext<ConfigContextType | null>(null);

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('garage_user');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });

  const [language, setLanguage] = useState(user?.language || 'bn');
  const [currency, setCurrency] = useState(user?.currency || 'QAR');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const t = (key: string) => translations[language]?.[key] || translations['en']?.[key] || key;

  const refreshUser = async () => {
    if (!user) return;
    const { data: garage } = await db.from('garages').select().eq('id', user.garageId || user.id).maybeSingle();
    if (garage) {
      const updatedUser = { 
        ...user, 
        language: garage.language || language,
        currency: garage.currency || currency
      };
      setUser(updatedUser);
      setLanguage(updatedUser.language);
      setCurrency(updatedUser.currency);
      localStorage.setItem('garage_user', JSON.stringify(updatedUser));
    }
  };

  const handleLogout = async () => {
    await db.auth.signOut();
    setUser(null);
    localStorage.removeItem('garage_user');
  };

  const isMaster = user?.role === 'super_admin' || user?.email?.toLowerCase() === "sharif4011@gmail.com";
  const isAdmin = user?.role === 'admin';
  const perms = user?.permissions;

  return (
    <ConfigContext.Provider value={{ language, setLanguage, currency, setCurrency, t, user, refreshUser }}>
      <Router>
        <div className="min-h-screen">
          {!user ? (
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login onLogin={(u) => { setUser(u); localStorage.setItem('garage_user', JSON.stringify(u)); }} />} />
              <Route path="*" element={<Navigate to="/login" />} />
            </Routes>
          ) : (
            <div className="flex h-screen bg-slate-50 overflow-hidden">
              <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-white transition-all duration-300 flex flex-col border-r border-slate-200`}>
                <div className="p-6 flex items-center gap-3 border-b">
                  <div className="bg-indigo-600 p-2 rounded-xl text-white"><Wrench size={20} /></div>
                  {isSidebarOpen && <span className="font-black text-xl tracking-tighter uppercase">GarageFlow</span>}
                </div>
                
                <nav className="flex-1 mt-6 px-3 space-y-1 overflow-y-auto custom-scrollbar">
                  <NavItem to="/" icon={<LayoutDashboard size={20} />} label={t('dashboard')} collapsed={!isSidebarOpen} />
                  
                  {/* Master Console Link - Only for Super Admins */}
                  {isMaster && (
                    <div className="pt-2 pb-2 border-b border-slate-50 mb-2">
                       <NavItem to="/master" icon={<ShieldAlert size={20} className="text-amber-500" />} label={t('masterConsole')} collapsed={!isSidebarOpen} highlight />
                    </div>
                  )}

                  {(isMaster || isAdmin || perms?.repairMemos) && <NavItem to="/jobs" icon={<Wrench size={20} />} label={t('jobs')} collapsed={!isSidebarOpen} />}
                  {(isMaster || isAdmin) && <NavItem to="/staff" icon={<Users2 size={20} />} label={t('staff')} collapsed={!isSidebarOpen} />}
                  {(isMaster || isAdmin || perms?.stockInventory) && <NavItem to="/inventory" icon={<Box size={20} />} label={t('inventory')} collapsed={!isSidebarOpen} />}
                  {(isMaster || isAdmin || perms?.suppliers) && <NavItem to="/suppliers" icon={<Truck size={20} />} label={t('suppliers')} collapsed={!isSidebarOpen} />}
                  {(isMaster || isAdmin || perms?.corporateClients) && <NavItem to="/companies" icon={<Building2 size={20} />} label={t('companies')} collapsed={!isSidebarOpen} />}
                  {(isMaster || isAdmin || perms?.customers) && <NavItem to="/customers" icon={<Wallet size={20} />} label={t('customers')} collapsed={!isSidebarOpen} />}
                  {(isMaster || isAdmin || perms?.invoices) && <NavItem to="/invoices" icon={<FileText size={20} />} label={t('invoices')} collapsed={!isSidebarOpen} />}
                  {(isMaster || isAdmin) && <NavItem to="/expenses" icon={<CreditCard size={20} />} label={t('expenses')} collapsed={!isSidebarOpen} />}
                  {(isMaster || isAdmin) && <NavItem to="/settings" icon={<SettingsIcon size={20} />} label={t('settings')} collapsed={!isSidebarOpen} />}
                </nav>
                <div className="p-4 border-t">
                  <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 text-rose-500 hover:bg-rose-50 rounded-2xl transition-colors">
                    <LogOut size={20} />
                    {isSidebarOpen && <span className="font-bold text-sm">{t('logout')}</span>}
                  </button>
                </div>
              </aside>
              <main className="flex-1 flex flex-col overflow-hidden">
                <header className="h-16 bg-white border-b flex items-center justify-between px-8">
                  <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"><Menu size={20} /></button>
                  <div className="flex items-center gap-4 text-xs font-black text-slate-600 uppercase tracking-widest">
                     <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                     {user.garageName}
                  </div>
                </header>
                <div className="flex-1 overflow-y-auto p-8">
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/jobs" element={<Jobs />} />
                    <Route path="/inventory" element={<Inventory />} />
                    <Route path="/suppliers" element={<Suppliers />} />
                    <Route path="/companies" element={<Companies />} />
                    <Route path="/reports" element={<Reports />} />
                    <Route path="/customers" element={<Customers />} />
                    <Route path="/invoices" element={<Invoices />} />
                    <Route path="/expenses" element={<Expenses />} />
                    <Route path="/staff" element={<Staff />} />
                    <Route path="/settings" element={<Settings />} />
                    {isMaster && <Route path="/master" element={<SuperAdmin />} />}
                    <Route path="*" element={<Navigate to="/" />} />
                  </Routes>
                </div>
              </main>
            </div>
          )}
        </div>
      </Router>
    </ConfigContext.Provider>
  );
};

const NavItem = ({ to, icon, label, collapsed, highlight }: any) => (
  <Link to={to} className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${highlight ? 'bg-amber-50 text-amber-700 hover:bg-amber-100' : 'text-slate-500 hover:text-indigo-600 hover:bg-indigo-50'}`}>
    <span className="shrink-0">{icon}</span>
    {!collapsed && <span className="font-black text-sm uppercase tracking-tighter">{label}</span>}
  </Link>
);

export default App;
