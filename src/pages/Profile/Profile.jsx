const Profile = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white p-10 font-sans relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[40%] h-[40%] rounded-full bg-emerald-900/20 blur-[120px] pointer-events-none" />
      <div className="relative z-10">
        <h1 className="text-3xl font-bold text-emerald-400 mb-2">User Profile</h1>
        <p className="text-slate-400">View and update your identity and settings in Firebase here.</p>
      </div>
    </div>
  );
};

export default Profile;
