import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Search, Gauge, DollarSign, CheckCircle2 } from 'lucide-react';

interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  status: 'AVAILABLE' | 'RESERVED' | 'SOLD';
}

export const CatalogPage: React.FC = () => {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [message, setMessage] = useState<string | null>(null);

  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchCars = async () => {
    try {
      setLoading(true);
      const params: Record<string, string> = {};
      if (search) params.make = search;
      if (maxPrice) params.maxPrice = maxPrice;

      const res = await api.get('/cars', { params });
      setCars(res.data);
    } catch (err) {
      console.error('Failed to load cars', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCars();
  }, [search, maxPrice]);

  const handleReserve = async (carId: string) => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      await api.post('/orders', { carId });
      setMessage('Car reserved successfully! Check My Orders.');
      fetchCars();
      setTimeout(() => setMessage(null), 4000);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to reserve car');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {message && (
        <div className="mb-6 bg-emerald-900/40 border border-emerald-500 text-emerald-300 px-4 py-3 rounded-lg flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          <span>{message}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-700 flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search make or model..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 text-sm"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <span className="text-slate-400 text-sm whitespace-nowrap">Max Price:</span>
          <input
            type="number"
            placeholder="No limit"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full md:w-36 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 text-sm"
          />
        </div>
      </div>

      {/* Inventory Grid */}
      {loading ? (
        <div className="text-center py-16 text-slate-400">Loading vehicles...</div>
      ) : cars.length === 0 ? (
        <div className="text-center py-16 text-slate-400">No vehicles match your search criteria.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cars.map((car) => (
            <div
              key={car.id}
              className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden shadow-lg hover:border-slate-600 transition flex flex-col justify-between"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                    {car.year}
                  </span>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                      car.status === 'AVAILABLE'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        : car.status === 'RESERVED'
                        ? 'bg-amber-950 text-amber-400 border border-amber-800'
                        : 'bg-rose-950 text-rose-400 border border-rose-800'
                    }`}
                  >
                    {car.status}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-white mb-4">
                  {car.make} {car.model}
                </h3>

                <div className="grid grid-cols-2 gap-3 text-sm text-slate-300 mb-6">
                  <div className="flex items-center gap-2">
                    <Gauge className="w-4 h-4 text-slate-400" />
                    <span>{car.mileage.toLocaleString()} mi</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-slate-400" />
                    <span className="font-semibold text-white">${car.price.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0">
                <button
                  disabled={car.status !== 'AVAILABLE'}
                  onClick={() => handleReserve(car.id)}
                  className={`w-full py-2.5 rounded-lg font-medium text-sm transition ${
                    car.status === 'AVAILABLE'
                      ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
                      : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {car.status === 'AVAILABLE' ? 'Reserve Vehicle' : 'Unavailable'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};