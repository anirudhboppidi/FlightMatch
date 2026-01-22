import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = ({ children }) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center gap-2">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
                <span className="text-xl font-bold text-gray-900">FlightMatch</span>
              </Link>
            </div>

            {user && (
              <div className="flex items-center gap-4">
                <Link
                  to="/flights"
                  className="text-gray-600 hover:text-gray-900 font-medium"
                >
                  My Flights
                </Link>
                <Link
                  to="/discover"
                  className="text-gray-600 hover:text-gray-900 font-medium"
                >
                  Discover
                </Link>
                <Link
                  to="/messages"
                  className="text-gray-600 hover:text-gray-900 font-medium"
                >
                  Messages
                </Link>
                <Link
                  to="/profile"
                  className="text-gray-600 hover:text-gray-900 font-medium"
                >
                  Profile
                </Link>
                <button
                  onClick={handleSignOut}
                  className="btn btn-secondary text-sm"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
};

export default Layout;
