import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import AppNavbar from './components/Navbar';
import AdminLayout from './components/AdminLayout';

import Login from './pages/Login';
import Register from './pages/Register';
import JobList from './pages/JobList';
import JobDetail from './pages/JobDetail';

import Profile from './pages/user/Profile';
import MyApplications from './pages/user/MyApplications';

import AdminDashboard from './pages/admin/Dashboard';
import ManageJobs from './pages/admin/ManageJobs';
import ManageApplicants from './pages/admin/ManageApplicants';

function Layout({ children }) {
  return (
    <>
      <AppNavbar />
      {children}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Layout><JobList /></Layout>} />
          <Route path="/jobs/:id" element={<Layout><JobDetail /></Layout>} />
          <Route path="/login" element={<Layout><Login /></Layout>} />
          <Route path="/register" element={<Layout><Register /></Layout>} />

          {/* User (protected) */}
          <Route
            path="/profile"
            element={<PrivateRoute role="user"><Layout><Profile /></Layout></PrivateRoute>}
          />
          <Route
            path="/my-applications"
            element={<PrivateRoute role="user"><Layout><MyApplications /></Layout></PrivateRoute>}
          />

          {/* Admin (protected) */}
          <Route
            path="/admin"
            element={<PrivateRoute role="admin"><Layout><AdminLayout /></Layout></PrivateRoute>}
          >
            <Route index element={<AdminDashboard />} />
            <Route path="jobs" element={<ManageJobs />} />
            <Route path="applicants" element={<ManageApplicants />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Layout><div className="container py-5 text-center">Page not found.</div></Layout>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
