import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AuthForm } from './components/AuthForm';
import { ChatInterface } from './components/ChatInterface';
import { LogOut } from 'lucide-react';

const AppContent = () => {
  const { user, loading, signOut } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading Friendly AI...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthForm />;
  }

  return (
    <div className="relative">
      <button
        onClick={signOut}
        className="absolute top-4 right-4 z-10 bg-white hover:bg-gray-100 text-gray-700 px-4 py-2 rounded-full shadow-lg flex items-center gap-2 transition"
      >
        <LogOut className="w-4 h-4" />
        Sign Out
      </button>
      <ChatInterface />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
