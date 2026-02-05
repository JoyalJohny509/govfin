import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { 
    LayoutDashboard, FileText, HelpCircle, LogOut, User, 
    CheckCircle, XCircle, Clock, ChevronRight, Send, Plus 
} from 'lucide-react';

const CitizenDashboard = () => {
    const { logout, user } = useAuth();
    const [activeTab, setActiveTab] = useState('schemes');
    
    // Data States
    const [schemes, setSchemes] = useState([]);
    const [myApplications, setMyApplications] = useState([]);
    const [grievances, setGrievances] = useState([]);
    
    // View States
    const [selectedScheme, setSelectedScheme] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        full_name: '', father_name: '', dob: '', gender: 'Male', category: 'General',
        address: '', state: '', pincode: '',
        aadhar_no: '', pan_no: '', occupation: '', annual_income: '',
        bank_name: '', account_no: '', ifsc_code: ''
    });

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const schemesRes = await api.get('/citizen/schemes');
            setSchemes(schemesRes.data);
            const appsRes = await api.get('/citizen/my-applications');
            setMyApplications(appsRes.data);
            try {
                const grievRes = await api.get('/citizen/my-grievances');
                setGrievances(grievRes.data);
            } catch (e) { console.log('No grievances'); }
        } catch (error) { console.error(error); }
    };

    const handleApply = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.post('/citizen/apply', { scheme_id: selectedScheme.scheme_id, documents: [], form_details: formData });
            alert('Application Submitted Successfully!');
            setSelectedScheme(null);
            setActiveTab('applications');
            fetchData();
        } catch (error) { alert('Application failed. Please try again.'); }
        setSubmitting(false);
    };

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    // Status Badge Component
    const StatusBadge = ({ status }) => {
        const styles = {
            approved: 'bg-emerald-100 text-emerald-700 border-emerald-200',
            rejected: 'bg-rose-100 text-rose-700 border-rose-200',
            pending: 'bg-amber-100 text-amber-700 border-amber-200'
        };
        const icons = {
            approved: <CheckCircle size={14} className="mr-1"/>,
            rejected: <XCircle size={14} className="mr-1"/>,
            pending: <Clock size={14} className="mr-1"/>
        };
        return (
            <span className={`flex items-center w-fit px-3 py-1 rounded-full text-xs font-semibold border ${styles[status] || styles.pending}`}>
                {icons[status] || icons.pending} {status.toUpperCase()}
            </span>
        );
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            {/* Navbar */}
            <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
                <div className="container mx-auto px-6 h-16 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">G</div>
                        <span className="text-xl font-bold text-slate-800 tracking-tight">GovConnect</span>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="hidden md:flex items-center gap-2 text-sm text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full">
                            <User size={16} />
                            <span>{user?.email}</span>
                        </div>
                        <button onClick={logout} className="text-sm font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1">
                            <LogOut size={18} /> Logout
                        </button>
                    </div>
                </div>
            </nav>

            <main className="flex-1 container mx-auto p-6 max-w-6xl">
                
                {selectedScheme ? (
                    // --- FULL PAGE APPLICATION FORM ---
                    <div className="bg-white rounded-2xl shadow-xl overflow-hidden animate-fade-in border border-slate-200">
                        <div className="bg-slate-900 text-white p-6 flex justify-between items-center">
                            <div>
                                <h2 className="text-2xl font-bold">Application Form</h2>
                                <p className="text-slate-400 text-sm mt-1">Applying for: <span className="text-indigo-400">{selectedScheme.name}</span></p>
                            </div>
                            <button onClick={() => setSelectedScheme(null)} className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition">
                                <XCircle size={24} />
                            </button>
                        </div>
                        
                        <form onSubmit={handleApply} className="p-8">
                            <div className="space-y-10">
                                {/* Personal Details */}
                                <section>
                                    <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-6 flex items-center gap-2">
                                        <User size={20} className="text-indigo-600" /> Personal Details
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <InputGroup label="Full Name" name="full_name" value={formData.full_name} onChange={handleChange} />
                                        <InputGroup label="Father's Name" name="father_name" value={formData.father_name} onChange={handleChange} />
                                        <InputGroup label="Date of Birth" name="dob" type="date" value={formData.dob} onChange={handleChange} />
                                        <SelectGroup label="Gender" name="gender" options={['Male','Female','Other']} value={formData.gender} onChange={handleChange} />
                                        <SelectGroup label="Category" name="category" options={['General','OBC','SC','ST']} value={formData.category} onChange={handleChange} />
                                        <InputGroup label="State" name="state" value={formData.state} onChange={handleChange} />
                                        <InputGroup label="Pincode" name="pincode" value={formData.pincode} onChange={handleChange} />
                                        <div className="md:col-span-2">
                                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Address</label>
                                            <input name="address" className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.address} onChange={handleChange} required />
                                        </div>
                                    </div>
                                </section>

                                {/* Identity & Bank */}
                                <section>
                                    <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-6 flex items-center gap-2">
                                        <FileText size={20} className="text-indigo-600" /> Identity & Financials
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <InputGroup label="Aadhar Number" name="aadhar_no" value={formData.aadhar_no} onChange={handleChange} />
                                        <InputGroup label="Annual Income (₹)" name="annual_income" type="number" value={formData.annual_income} onChange={handleChange} />
                                        <InputGroup label="Bank Name" name="bank_name" value={formData.bank_name} onChange={handleChange} />
                                        <InputGroup label="Account Number" name="account_no" value={formData.account_no} onChange={handleChange} />
                                        <InputGroup label="IFSC Code" name="ifsc_code" value={formData.ifsc_code} onChange={handleChange} />
                                        <InputGroup label="Occupation" name="occupation" value={formData.occupation} onChange={handleChange} />
                                    </div>
                                </section>
                            </div>

                            <div className="mt-10 flex justify-end gap-4 border-t pt-6">
                                <button type="button" onClick={() => setSelectedScheme(null)} className="px-6 py-2.5 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition">Cancel</button>
                                <button type="submit" disabled={submitting} className="px-8 py-2.5 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition">
                                    {submitting ? 'Submitting...' : 'Submit Application'}
                                </button>
                            </div>
                        </form>
                    </div>
                ) : (
                    <>
                        {/* --- TABS --- */}
                        <div className="flex space-x-1 bg-white p-1 rounded-xl shadow-sm border border-slate-200 mb-8 w-fit mx-auto md:mx-0">
                            {[
                                { id: 'schemes', label: 'Schemes', icon: LayoutDashboard },
                                { id: 'applications', label: 'My Applications', icon: FileText },
                                { id: 'grievances', label: 'Help Desk', icon: HelpCircle }
                            ].map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                                        activeTab === tab.id 
                                        ? 'bg-indigo-600 text-white shadow-md' 
                                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                                    }`}
                                >
                                    <tab.icon size={18} /> {tab.label}
                                </button>
                            ))}
                        </div>

                        {/* --- CONTENT AREA --- */}
                        <div className="animate-fade-in">
                            {activeTab === 'schemes' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {schemes.map((scheme) => (
                                        <div key={scheme.scheme_id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-full group">
                                            <div>
                                                <div className="h-12 w-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-indigo-600 transition-colors duration-300">
                                                    <FileText size={24} className="text-indigo-600 group-hover:text-white transition-colors" />
                                                </div>
                                                <h3 className="text-xl font-bold text-slate-800 mb-2">{scheme.name}</h3>
                                                <p className="text-slate-500 text-sm mb-4 line-clamp-3 leading-relaxed">{scheme.description}</p>
                                                
                                                <div className="space-y-2 mb-6">
                                                    <div className="flex justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                                                        <span>Benefit</span>
                                                        <span>Deadline</span>
                                                    </div>
                                                    <div className="flex justify-between text-sm font-medium text-slate-700">
                                                        <span>₹{scheme.budget}</span>
                                                        <span>{new Date(scheme.deadline).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => setSelectedScheme(scheme)} 
                                                className="w-full py-3 rounded-xl bg-slate-900 text-white font-semibold hover:bg-indigo-600 transition-colors flex items-center justify-center gap-2"
                                            >
                                                Apply Now <ChevronRight size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {activeTab === 'applications' && (
                                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                                    <table className="w-full">
                                        <thead className="bg-slate-50 border-b border-slate-200">
                                            <tr>
                                                <th className="py-4 px-6 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Scheme Name</th>
                                                <th className="py-4 px-6 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                                <th className="py-4 px-6 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Remarks</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {myApplications.map(app => (
                                                <tr key={app.app_id} className="hover:bg-slate-50 transition-colors">
                                                    <td className="py-4 px-6 font-medium text-slate-900">{app.scheme_name}</td>
                                                    <td className="py-4 px-6"><StatusBadge status={app.status} /></td>
                                                    <td className="py-4 px-6 text-sm text-slate-500">{app.hod_remarks || '—'}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {myApplications.length === 0 && <div className="p-10 text-center text-slate-400">No applications found.</div>}
                                </div>
                            )}

                            {activeTab === 'grievances' && (
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                    <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit">
                                        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><HelpCircle size={20}/> Report Issue</h3>
                                        <form onSubmit={async (e) => { e.preventDefault(); try { await api.post('/citizen/grievance', { description: e.target.desc.value }); alert('Sent!'); e.target.reset(); fetchData(); } catch (err) { alert('Error'); } }}>
                                            <textarea name="desc" className="w-full border border-slate-300 p-4 rounded-xl mb-4 h-32 focus:ring-2 focus:ring-indigo-500 outline-none resize-none text-sm" placeholder="Describe your issue..." required></textarea>
                                            <button className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 flex items-center justify-center gap-2">
                                                <Send size={16} /> Submit Ticket
                                            </button>
                                        </form>
                                    </div>
                                    <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                        <h3 className="text-lg font-bold text-slate-800 mb-4">Ticket History</h3>
                                        <div className="space-y-3">
                                            {grievances.map(g => (
                                                <div key={g.grievance_id} className="flex justify-between items-center p-4 bg-slate-50 rounded-xl border border-slate-100">
                                                    <p className="text-sm text-slate-700 font-medium">{g.description}</p>
                                                    <StatusBadge status={g.status} />
                                                </div>
                                            ))}
                                            {grievances.length === 0 && <p className="text-slate-400 text-sm">No tickets raised yet.</p>}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </main>
        </div>
    );
};

// Reusable Input Component for cleaner code
const InputGroup = ({ label, name, type = "text", value, onChange }) => (
    <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{label}</label>
        <input 
            type={type} 
            name={name} 
            value={value} 
            onChange={onChange} 
            required 
            className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
        />
    </div>
);

const SelectGroup = ({ label, name, options, value, onChange }) => (
    <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{label}</label>
        <select 
            name={name} 
            value={value} 
            onChange={onChange} 
            className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
        >
            {options.map(opt => <option key={opt}>{opt}</option>)}
        </select>
    </div>
);

export default CitizenDashboard;