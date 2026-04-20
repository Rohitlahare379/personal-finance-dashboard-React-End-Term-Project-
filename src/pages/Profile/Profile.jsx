import { useAuth } from '../../hooks/useAuth';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, ArrowLeft, User } from 'lucide-react';

const Profile = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error("Failed to sign out", error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans relative overflow-x-hidden md:overflow-visible p-6 md:p-10">
      <div className="absolute top-0 right-0 w-[40%] h-[40%] rounded-full bg-emerald-900/20 blur-[120px] pointer-events-none" />
      
      <div className="relative z-10 max-w-2xl mx-auto space-y-8 mt-10">
        
        <header className="flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center text-slate-400 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Dashboard
          </Link>
        </header>

        <section className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-xl">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
              <User className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Your Profile</h1>
              <p className="text-slate-400 text-sm">Manage your account identity</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="p-4 bg-slate-950 rounded-lg border border-slate-800">
              <label className="block text-xs uppercase tracking-wider font-bold text-slate-500 mb-1">Email Address</label>
              <p className="text-lg font-medium text-slate-200">{currentUser?.email || "Not logged in"}</p>
            </div>
            <div className="p-4 bg-slate-950 rounded-lg border border-slate-800">
              <label className="block text-xs uppercase tracking-wider font-bold text-slate-500 mb-1">Firebase UID</label>
              <p className="text-sm font-mono text-slate-500 break-all">{currentUser?.uid}</p>
            </div>
            <div className="p-4 bg-slate-950 rounded-lg border border-slate-800">
              <label className="block text-xs uppercase tracking-wider font-bold text-slate-500 mb-1">Account Creation</label>
              <p className="text-sm font-medium text-slate-300">{currentUser?.metadata?.creationTime || "Unknown"}</p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800 flex justify-end">
            <button
              onClick={handleLogout}
              className="flex items-center px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-lg border border-red-500/20 transition-all font-medium"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </button>
          </div>
        </section>

      </div>
    </div>
  );
};

export default Profile;
