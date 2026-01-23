import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ChatProvider } from './context/ChatContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import AddFlight from './pages/AddFlight';
import FlightPassengers from './pages/FlightPassengers';
import Messages from './pages/Messages';
import Chat from './pages/Chat';

const basename = import.meta.env.BASE_URL;

function App() {
  return (
    <AuthProvider>
      <ChatProvider>
        <Router basename={basename}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/flights/add"
              element={
                <ProtectedRoute>
                  <AddFlight />
                </ProtectedRoute>
              }
            />
            <Route
              path="/flights/:flightId/passengers"
              element={
                <ProtectedRoute>
                  <FlightPassengers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/messages"
              element={
                <ProtectedRoute>
                  <Messages />
                </ProtectedRoute>
              }
            />
            <Route
              path="/chat/:otherUserId"
              element={
                <ProtectedRoute>
                  <Chat />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </ChatProvider>
    </AuthProvider>
  );
}

export default App;
