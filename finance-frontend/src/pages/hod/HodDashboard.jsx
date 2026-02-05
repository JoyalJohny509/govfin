import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { 
    ClipboardCheck, FileText, CheckCircle, XCircle, 
    LogOut, User, Search, AlertCircle, Clock 
} from 'lucide-react';

const HodDashboard = () => {
    const { logout, user } = useAuth();
    const [applications, setApplications] = useState([]);
    const [grievances, setGrievances] = useState([]); 
    const [selectedApp, setSelectedApp] = useState(null);
    const [remarks, setRemarks] = useState('');
    const [formData, setFormData] = useState(null);

    useEffect(() => { fetchData(); }, []);
    const fetchData = async () => { await fetchApps(); await fetchGrievances(); };
    const fetchApps = async () => { try { const res = await api.get('/hod/applications'); setApplications(res.data); } catch (e) {} };
    const fetchGrievances = async () => { try { const res = await api.get('/hod/grievances'); setGrievances(res.data); } catch (e) {} };

    const openReview = (app) => {
        setSelectedApp(app);
        try { setFormData(typeof app.form_details === 'string' ? JSON.parse(app.form_details) : app.form_details || {}); } catch { setFormData({}); }
    };

    const handleReview = async (status) => {
        if (!remarks) return alert("Remarks required");
        try { await api.put(`/hod/review-application/${selectedApp.app_id}`, { status, remarks }); alert("Processed!"); setSelectedApp(null); setRemarks(''); fetchData(); } catch { alert("Error"); }
    };
    const handleResolve = async (id) => { try { await api.put(`/hod/resolve-grievance/${id}`); fetchGrievances(); } catch {} };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
            <nav className="bg-indigo-900 text-white p-4 sticky top-0 z-50 shadow-lg">
                <div className="container mx-auto flex justify-between items-center">
                    <h1 className="text-xl font-bold flex items-center gap-2"><ClipboardCheck/> HOD Portal</h1>
                    <button onClick={logout} className="flex items-center gap-2 text-sm font-bold bg-indigo-800 px-4 py-2 rounded-lg hover:bg-indigo-700"><LogOut size={16}/> Logout</button>
                </div>
            </nav>

            <main className="flex-1 container mx-auto p-8 max-w-7xl">
                {selectedApp && formData ? (
                    <div className="bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col lg:flex-row border border-slate-200 animate-fade-in">
                        <div className="flex-1 p-8 bg-slate-50 border-r border-slate-200">
                            <button onClick={() => setSelectedApp(null)} className="text-sm font-bold text-slate-500 mb-6 hover:text-indigo-600">← Back</button>
                            <h2 className="text-2xl font-bold text-slate-900 mb-1">Application #{selectedApp.app_id}</h2>
                            <p className="text-indigo-600 font-bold mb-8">{selectedApp.scheme_name}</p>
                            
                            <div className="space-y-6">
                                <Section title="1. Personal Info">
                                    <Field label="Name" val={formData.full_name} /><Field label="Father" val={formData.father_name} />
                                    <Field label="Address" val={`${formData.address}, ${formData.state}`} full />
                                </Section>
                                <Section title="2. Financials">
                                    <Field label="Aadhar" val={formData.aadhar_no} /><Field label="Income" val={`₹${formData.annual_income}`} />
                                    <Field label="Bank" val={formData.bank_name} /><Field label="Account" val={formData.account_no} />
                                </Section>
                            </div>
                        </div>
                        <div className="lg:w-96 p-8 bg-white flex flex-col">
                            <h3 className="font-bold text-slate-800 mb-4">Official Action</h3>
                            <textarea className="w-full border-2 border-slate-200 rounded-xl p-4 h-48 resize-none mb-4 focus:border-indigo-500 outline-none" placeholder="Enter remarks..." value={remarks} onChange={e=>setRemarks(e.target.value)}></textarea>
                            <div className="mt-auto space-y-3">
                                <button onClick={()=>handleReview('approved')} className="w-full py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700">Approve</button>
                                <button onClick={()=>handleReview('rejected')} className="w-full py-3 border-2 border-rose-100 text-rose-600 font-bold rounded-xl hover:bg-rose-50">Reject</button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-8 animate-fade-in">
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2"><Clock className="text-indigo-600"/> Pending Applications</h2>
                            {applications.length===0 ? <p className="text-slate-400 text-center py-8">No pending tasks.</p> : (
                                <table className="w-full">
                                    <thead className="bg-slate-50 text-left text-xs uppercase font-bold text-slate-500"><tr><th className="p-4">Name</th><th className="p-4">Scheme</th><th className="p-4">Action</th></tr></thead>
                                    <tbody className="divide-y divide-slate-100">{applications.map(a=><tr key={a.app_id}><td className="p-4 font-bold">{a.full_name}</td><td className="p-4 text-slate-600">{a.scheme_name}</td><td className="p-4"><button onClick={()=>openReview(a)} className="text-indigo-600 font-bold hover:underline">Verify</button></td></tr>)}</tbody>
                                </table>
                            )}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

const Section = ({ title, children }) => <div className="mb-6"><h4 className="text-xs font-bold text-slate-400 uppercase mb-3">{title}</h4><div className="grid grid-cols-2 gap-4">{children}</div></div>;
const Field = ({ label, val, full }) => <div className={full?'col-span-2':''}><p className="text-xs text-slate-400">{label}</p><p className="font-bold text-slate-800">{val||'-'}</p></div>;
export default HodDashboard;