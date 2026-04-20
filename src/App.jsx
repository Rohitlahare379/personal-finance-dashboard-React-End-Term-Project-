import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';
import LoadingSpinner from './components/common/LoadingSpinner';

// Regular imports for extremely critical or tiny routes like Login
import Login from './pages/Login/Login';

// Implement Lazy Loading for heavy authenticated pages
const Dashboard = lazy(() => import('./pages/Dashboard/Dashboard'));
const Profile = lazy(() => import('./pages/Profile/Profile'));
const Analytics = lazy(() => import('./pages/Analytics/Analytics'));

function App() {
  return (
    <Router>
      {/* 
        Suspense wraps the routing and catches any promise thrown by lazy components.
        It displays the fallback UI until the chunk has completely finished downloading.
      */}
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          {/* Public Route */}
          <Route path="/login" element={<Login />} />
          
          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/analytics" element={<Analytics />} />
          </Route>

          {/* Redirect root to dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
