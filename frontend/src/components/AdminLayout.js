import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

export default function AdminLayout() {
  return (
    <div className="d-flex">
      <div className="sidebar p-3" style={{ width: 240 }}>
        <h6 className="text-uppercase text-secondary small mb-3 px-2">Admin Panel</h6>
        <nav className="nav flex-column">
          <NavLink end to="/admin" className="nav-link">
            <i className="bi bi-speedometer2 me-2"></i>Dashboard
          </NavLink>
          <NavLink to="/admin/jobs" className="nav-link">
            <i className="bi bi-briefcase me-2"></i>Manage Jobs
          </NavLink>
          <NavLink to="/admin/applicants" className="nav-link">
            <i className="bi bi-people me-2"></i>Applicants
          </NavLink>
        </nav>
      </div>
      <div className="flex-grow-1 p-4" style={{ backgroundColor: '#f4f6f9' }}>
        <Outlet />
      </div>
    </div>
  );
}
