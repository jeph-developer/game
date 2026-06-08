import React, { useState, useEffect } from 'react';
import { getCustomersAPI, getVehiclesAPI, getPromotionsAPI } from '../services/api';

const Dashboard = ({ user }) => {
  const [stats, setStats] = useState({ customers: 0, vehicles: 0, promotions: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [c, v, p] = await Promise.all([
          getCustomersAPI(),
          getVehiclesAPI(),
          getPromotionsAPI(),
        ]);
        setStats({
          customers: c.data.length,
          vehicles: v.data.length,
          promotions: p.data.length,
        });
      } catch {
        // silently fail
      }
    };
    fetchStats();
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Dashboard</h1>
      <p className="text-gray-600 mb-8">Welcome back, {user?.fullName}!</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
          <div className="text-4xl font-bold text-blue-900">{stats.customers}</div>
          <div className="text-gray-500 mt-1">Total Customers</div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
          <div className="text-4xl font-bold text-green-900">{stats.vehicles}</div>
          <div className="text-gray-500 mt-1">Total Vehicles</div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
          <div className="text-4xl font-bold text-purple-900">{stats.promotions}</div>
          <div className="text-gray-500 mt-1">Active Promotions</div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <a href="/customers" className="block p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors text-center">
            <div className="text-2xl mb-1">👥</div>
            <div className="text-sm font-medium text-blue-900">Manage Customers</div>
          </a>
          <a href="/vehicles" className="block p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors text-center">
            <div className="text-2xl mb-1">🚗</div>
            <div className="text-sm font-medium text-green-900">Manage Vehicles</div>
          </a>
          <a href="/promotions" className="block p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors text-center">
            <div className="text-2xl mb-1">🏷️</div>
            <div className="text-sm font-medium text-purple-900">Manage Promotions</div>
          </a>
          <a href="/reports" className="block p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors text-center">
            <div className="text-2xl mb-1">📄</div>
            <div className="text-sm font-medium text-orange-900">View Reports</div>
          </a>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
