import React, { useState, useEffect } from 'react';
import { getVehiclesAPI, createVehicleAPI, updateVehicleAPI, deleteVehicleAPI } from '../services/api';
import { toast } from 'react-toastify';

const emptyForm = { make: '', model: '', year: '', price: '', type: '', status: 'available', imageURL: '' };

const Vehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchVehicles = async () => {
    try {
      const res = await getVehiclesAPI(search);
      setVehicles(res.data);
    } catch {
      toast.error('Failed to fetch vehicles');
    }
  };

  useEffect(() => { fetchVehicles(); }, [search]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (v) => {
    setEditing(v);
    setForm({
      make: v.Make,
      model: v.Model,
      year: v.Year,
      price: v.Price,
      type: v.Type || '',
      status: v.Status,
      imageURL: v.ImageURL || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...form, year: parseInt(form.year), price: parseFloat(form.price) };
      if (editing) {
        await updateVehicleAPI(editing.VehicleID, data);
        toast.success('Vehicle updated');
      } else {
        await createVehicleAPI(data);
        toast.success('Vehicle created');
      }
      setShowModal(false);
      fetchVehicles();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vehicle?')) return;
    try {
      await deleteVehicleAPI(id);
      toast.success('Vehicle deleted');
      fetchVehicles();
    } catch {
      toast.error('Delete failed');
    }
  };

  const statusColor = (s) => {
    if (s === 'available') return 'bg-green-100 text-green-800';
    if (s === 'sold') return 'bg-red-100 text-red-800';
    return 'bg-yellow-100 text-yellow-800';
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Vehicles</h1>
        <div className="flex gap-3 w-full sm:w-auto">
          <input type="text" placeholder="Search vehicles..." value={search} onChange={(e) => setSearch(e.target.value)} className="flex-1 sm:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          <button onClick={openCreate} className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 whitespace-nowrap">+ Add Vehicle</button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-600 text-sm">
            <tr>
              <th className="p-4">Vehicle</th>
              <th className="p-4">Year</th>
              <th className="p-4">Type</th>
              <th className="p-4">Price</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {vehicles.length === 0 ? (
              <tr><td colSpan="6" className="p-8 text-center text-gray-400">No vehicles found</td></tr>
            ) : vehicles.map((v) => (
              <tr key={v.VehicleID} className="hover:bg-gray-50">
                <td className="p-4 font-medium">{v.Make} {v.Model}</td>
                <td className="p-4 text-gray-600">{v.Year}</td>
                <td className="p-4 text-gray-600">{v.Type || '-'}</td>
                <td className="p-4 text-gray-600">RWF {parseFloat(v.Price).toLocaleString()}</td>
                <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(v.Status)}`}>{v.Status}</span></td>
                <td className="p-4">
                  <button onClick={() => openEdit(v)} className="text-blue-600 hover:text-blue-800 mr-3">Edit</button>
                  <button onClick={() => handleDelete(v.VehicleID)} className="text-red-600 hover:text-red-800">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-gray-800 mb-4">{editing ? 'Edit Vehicle' : 'Add Vehicle'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Make</label>
                  <input type="text" name="make" value={form.make} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
                  <input type="text" name="model" value={form.model} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                  <input type="number" name="year" value={form.year} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price (RWF)</label>
                  <input type="number" step="0.01" name="price" value={form.price} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <input type="text" name="type" value={form.type} onChange={handleChange} placeholder="e.g. SUV, Sedan" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select name="status" value={form.status} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                    <option value="available">Available</option>
                    <option value="sold">Sold</option>
                    <option value="rented">Rented</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image URL (optional)</label>
                <input type="text" name="imageURL" value={form.imageURL} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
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

export default Vehicles;
