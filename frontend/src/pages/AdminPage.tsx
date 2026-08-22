import React, { useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Navigate, useNavigate } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';

export const AdminPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState<number>(2024);
  const [price, setPrice] = useState<number>(50000);
  const [mileage, setMileage] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(5);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  const handleAddCar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.post('/cars', {
        make,
        model,
        year: Number(year),
        price: Number(price),
        mileage: Number(mileage),
        quantity: Number(quantity),
      });
      setMessage('Vehicle added to inventory successfully!');
      setMake('');
      setModel('');
      setTimeout(() => navigate('/'), 1500);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to add vehicle');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-slate-800 border border-slate-700 p-8 rounded-xl">
        <h1 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <PlusCircle className="w-6 h-6 text-blue-400" />
          <span>Add New Vehicle to Inventory</span>
        </h1>

        {message && (
          <div className="mb-4 bg-emerald-900/50 border border-emerald-500 text-emerald-200 text-sm p-3 rounded">
            {message}
          </div>
        )}
        {error && (
          <div className="mb-4 bg-rose-900/50 border border-rose-500 text-rose-200 text-sm p-3 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleAddCar} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Make</label>
              <input
                type="text"
                required
                placeholder="e.g. BMW"
                value={make}
                onChange={(e) => setMake(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Model</label>
              <input
                type="text"
                required
                placeholder="e.g. M3"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Year</label>
              <input
                type="number"
                required
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Price ($)</label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Mileage (mi)</label>
              <input
                type="number"
                required
                value={mileage}
                onChange={(e) => setMileage(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Initial Stock (Quantity)</label>
              <input
                type="number"
                min="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg text-sm transition cursor-pointer"
          >
            Add to Inventory
          </button>
        </form>
      </div>
    </div>
  );
};