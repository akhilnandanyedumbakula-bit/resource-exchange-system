import React from 'react';
import { BrowserRouter as Router, NavLink, Routes, Route, Navigate } from 'react-router-dom';
import { LayoutDashboard, Package, MapPin, Bell, LogOut, Plus } from 'lucide-react';
import ItemCard from './components/ItemCard';
import './index.css';

// Sample Data
const MOCK_ITEMS = [
  {
    id: 1,
    title: "Electric Commuter Scooter",
    description: "Foldable e-scooter, 15mph top speed. Great for quick trips around the neighborhood.",
    image: "https://i.ibb.co/L5hY8mG/electric-scooter-orange.jpg", // Using a stable link for the provided orange scooter image
    status: "available",
    distance: "0.8 km away",
    location: "Maple Avenue"
  },
  {
    id: 2,
    title: "Bosch Power Drill Kit",
    description: "Complete 18V drill set with 50+ bits. Perfect for home DIY projects.",
    image: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&q=80&w=800",
    status: "available",
    distance: "1.2 km away",
    location: "Green Valley"
  },
  {
    id: 3,
    title: "Mountain Bike (Large)",
    description: "21-speed mountain bike in great condition. Helmet included.",
    image: "https://images.unsplash.com/photo-1532298229144-0ee051189ffc?auto=format&fit=crop&q=80&w=800",
    status: "on loan",
    distance: "2.5 km away",
    location: "Blue Heights"
  },
  {
    id: 4,
    title: "Gardening Guide Book",
    description: "The complete guide to home vegetable gardening with Jean-Martin Fortier. Expert tips for your neighborhood plot.",
    image: "https://i.ibb.co/689V8x0/gardening-guide.jpg", // Using a stable link for the provided image
    status: "available",
    distance: "0.5 km away",
    location: "Southside Park"
  }
];

const Dashboard = () => (
  <div className="p-8">
    <h1 className="text-3xl font-extrabold tracking-tight mb-2">Insights Overview</h1>
    <p className="text-slate-400 mb-8">Summary of your neighborhood exchange activity.</p>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="glass p-6"><h3 className="text-slate-400 text-sm font-bold uppercase mb-2">Total Shared</h3><p className="text-4xl font-black">12 Items</p></div>
      <div className="glass p-6"><h3 className="text-slate-400 text-sm font-bold uppercase mb-2">Nearby Items</h3><p className="text-4xl font-black text-violet-400">48 Items</p></div>
      <div className="glass p-6"><h3 className="text-slate-400 text-sm font-bold uppercase mb-2">Savings</h3><p className="text-4xl font-black text-emerald-400">₹2,450</p></div>
    </div>
  </div>
);

const MyItems = () => (
  <div className="p-8">
    <div className="flex justify-between items-center mb-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight mb-2">My Inventory</h1>
        <p className="text-slate-400">Items you are currently sharing with the community.</p>
      </div>
      <button className="btn-primary">
        <Plus size={20} /> Add New Item
      </button>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {MOCK_ITEMS.slice(0, 2).map(item => (
        <ItemCard key={item.id} item={item} isOwner={true} onAction={(type) => console.log(type, item.title)} />
      ))}
    </div>
  </div>
);

const Nearby = () => (
  <div className="p-8">
    <h1 className="text-3xl font-extrabold tracking-tight mb-2">Nearby Resources</h1>
    <p className="text-slate-400 mb-8">Discover and borrow tools, electronics, and gear from your neighbors.</p>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {MOCK_ITEMS.map(item => (
        <ItemCard key={item.id} item={item} isOwner={false} onAction={(type) => alert(`Borrowing: ${item.title}`)} />
      ))}
    </div>
  </div>
);

const Requests = () => <div className="p-8"><h1 className="text-3xl font-bold">My Requests</h1><p className="text-slate-400 mt-2">Track your borrow requests.</p></div>;

function App() {
  return (
    <Router>
      <div className="flex h-screen overflow-hidden text-white">
        <div className="mesh-bg"></div>
        
        <aside className="w-64 bg-slate-900/80 backdrop-blur-3xl border-r border-white/10 p-6 flex flex-col z-10">
          <div className="text-2xl font-extrabold mb-12 bg-gradient-to-r from-violet-500 to-pink-500 bg-clip-text text-transparent">
            ResExchange
          </div>
          
          <nav className="flex-1 space-y-2">
            <SidebarLink to="/dashboard" icon={<LayoutDashboard size={20} />} label="Insights" />
            <SidebarLink to="/items" icon={<Package size={20} />} label="My Items" />
            <SidebarLink to="/nearby" icon={<MapPin size={20} />} label="Nearby" />
            <SidebarLink to="/requests" icon={<Bell size={20} />} label="My Requests" />
          </nav>

          <button className="nav-link text-red-400 hover:bg-red-500/10 mt-auto border-none w-full text-left">
            <LogOut size={20} /> Logout
          </button>
        </aside>

        <main className="flex-1 overflow-y-auto z-10 relative bg-[#0a0f1e]/40">
          <header className="px-8 py-6 flex justify-between items-center sticky top-0 bg-[#0a0f1e]/60 backdrop-blur-md border-b border-white/5">
            <h2 className="text-xl font-bold tracking-tight">User Portal</h2>
            <div className="flex items-center gap-3 glass px-4 py-2 border-white/10">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-500 to-pink-500 flex items-center justify-center font-bold text-sm">
                U
              </div>
              <span className="font-semibold text-sm">User</span>
            </div>
          </header>

          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/items" element={<MyItems />} />
            <Route path="/nearby" element={<Nearby />} />
            <Route path="/requests" element={<Requests />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

const SidebarLink = ({ to, icon, label }) => (
  <NavLink 
    to={to}
    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''} border-none`}
  >
    {icon} {label}
  </NavLink>
);

export default App;
