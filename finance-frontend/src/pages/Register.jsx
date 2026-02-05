import { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../config/firebase';
import api from '../api/axios';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, ArrowRight, ShieldCheck, Mail, Lock, User } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({ email: '', password: '', fullName: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // 1. Firebase Auth
            const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
            const user = userCredential.user;

            // 2. PostgreSQL Database
            await api.post('/auth/register', {
                email: user.email,
                full_name: formData.fullName,
                role: 'citizen'
            });

            alert('Registration Successful! Please login.');
            navigate('/login');
        } catch (err) {
            setError(err.message.replace('Firebase: ', ''));
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen flex bg-white">
            {/* Left Side - Visuals */}
            <div className="hidden lg:flex lg:w-1/2 bg-slate-900 relative overflow-hidden items-center justify-center">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 to-slate-900 opacity-90"></div>
                <div className="relative z-10 text-white px-12 text-center">
                    <div className="bg-white/10 w-24 h-24 rounded-2xl flex items-center justify-center mx-auto mb-8 backdrop-blur-sm">
                        <UserPlus size={48} className="text-indigo-400" />
                    </div>
                    <h1 className="text-4xl font-bold mb-4 tracking-tight">Join Digital India</h1>
                    <p className="text-lg text-slate-300 max-w-md mx-auto leading-relaxed">
                        Create your citizen account to access government schemes, subsidies, and direct benefit transfers instantly.
                    </p>
                </div>
                {/* Abstract Shapes */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
                    <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500 rounded-full blur-[100px]"></div>
                    <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500 rounded-full blur-[100px]"></div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="flex-1 flex items-center justify-center p-8 lg:p-12 bg-slate-50">
                <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold text-slate-800">Create Account</h2>
                        <p className="mt-2 text-slate-500">Enter your details to get started.</p>
                    </div>

                    {error && (
                        <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-600 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                            <ShieldCheck size={16} /> {error}
                        </div>
                    )}

                    <form className="space-y-5" onSubmit={handleRegister}>
                        <InputGroup icon={User} type="text" name="fullName" placeholder="Full Name" value={formData.fullName} onChange={handleChange} />
                        <InputGroup icon={Mail} type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} />
                        <InputGroup icon={Lock} type="password" name="password" placeholder="Password (Min 6 chars)" value={formData.password} onChange={handleChange} />

                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full flex justify-center items-center py-3.5 px-4 rounded-xl shadow-lg shadow-indigo-200 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200 transition-all transform hover:-translate-y-0.5"
                        >
                            {loading ? 'Creating Account...' : (
                                <> Create Account <ArrowRight size={18} className="ml-2" /> </>
                            )}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-sm text-slate-600">
                        Already have an account?{' '}
                        <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-500 hover:underline">
                            Sign In
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

const InputGroup = ({ icon: Icon, ...props }) => (
    <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Icon size={20} className="text-slate-400" />
        </div>
        <input 
            {...props}
            required
            className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-800 placeholder-slate-400 font-medium"
        />
    </div>
);

export default Register;