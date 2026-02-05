import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { 
    LayoutDashboard, Users, FilePlus, LogOut, BarChart3, 
    PlusCircle, Trash2, Shield, Wallet, Search 
} from 'lucide-react';

const AdminDashboard = () => {
    const { logout } = useAuth();
    const [view, setView] = useState('dashboard');
    
    // Data States
    const [stats, setStats] = useState({ total_schemes: 0, user_distribution: [] });
    const [schemes, setSchemes] = useState([]);
    const [hods, setHods] = useState([]);

    // Forms
    const [newScheme, setNewScheme] = useState({ name: '', description: '', eligibility: '', budget: '', deadline: '' });
    const [newHod, setNewHod] = useState({ full_name: '', email: '', password: '' });

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const statsRes = await api.get('/admin/stats');
            setStats(statsRes.data);
            const schemesRes = await api.get('/citizen/schemes');
            setSchemes(schemesRes.data);
            const hodRes = await api.get('/admin/hods');
            setHods(hodRes.data);
        } catch (error) { console.error("Error", error); }
    };

    const handleCreateScheme = async (e) => {
        e.preventDefault();
        try { await api.post('/admin/create-scheme', newScheme); alert('Scheme Launched!'); setView('dashboard'); fetchData(); } 
        catch (error) { alert('Error creating scheme'); }
    };

    const handleCreateHod = async (e) => {
        e.preventDefault();
        try { await api.post('/admin/create-hod', newHod); alert('HOD Added!'); setNewHod({ full_name: '', email: '', password: '' }); fetchData(); } 
        catch (error) { alert('Error creating HOD'); }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex font-sans">
            {/* Sidebar */}
            <aside className="w-72 bg-slate-900 text-slate-300 flex flex-col fixed h-full z-20 shadow-2xl">
                <div className="p-8 border-b border-slate-800">
                    <h1 className="text-2xl font-bold text-white flex items-center gap-3 tracking-tight">
                        <Shield className="text-indigo-500 fill-indigo-500/20" size={28}/> AdminPanel
                    </h1>
                </div>
                <nav className="flex-1 p-4 space-y-2 mt-4">
                    <NavItem icon={LayoutDashboard} label="Overview" active={view === 'dashboard'} onClick={() => setView('dashboard')} />
                    <NavItem icon={FilePlus} label="Create Scheme" active={view === 'create-scheme'} onClick={() => setView('create-scheme')} />
                    <NavItem icon={Users} label="Manage HODs" active={view === 'manage-hods'} onClick={() => setView('manage-hods')} />
                </nav>
                <div className="p-6 border-t border-slate-800">
                    <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all">
                        <LogOut size={20} /> Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-72 p-10 max-w-[1600px]">
                {view === 'dashboard' && (
                    <div className="space-y-10 animate-fade-in">
                        <div className="flex justify-between items-end">
                            <div>
                                <h2 className="text-3xl font-bold text-slate-900">System Overview</h2>
                                <p className="text-slate-500 mt-1">Welcome back, Administrator.</p>
                            </div>
                            <div className="text-sm font-medium text-slate-400 bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm">
                                System Status: <span className="text-emerald-500">● Online</span>
                            </div>
                        </div>
                        
                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <StatCard title="Active Schemes" value={stats.total_schemes} icon={Wallet} color="bg-blue-600" />
                            {stats.user_distribution.map((stat, i) => (
                                <StatCard key={i} title={`Total ${stat.role}s`} value={stat.count} icon={Users} color="bg-indigo-600" />
                            ))}
                        </div>
                        
                        {/* Active Schemes Table */}
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                                <h3 className="font-bold text-slate-800 text-lg">Live Schemes</h3>
                                <button className="text-indigo-600 text-sm font-bold hover:underline">View All</button>
                            </div>
                            <table className="w-full">
                                <thead className="bg-slate-50 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    <tr><th className="p-5">Scheme Name</th><th className="p-5">Allocated Budget</th><th className="p-5">Deadline</th></tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {schemes.map(s => (
                                        <tr key={s.scheme_id} className="hover:bg-slate-50 transition-colors">
                                            <td className="p-5 font-semibold text-slate-800">{s.name}</td>
                                            <td className="p-5 text-emerald-600 font-bold bg-emerald-50/50 w-fit rounded-lg">₹{Number(s.budget).toLocaleString()}</td>
                                            <td className="p-5 text-slate-500 font-medium">{new Date(s.deadline).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {view === 'create-scheme' && (
                    <div className="max-w-3xl mx-auto bg-white p-10 rounded-2xl shadow-xl border border-slate-200 animate-fade-in my-10">
                        <div className="text-center mb-10">
                            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <PlusCircle size={32} className="text-indigo-600"/>
                            </div>
                            <h2 className="text-2xl font-bold text-slate-900">Launch New Government Scheme</h2>
                            <p className="text-slate-500">Fill in the details below to publish a new benefit scheme.</p>
                        </div>
                        
                        <form onSubmit={handleCreateScheme} className="space-y-6">
                            <Input label="Scheme Name" placeholder="e.g. PM Awas Yojana" value={newScheme.name} onChange={e => setNewScheme({...newScheme, name: e.target.value})} />
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Description</label>
                                <textarea className="w-full border border-slate-300 p-4 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none h-32 text-slate-700 placeholder-slate-400" placeholder="Enter scheme details..." required onChange={e => setNewScheme({...newScheme, description: e.target.value})} />
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <Input label="Budget (₹)" type="number" placeholder="5000000" value={newScheme.budget} onChange={e => setNewScheme({...newScheme, budget: e.target.value})} />
                                <Input label="Deadline" type="date" value={newScheme.deadline} onChange={e => setNewScheme({...newScheme, deadline: e.target.value})} />
                            </div>
                            <Input label="Eligibility Criteria" placeholder="e.g. Income < 2 Lakhs" value={newScheme.eligibility} onChange={e => setNewScheme({...newScheme, eligibility: e.target.value})} />
                            
                            <button className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition shadow-lg shadow-slate-200 mt-4">
                                Publish Scheme
                            </button>
                        </form>
                    </div>
                )}

                {view === 'manage-hods' && (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 animate-fade-in">
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-slate-800">Official Directory</h3>
                                <div className="bg-slate-100 p-2 rounded-lg flex items-center gap-2 text-slate-500">
                                    <Search size={18} />
                                    <span className="text-xs font-bold uppercase tracking-wide">Search</span>
                                </div>
                            </div>
                            <div className="space-y-4">
                                {hods.map((h, i) => (
                                    <div key={i} className="flex items-center gap-5 p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-indigo-200 transition-colors group">
                                        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-indigo-600 font-bold text-lg shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">{h.full_name[0]}</div>
                                        <div>
                                            <p className="font-bold text-slate-900 text-lg">{h.full_name}</p>
                                            <p className="text-sm text-slate-500 font-medium">{h.email}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 h-fit">
                            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2"><Users size={24} className="text-indigo-600"/> Onboard New Official</h3>
                            <form onSubmit={handleCreateHod} className="space-y-5">
                                <Input label="Full Name" placeholder="Official Name" value={newHod.full_name} onChange={e => setNewHod({...newHod, full_name: e.target.value})} />
                                <Input label="Official Email" type="email" placeholder="hod@gov.in" value={newHod.email} onChange={e => setNewHod({...newHod, email: e.target.value})} />
                                <Input label="Temporary Password" type="password" placeholder="••••••••" value={newHod.password} onChange={e => setNewHod({...newHod, password: e.target.value})} />
                                <button className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition">Create HOD Account</button>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

const NavItem = ({ icon: Icon, label, active, onClick }) => (
    <button onClick={onClick} className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm font-bold transition-all ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' : 'hover:bg-slate-800 text-slate-400 hover:text-white'}`}>
        <Icon size={20} /> {label}
    </button>
);

const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-5 hover:-translate-y-1 transition-transform duration-300">
        <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-white shadow-lg ${color}`}>
            <Icon size={28} />
        </div>
        <div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-wide">{title}</p>
            <p className="text-3xl font-extrabold text-slate-900 mt-1">{value}</p>
        </div>
    </div>
);

const Input = ({ label, type = "text", value, onChange, placeholder }) => (
    <div>
        <label className="block text-sm font-bold text-slate-700 mb-2">{label}</label>
        <input type={type} required className="w-full border border-slate-300 p-3.5 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 placeholder-slate-400 font-medium transition-shadow" placeholder={placeholder} value={value} onChange={onChange} />
    </div>
);

export default AdminDashboard;