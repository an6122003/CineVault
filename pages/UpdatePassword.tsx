import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { Lock, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '../services/supabaseClient';

const UpdatePassword: React.FC = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if we have a valid session (Supabase processes the hash fragment automatically)
    // If user lands here without a session (e.g. direct nav), redirect to login
    const checkSession = async () => {
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
            navigate('/login');
        }
    };
    checkSession();
  }, [navigate]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
    }

    if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
    }

    setLoading(true);
    try {
        await storageService.updateUserPassword(password);
        setSuccess(true);
        setTimeout(() => {
            // Redirect to Home since user is already authenticated
            navigate('/');
        }, 2000);
    } catch (err: any) {
        console.error(err);
        setError(err.message || "Failed to update password.");
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#121212] flex flex-col items-center justify-center px-6 relative overflow-hidden animate-fade-in">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[100px]" />
      
      <div className="z-10 w-full max-w-sm flex flex-col items-center">
        
        <div className="text-center mb-10">
          <h1 className="text-3xl font-black text-white tracking-tighter uppercase mb-2">Update Password</h1>
          <p className="text-gray-400 text-sm">Create a new secure password for your account.</p>
        </div>

        {success ? (
            <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-6 text-center w-full animate-fade-in">
                <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
                <h3 className="text-white font-bold text-lg mb-2">Password Updated!</h3>
                <p className="text-gray-400 text-sm">Redirecting to home...</p>
            </div>
        ) : (
            <form onSubmit={handleUpdate} className="w-full space-y-4">
            {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-center gap-2 text-red-400 text-xs font-bold">
                <AlertCircle size={16} />
                <span>{error}</span>
                </div>
            )}

            <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">New Password</label>
                <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                    <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full bg-[#1E1E1E] text-white pl-12 pr-6 py-4 rounded-2xl outline-none border border-white/5 focus:border-primary/50 transition-all placeholder:text-gray-600 text-sm font-bold shadow-xl"
                    autoFocus
                    required
                    />
                </div>
            </div>

            <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Confirm Password</label>
                <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                    <input 
                    type="password" 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full bg-[#1E1E1E] text-white pl-12 pr-6 py-4 rounded-2xl outline-none border border-white/5 focus:border-primary/50 transition-all placeholder:text-gray-600 text-sm font-bold shadow-xl"
                    required
                    />
                </div>
            </div>

            <button 
                type="submit"
                disabled={loading || !password || !confirmPassword}
                className="w-full bg-primary text-black font-black py-4 rounded-2xl hover:bg-yellow-400 transition-all disabled:opacity-30 disabled:grayscale mt-4 active:scale-95 duration-200 shadow-[0_10px_30px_rgba(243,211,96,0.2)] uppercase tracking-widest flex items-center justify-center gap-2"
            >
                {loading ? (
                    <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                ) : "Update Password"}
            </button>
            </form>
        )}
      </div>
    </div>
  );
};

export default UpdatePassword;