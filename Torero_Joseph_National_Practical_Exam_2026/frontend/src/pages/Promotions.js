import React, { useState, useEffect } from 'react';
import { getPromotionsAPI, createPromotionAPI, updatePromotionAPI, deletePromotionAPI } from '../services/api';
import { toast } from 'react-toastify';

const emptyForm = { title: '', description: '', discountPercent: '', startDate: '', endDate: '', status: 'active' };

const Promotions = () => {
  const [promotions, setPromotions] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchPromotions = async () => {
    try {
      const res = await getPromotionsAPI(search);
      setPromotions(res.data);
    } catch {
      toast.error('Failed to fetch promotions');
    }
  };

  useEffect(() => { fetchPromotions(); }, [search]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      title: p.Title,
      description: p.Description || '',
      discountPercent: p.DiscountPercent,
      startDate: p.StartDate ? p.StartDate.split('T')[0] : '',
      endDate: p.EndDate ? p.EndDate.split('T')[0] : '',
      status: p.Status,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...form, discountPercent: parseFloat(form.discountPercent) };
      if (editing) {
        await updatePromotionAPI(editing.PromotionID, data);
        toast.success('Promotion updated');
      } else {
        await createPromotionAPI(data);
        toast.success('Promotion created');
      }
      setShowModal(false);
      fetchPromotions();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this promotion?')) return;
    try {
      await deletePromotionAPI(id);
      toast.success('Promotion deleted');
      fetchPromotions();
    } catch {
      toast.error('Delete failed');
    }
  };

  const statusColor = (s) => {
    if (s === 'active') return 'bg-green-100 text-green-800';
    if (s === 'inactive') return 'bg-gray-100 text-gray-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Promotions</h1>
        <div className="flex gap-3 w-full sm:w-auto">
          <input type="text" placeholder="Search promotions..." value={search} onChange={(e) => setSearch(e.target.value)} className="flex-1 sm:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          <button onClick={openCreate} className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 whitespace-nowrap">+ Add Promotion</button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-600 text-sm">
            <tr>
              <th className="p-4">Title</th>
              <th className="p-4">Discount</th>
              <th className="p-4">Period</th>
              <th className="p-4">Status</th>
              <th className="p-4">Created By</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {promotions.length === 0 ? (
              <tr><td colSpan="6" className="p-8 text-center text-gray-400">No promotions found</td></tr>
            ) : promotions.map((p) => (
              <tr key={p.PromotionID} className="hover:bg-gray-50">
                <td className="p-4 font-medium">{p.Title}</td>
                <td className="p-4 text-gray-600">{parseFloat(p.DiscountPercent).toFixed(1)}%</td>
                <td className="p-4 text-gray-600">{p.StartDate?.split('T')[0]} to {p.EndDate?.split('T')[0]}</td>
                <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(p.Status)}`}>{p.Status}</span></td>
                <td className="p-4 text-gray-600">{p.CreatedBy}</td>
                <td className="p-4">
                  <button onClick={() => openEdit(p)} className="text-blue-600 hover:text-blue-800 mr-3">Edit</button>
                  <button onClick={() => handleDelete(p.PromotionID)} className="text-red-600 hover:text-red-800">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-gray-800 mb-4">{editing ? 'Edit Promotion' : 'Add Promotion'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input type="text" name="title" value={form.title} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea name="description" value={form.description} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" rows="2" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Discount (%)</label>
                  <input type="number" step="0.01" name="discountPercent" value={form.discountPercent} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select name="status" value={form.status} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="expired">Expired</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input type="date" name="startDate" value={form.startDate} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input type="date" name="endDate" value={form.endDate} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:text-gray-800">Cancel</button>
                <button type="submit" className="px-6 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800">{editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Promotions;
