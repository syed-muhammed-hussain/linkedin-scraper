import React, { useState, useEffect } from 'react';
import { Search, User, LogOut, Loader2, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const App = () => {
  const [currentPage, setCurrentPage] = useState('login');
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  
  // Form states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signupData, setSignupData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [searchParams, setSearchParams] = useState({
    keyword: '',
    city: '',
    maxResults: 10,
    resultsPerPage: 10,
    totalPages: 1,
    apiKey: '',
    searchEngineId: ''
  });
  const [adminCredentials, setAdminCredentials] = useState({
    username: '',
    password: ''
  });

  // Admin credentials
  const ADMIN_USERNAME = 'admin';
  const ADMIN_PASSWORD = 'admin123';

  // Mock storage for GitHub Pages (replace with backend in production)
  const mockStorage = {
    data: {},
    async get(key) {
      const value = localStorage.getItem(key);
      return value ? { key, value } : null;
    },
    async set(key, value) {
      localStorage.setItem(key, value);
      return { key, value };
    },
    async delete(key) {
      localStorage.removeItem(key);
      return { key, deleted: true };
    },
    async list(prefix) {
      const keys = Object.keys(localStorage).filter(k => k.startsWith(prefix));
      return { keys };
    }
  };

  // Use mock storage if window.storage is not available
  const storage = typeof window.storage !== 'undefined' ? window.storage : mockStorage;

  // Load data from storage
  useEffect(() => {
    loadUsers();
    loadCurrentUser();
  }, []);

  const loadUsers = async () => {
    try {
      const result = await storage.list('user:');
      if (result && result.keys) {
        const userPromises = result.keys.map(key => storage.get(key));
        const userResults = await Promise.all(userPromises);
        const loadedUsers = userResults
          .filter(r => r && r.value)
          .map(r => JSON.parse(r.value));
        setUsers(loadedUsers);
      }
    } catch (error) {
      console.log('No users found yet');
    }
  };

  const loadCurrentUser = async () => {
    try {
      const result = await storage.get('current_user');
      if (result && result.value) {
        const user = JSON.parse(result.value);
        setCurrentUser(user);
        setCurrentPage('home');
      }
    } catch (error) {
      console.log('No current user');
    }
  };

  const handleSignup = async () => {
    if (signupData.password !== signupData.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    if (signupData.password.length < 6) {
      alert('Password must be at least 6 characters!');
      return;
    }

    const newUser = {
      id: Date.now().toString(),
      name: signupData.name,
      email: signupData.email.toLowerCase(),
      password: signupData.password,
      isApproved: false,
      createdAt: new Date().toISOString()
    };

    try {
      await storage.set(`user:${newUser.id}`, JSON.stringify(newUser));
      alert('Account created! Please wait for admin approval.');
      setSignupData({ name: '', email: '', password: '', confirmPassword: '' });
      setCurrentPage('login');
      loadUsers();
    } catch (error) {
      alert('Error creating account. Please try again.');
    }
  };

  const handleLogin = async () => {
    try {
      const result = await storage.list('user:');
      if (!result || !result.keys) {
        alert('No users found. Please sign up first.');
        return;
      }

      const userPromises = result.keys.map(key => storage.get(key));
      const userResults = await Promise.all(userPromises);
      const allUsers = userResults
        .filter(r => r && r.value)
        .map(r => JSON.parse(r.value));

      const user = allUsers.find(
        u => u.email === loginEmail.toLowerCase() && u.password === loginPassword
      );

      if (!user) {
        alert('Invalid email or password!');
        return;
      }

      if (!user.isApproved) {
        alert('Your account is pending admin approval. Please wait.');
        return;
      }

      await storage.set('current_user', JSON.stringify(user));
      setCurrentUser(user);
      setCurrentPage('home');
      setLoginEmail('');
      setLoginPassword('');
    } catch (error) {
      alert('Error logging in. Please try again.');
    }
  };

  const handleLogout = async () => {
    try {
      await storage.delete('current_user');
      setCurrentUser(null);
      setCurrentPage('login');
      setSearchResults(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const toggleUserApproval = async (userId) => {
    try {
      const result = await storage.get(`user:${userId}`);
      if (result && result.value) {
        const user = JSON.parse(result.value);
        user.isApproved = !user.isApproved;
        await storage.set(`user:${userId}`, JSON.stringify(user));
        loadUsers();
      }
    } catch (error) {
      alert('Error updating user status');
    }
  };

  const handleAdminLogin = () => {
    if (adminCredentials.username === ADMIN_USERNAME && adminCredentials.password === ADMIN_PASSWORD) {
      setCurrentPage('admin-panel');
      setAdminCredentials({ username: '', password: '' });
    } else {
      alert('Invalid admin credentials!');
    }
  };

  const handleSearch = async () => {
    if (!searchParams.keyword || !searchParams.city) {
      alert('Please enter both keyword and city');
      return;
    }

    if (!searchParams.apiKey || !searchParams.searchEngineId) {
      alert('Please enter API Key and Search Engine ID');
      return;
    }

    setIsSearching(true);
    setSearchResults(null);

    try {
      const response = await fetch('https://n8n.boundlesshhr.com/webhook/linkedin-scraper', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          keyword: searchParams.keyword,
          city: searchParams.city,
          maxResults: parseInt(searchParams.maxResults),
          apiKey: searchParams.apiKey,
          searchEngineId: searchParams.searchEngineId,
          resultsPerPage: parseInt(searchParams.resultsPerPage),
          totalPages: parseInt(searchParams.totalPages)
        })
      });

      const data = await response.json();
      setSearchResults(data);
      setCurrentPage('results');
    } catch (error) {
      alert('Error searching. Please check your API credentials and try again.');
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  // Admin Login Component
  const AdminLogin = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800">Admin Access</h1>
          <p className="text-gray-600 mt-2">Enter admin credentials</p>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
            <input
              type="text"
              value={adminCredentials.username}
              onChange={(e) => setAdminCredentials({...adminCredentials, username: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="Admin username"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              type="password"
              value={adminCredentials.password}
              onChange={(e) => setAdminCredentials({...adminCredentials, password: e.target.value})}
              onKeyPress={(e) => e.key === 'Enter' && handleAdminLogin()}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="••••••••"
            />
          </div>
          
          <button
            onClick={handleAdminLogin}
            className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition font-medium"
          >
            Access Admin Panel
          </button>
        </div>
        
        <div className="mt-6 text-center">
          <button
            onClick={() => setCurrentPage('login')}
            className="text-gray-600 hover:text-gray-700"
          >
            ← Back to Login
          </button>
        </div>
      </div>
    </div>
  );

  // Admin Panel Component
  const AdminPanel = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">Admin Panel - User Management</h1>
            <button
              onClick={() => setCurrentPage('login')}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              Back to Login
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map(user => (
                  <tr key={user.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {user.isApproved ? (
                        <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          <CheckCircle className="w-4 h-4 mr-1" /> Approved
                        </span>
                      ) : (
                        <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                          <AlertCircle className="w-4 h-4 mr-1" /> Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button
                        onClick={() => toggleUserApproval(user.id)}
                        className={`px-4 py-2 rounded-lg font-medium transition ${
                          user.isApproved
                            ? 'bg-red-100 text-red-700 hover:bg-red-200'
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                      >
                        {user.isApproved ? 'Revoke Access' : 'Approve'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && (
              <p className="text-center py-8 text-gray-500">No users registered yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // Login Page
  const LoginPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800">LinkedIn Scraper</h1>
          <p className="text-gray-600 mt-2">Sign in to your account</p>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="your@email.com"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="••••••••"
            />
          </div>
          
          <button
            onClick={handleLogin}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition font-medium"
          >
            Sign In
          </button>
        </div>
        
        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Don't have an account?{' '}
            <button
              onClick={() => setCurrentPage('signup')}
              className="text-indigo-600 hover:text-indigo-700 font-medium"
            >
              Sign up
            </button>
          </p>
        </div>

        <div className="mt-4 text-center">
          <button
            onClick={() => setCurrentPage('admin')}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Admin Panel
          </button>
        </div>
      </div>
    </div>
  );

  // Signup Page
  const SignupPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800">Create Account</h1>
          <p className="text-gray-600 mt-2">Join LinkedIn Scraper</p>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
            <input
              type="text"
              value={signupData.name}
              onChange={(e) => setSignupData({...signupData, name: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="John Doe"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={signupData.email}
              onChange={(e) => setSignupData({...signupData, email: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="your@email.com"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              type="password"
              value={signupData.password}
              onChange={(e) => setSignupData({...signupData, password: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="••••••••"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
            <input
              type="password"
              value={signupData.confirmPassword}
              onChange={(e) => setSignupData({...signupData, confirmPassword: e.target.value})}
              onKeyPress={(e) => e.key === 'Enter' && handleSignup()}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="••••••••"
            />
          </div>
          
          <button
            onClick={handleSignup}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition font-medium"
          >
            Create Account
          </button>
        </div>
        
        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Already have an account?{' '}
            <button
              onClick={() => setCurrentPage('login')}
              className="text-indigo-600 hover:text-indigo-700 font-medium"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );

  // Home Page
  const HomePage = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Search className="w-8 h-8 text-indigo-600 mr-2" />
              <span className="text-xl font-bold text-gray-800">LinkedIn Scraper</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {currentUser?.name}</span>
              <button
                onClick={handleLogout}
                className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto p-8">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Search LinkedIn Profiles</h2>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Keyword</label>
                <input
                  type="text"
                  value={searchParams.keyword}
                  onChange={(e) => setSearchParams({...searchParams, keyword: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="e.g., Software Engineer"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                <input
                  type="text"
                  value={searchParams.city}
                  onChange={(e) => setSearchParams({...searchParams, city: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="e.g., New York"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Max Results</label>
                <input
                  type="number"
                  value={searchParams.maxResults}
                  onChange={(e) => setSearchParams({...searchParams, maxResults: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  min="1"
                  max="100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Results Per Page</label>
                <input
                  type="number"
                  value={searchParams.resultsPerPage}
                  onChange={(e) => setSearchParams({...searchParams, resultsPerPage: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  min="1"
                  max="10"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Total Pages</label>
                <input
                  type="number"
                  value={searchParams.totalPages}
                  onChange={(e) => setSearchParams({...searchParams, totalPages: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  min="1"
                  max="10"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Google API Key</label>
              <input
                type="text"
                value={searchParams.apiKey}
                onChange={(e) => setSearchParams({...searchParams, apiKey: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Your Google Custom Search API Key"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search Engine ID</label>
              <input
                type="text"
                value={searchParams.searchEngineId}
                onChange={(e) => setSearchParams({...searchParams, searchEngineId: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Your Google Custom Search Engine ID"
              />
            </div>

            <button
              onClick={handleSearch}
              disabled={isSearching}
              className="w-full bg-indigo-600 text-white py-4 rounded-lg hover:bg-indigo-700 transition font-medium flex items-center justify-center disabled:bg-gray-400"
            >
              {isSearching ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5 mr-2" />
                  Search Profiles
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Results Page
  const ResultsPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Search className="w-8 h-8 text-indigo-600 mr-2" />
              <span className="text-xl font-bold text-gray-800">LinkedIn Scraper</span>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setCurrentPage('home')}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
              >
                New Search
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-8">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Search Results</h2>
          
          {searchResults && searchResults.length > 0 ? (
            <div className="space-y-4">
              <p className="text-gray-600 mb-4">Found {searchResults.length} profiles</p>
              {searchResults.map((profile, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
                  <div className="flex items-start space-x-4">
                    {profile.image && (
                      <img src={profile.image} alt={profile.name} className="w-16 h-16 rounded-full" />
                    )}
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-800">{profile.name}</h3>
                      <p className="text-gray-600 mt-1">{profile.headline}</p>
                      {profile.location && (
                        <p className="text-sm text-gray-500 mt-2">📍 {profile.location}</p>
                      )}
                      {profile.education && (
                        <p className="text-sm text-gray-500 mt-1">🎓 {profile.education}</p>
                      )}
                      {profile.experience && (
                        <p className="text-sm text-gray-500 mt-1">💼 {profile.experience}</p>
                      )}
                      {profile.linkedin_url && (
                        <a
                          href={profile.linkedin_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block mt-3 text-indigo-600 hover:text-indigo-700 font-medium"
                        >
                          View Profile →
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 text-center py-8">No results found</p>
          )}
        </div>
      </div>
    </div>
  );

  // Render appropriate page
  if (currentPage === 'signup') return <SignupPage />;
  if (currentPage === 'login') return <LoginPage />;
  if (currentPage === 'admin') return <AdminLogin />;
  if (currentPage === 'admin-panel') return <AdminPanel />;
  if (currentPage === 'home') return <HomePage />;
  if (currentPage === 'results') return <ResultsPage />;

  return <LoginPage />;
};

export default App;