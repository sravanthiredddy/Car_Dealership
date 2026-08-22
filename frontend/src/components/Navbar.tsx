import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car, LogOut, PlusCircle, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-slate-900 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-blue-400">
            <Car className="w-6 h-6" />
            <span>Apex Auto</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link to="/" className="hover:text-blue-400 text-sm font-medium transition">
              Inventory
            </Link>

            {user ? (
              <>
                <Link to="/orders" className="flex items-center gap-1 hover:text-blue-400 text-sm font-medium transition">
                  <ShoppingBag className="w-4 h-4" />
                  <span>My Orders</span>
                </Link>

                {isAdmin && (
                  <Link to="/admin" className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded text-sm font-medium transition">
                    <PlusCircle className="w-4 h-4" />
                    <span>Admin</span>
                  </Link>
                )}

                <div className="flex items-center gap-3 border-l border-slate-700 pl-4">
                  <span className="text-xs text-slate-400">{user.name}</span>
                  <button
                    onClick={handleLogout}
                    className="p-1 text-slate-400 hover:text-red-400 transition"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="hover:text-blue-400 text-sm font-medium transition"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded text-sm font-medium transition"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};