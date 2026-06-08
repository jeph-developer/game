import React, { useState, useEffect } from 'react';
import { getPromotionVehiclesAPI, createPromotionVehicleAPI, deletePromotionVehicleAPI, getPromotionsAPI, getVehiclesAPI } from '../services/api';
import { toast } from 'react-toastify';

const PromotionVehicles = () => {
  const [links, setLinks] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ promotionId: '', vehicleId: '' });
  const [filterPromo, setFilterPromo] = useState('');

  const fetchLinks = async () => {
    try {
      const res = await getPromotionVehiclesAPI(filterPromo || undefined);
      setLinks(res.data);
    } catch {
      toast.error('Failed to fetch links');
    }
  };

  useEffect(() => { fetchLinks(); }, [filterPromo]);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [p, v] = await Promise.all([getPromotionsAPI(), getVehiclesAPI()]);
        setPromotions(p.data);
        setVehicles(v.data);
      } catch {}
    };
    fetchOptions();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createPromotionVehicleAPI({ promotionId: parseInt(form.promotionId), vehicleId: parseInt(form.vehicleId) });
      toast.success('Vehicle linked to promotion');
      setShowModal(false);
      setForm({ promotionId: '', vehicleId: '' });
      fetchLinks();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this link?')) return;
    try {
      await deletePromotionVehicleAPI(id);
      toast.success('Link removed');
      fetchLinks();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Link Promotions to Vehicles</h1>
        <div className="flex gap-3 w-full sm:w-auto">
          <select
            value={filterPromo}
            onChange={(e) => setFilterPromo(e.target.value)}
            className="flex-1 sm:w-56 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="">All Promotions</option>
            {promotions.map((p) => (
              <option key={p.PromotionID} value={p.PromotionID}>{p.Title}</option>
            ))}
          </select>
          <button onClick={() => setShowModal(true)} className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 whitespace-nowrap">+ Link Vehicle</button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-600 text-sm">
            <tr>
              <th className="p-4">Promotion</th>
              <th className="p-4">Vehicle</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {links.length === 0 ? (
              <tr><td colSpan="3" className="p-8 text-center text-gray-400">No links found</td></tr>
            ) : links.map((l) => (
              <tr key={l.PromotionVehicleID} className="hover:bg-gray-50">
                <td className="p-4 font-medium">{l.PromotionTitle}</td>
                <td className="p-4 text-gray-600">{l.Make} {l.Model} ({l.Year})</td>
                <td className="p-4">
                  <button onClick={() => handleDelete(l.PromotionVehicleID)} className="text-red-600 hover:text-red-800">Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-gray-800 mb-4">Link Vehicle to Promotion</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Promotion</label>
                <select value={form.promotionId} onChange={(e) => setForm({ ...form, promotionId: e.target.value })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required>
                  <option value="">Select promotion...</option>
                  {promotions.map((p) => (
                    <option key={p.PromotionID} value={p.PromotionID}>{p.Title} ({p.DiscountPercent}% off)</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle</label>
                <select value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required>
                  <option value="">Select vehicle...</option>
                  {vehicles.map((v) => (
                    <option key={v.VehicleID} value={v.VehicleID}>{v.Make} {v.Model} ({v.Year}) - RWF {parseFloat(v.Price).toLocaleString()}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:text-gray-800">Cancel</button>
                <button type="submit" className="px-6 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800">Link</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PromotionVehicles;
