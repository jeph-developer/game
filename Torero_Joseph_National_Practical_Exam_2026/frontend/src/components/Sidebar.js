import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { logoutAPI } from '../services/api';
import { toast } from 'react-toastify';

const Sidebar = ({ user, onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutAPI();
      onLogout();
      navigate('/');
      toast.success('Logged out');
    } catch {
      toast.error('Logout failed');
    }
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
      isActive ? 'bg-blue-700 text-white' : 'text-gray-300 hover:bg-blue-700 hover:text-white'
    }`;

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-blue-900 text-white flex flex-col shadow-lg z-30">
      <div className="p-5 border-b border-blue-800">
        <h1 className="text-xl font-bold">SwiftWheels PMS</h1>
        <p className="text-sm text-blue-300 mt-1">Welcome, {user?.fullName}</p>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        <NavLink to="/" end className={linkClass}>
          <span>📊</span> Dashboard
        </NavLink>
        <NavLink to="/customers" className={linkClass}>
          <span>👥</span> Customers
        </NavLink>
        <NavLink to="/vehicles" className={linkClass}>
          <span>🚗</span> Vehicles
        </NavLink>
        <NavLink to="/promotions" className={linkClass}>
          <span>🏷️</span> Promotions
        </NavLink>
        <NavLink to="/promotion-vehicles" className={linkClass}>
          <span>🔗</span> Link Promotions
        </NavLink>
        <NavLink to="/reports" className={linkClass}>
          <span>📄</span> Reports
        </NavLink>
      </nav>

      <div className="p-4 border-t border-blue-800">
        <button
          onClick={handleLogout}
          className="w-full px-4 py-2 text-sm bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
        >
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
