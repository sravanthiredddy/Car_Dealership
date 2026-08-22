import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { ShoppingBag, Clock, DollarSign, XCircle, AlertCircle } from 'lucide-react';

interface CarInfo {
  make?: string;
  model?: string;
  year?: number;
}

interface Order {
  id: string;
  carId: string;
  totalPrice: number;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  createdAt: string;
  car?: CarInfo;
}

export const OrdersPage: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/orders/my-orders');
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId: string) => {
    if (!window.confirm('Are you sure you want to cancel this reservation? The vehicle will be returned to inventory stock.')) {
      return;
    }
    setActionError(null);
    try {
      await api.put(`/orders/${orderId}/cancel`);
      await fetchOrders();
    } catch (err: any) {
      setActionError(err.response?.data?.error || 'Failed to cancel reservation');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
        <ShoppingBag className="w-6 h-6 text-blue-400" />
        <span>My Vehicle Reservations</span>
      </h1>

      {actionError && (
        <div className="mb-4 bg-rose-900/50 border border-rose-500 text-rose-200 text-sm p-3 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{actionError}</span>
        </div>
      )}

      {loading ? (
        <div className="text-slate-400 text-center py-12">Loading your reservations...</div>
      ) : orders.length === 0 ? (
        <div className="bg-slate-800 border border-slate-700 p-8 rounded-xl text-center text-slate-400">
          You haven't reserved any vehicles yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-slate-800 border border-slate-700 p-6 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
            >
              <div>
                <p className="text-xs text-slate-400 font-mono mb-1">Order ID: {order.id}</p>
                {order.car && (
                  <p className="text-base font-semibold text-white mb-1">
                    {order.car.year} {order.car.make} {order.car.model}
                  </p>
                )}
                <div className="flex items-center gap-4 text-sm text-slate-300">
                  <span className="flex items-center gap-1 font-semibold text-white">
                    <DollarSign className="w-4 h-4 text-slate-400" />
                    ${order.totalPrice.toLocaleString()}
                  </span>
                  <span className="flex items-center gap-1 text-slate-400 text-xs">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`text-xs px-3 py-1 rounded-full font-medium ${
                    order.status === 'PENDING'
                      ? 'bg-amber-950 text-amber-400 border border-amber-800'
                      : order.status === 'CONFIRMED'
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                      : 'bg-rose-950 text-rose-400 border border-rose-800'
                  }`}
                >
                  {order.status}
                </span>

                {order.status !== 'CANCELLED' && (
                  <button
                    onClick={() => handleCancelOrder(order.id)}
                    className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/50 border border-rose-800 px-3 py-1 rounded-lg transition"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Cancel Reservation</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};