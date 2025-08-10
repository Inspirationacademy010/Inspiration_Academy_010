import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import { AuthContext } from './context/AuthContext';

import Header from './components/Navbar';
import Footer from './components/Footer';

// Public Pages
import Home from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import QuestionDetails from './pages/student/QuestionDetails';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminPanel from './pages/admin/AdminPanel';
import CreateQuestion from './pages/admin/CreateQuestion';
import ManageQuestions from './pages/admin/ManageQuestions';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import './global.css';

const PrivateRoute = ({ children, role }) => {
  const { user } = useContext(AuthContext);
  if (!user || user.role !== role) return <Navigate to="/login" />;
  return children;
};

function App() {
  return (
    <Router>
      <Header />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student Routes */}
        <Route
          path="/student/dashboard"
          element={
            <PrivateRoute role="student">
              <StudentDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/student/question/:id"
          element={
            <PrivateRoute role="student">
              <QuestionDetails />
            </PrivateRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <PrivateRoute role="admin">
              <AdminDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/panel"
          element={
            <PrivateRoute role="admin">
              <AdminPanel />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/create-question"
          element={
            <PrivateRoute role="admin">
              <CreateQuestion />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/manage-questions"
          element={
            <PrivateRoute role="admin">
              <ManageQuestions />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <PrivateRoute role="admin">
              <AdminAnalytics />
            </PrivateRoute>
          }
        />

        {/* 404 Fallback */}
        <Route
          path="*"
          element={
            <div className="not-found">
              <h1>404 - Page Not Found</h1>
            </div>
          }
        />
      </Routes>
      <Footer />
    </Router>
  );
}

export default App;
