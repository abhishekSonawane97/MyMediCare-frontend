import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { mockApi } from '../services/mockBackend';
import { ShieldCheck, Loader2, Wifi, WifiOff } from 'lucide-react';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [serverStatus, setServerStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  
  const { login, user } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (user) navigate('/');
  }, [user, navigate]);

  // Check Server Health
  useEffect(() => {
    const check = async () => {
        const isUp = await mockApi.checkHealth();
        setServerStatus(isUp ? 'online' : 'offline');
    };
    check();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError('Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center p-4">
      {/* Server Status Badge */}
      <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-white shadow-sm text-sm border">
        {serverStatus === 'checking' && (
            <>
                <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                <span className="text-gray-500">Checking Server...</span>
            </>
        )}
        {serverStatus === 'online' && (
            <>
                <Wifi className="w-4 h-4 text-green-600" />
                <span className="text-green-700 font-medium">System Online</span>
            </>
        )}
        {serverStatus === 'offline' && (
            <>
                <WifiOff className="w-4 h-4 text-red-600" />
                <span className="text-red-700 font-medium">System Offline</span>
            </>
        )}
      </div>

      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md border-t-4 border-blue-600">
        <div className="flex justify-center mb-6">
          <div className="bg-blue-100 p-3 rounded-full">
            <ShieldCheck className="w-10 h-10 text-blue-600" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-2">MedFinder Admin</h1>
        <p className="text-center text-gray-500 mb-6">Secure Access Only</p>
        
        {error && (
          <div className="bg-red-50 text-red-700 p-3 rounded mb-4 text-sm border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. admin"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="e.g. admin123"
            />
          </div>
          <button
            type="submit"
            disabled={loading || serverStatus === 'offline'}
            className={`w-full text-white py-2 rounded-md transition-colors flex justify-center items-center font-medium ${
                serverStatus === 'offline' ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In'}
          </button>
        </form>
        <div className="mt-4 text-xs text-center text-gray-400">
          Authorized personnel only. All actions are logged.
        </div>
      </div>
    </div>
  );
};

export default Login;