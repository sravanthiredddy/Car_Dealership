import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  quantity: number;
  status: 'AVAILABLE' | 'RESERVED' | 'SOLD';
}

interface CarCardProps {
  car: Car;
  handleCarUpdate?: (id: string, updates: { price: number; quantity: number }) => Promise<void>;
  handleReserve?: (carId: string) => Promise<void>;
}

export const CarCard = ({
  car,
  handleCarUpdate,
  handleReserve,
}: CarCardProps) => {
  const { user } = useAuth();
  
  // Strictly check if logged-in user role is ADMIN from AuthContext
  const isAdmin = user?.role === 'ADMIN';

  const [editPrice, setEditPrice] = useState<string>(String(car.price));
  const [editQty, setEditQty] = useState<string>(String(car.quantity));
  const [isSaving, setIsSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMsg('');

    const parsedPrice = parseFloat(editPrice);
    const parsedQty = parseInt(editQty, 10);

    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setMsg('Error: Enter valid price');
      setIsSaving(false);
      return;
    }

    if (isNaN(parsedQty) || parsedQty < 0) {
      setMsg('Error: Enter valid stock');
      setIsSaving(false);
      return;
    }

    try {
      if (handleCarUpdate) {
        await handleCarUpdate(car.id, {
          price: parsedPrice,
          quantity: parsedQty,
        });
      }
      setMsg('Saved!');
      setTimeout(() => setMsg(''), 2500);
    } catch (err: any) {
      setMsg(`Error: ${err.message || 'Failed to update'}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      style={{
        border: '1px solid #cbd5e1',
        borderRadius: '10px',
        padding: '20px',
        backgroundColor: '#ffffff',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        color: '#0f172a',
      }}
    >
      {/* Title & Stock Badge */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', color: '#0f172a', lineHeight: '1.3' }}>
          {car.year} {car.make} {car.model}
        </h3>
        <span
          style={{
            padding: '4px 10px',
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: 'bold',
            whiteSpace: 'nowrap',
            backgroundColor: car.quantity > 0 && car.status === 'AVAILABLE' ? '#dcfce7' : '#fee2e2',
            color: car.quantity > 0 && car.status === 'AVAILABLE' ? '#166534' : '#991b1b',
          }}
        >
          {car.quantity > 0 && car.status === 'AVAILABLE' ? `${car.quantity} Available` : 'Sold Out'}
        </span>
      </div>

      {/* Car Info */}
      <p style={{ margin: 0, fontSize: '16px', color: '#334155' }}>
        Current Price: <strong style={{ color: '#1d4ed8', fontSize: '18px' }}>${car.price.toLocaleString()}</strong>
      </p>
      <p style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>
        Mileage: {car.mileage.toLocaleString()} miles
      </p>

      {/* USER VIEW ONLY: Customer Reserve Button */}
      {!isAdmin && (
        <button
          type="button"
          onClick={() => handleReserve && handleReserve(car.id)}
          disabled={car.quantity <= 0 || car.status !== 'AVAILABLE'}
          style={{
            marginTop: '12px',
            width: '100%',
            padding: '10px 16px',
            backgroundColor: car.quantity > 0 && car.status === 'AVAILABLE' ? '#2563eb' : '#94a3b8',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: car.quantity > 0 && car.status === 'AVAILABLE' ? 'pointer' : 'not-allowed',
          }}
        >
          {car.quantity > 0 && car.status === 'AVAILABLE' ? 'Reserve Vehicle' : 'Out of Stock'}
        </button>
      )}

      {/* ADMIN VIEW ONLY: Restock & Price Controls */}
      {isAdmin && (
        <form
          onSubmit={onSave}
          style={{
            marginTop: '12px',
            padding: '12px',
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
          }}
        >
          <div style={{ fontWeight: '700', fontSize: '13px', marginBottom: '8px', color: '#334155' }}>
            Admin: Restock & Price Control
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#475569', marginBottom: '4px' }}>
                Change Price ($)
              </label>
              <input
                type="number"
                step="any"
                min="1"
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                style={{
                  width: '100%',
                  padding: '6px 8px',
                  border: '1px solid #94a3b8',
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#0f172a',
                  backgroundColor: '#ffffff',
                  boxSizing: 'border-box',
                }}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#475569', marginBottom: '4px' }}>
                Change Stock (Qty)
              </label>
              <input
                type="number"
                step="1"
                min="0"
                value={editQty}
                onChange={(e) => setEditQty(e.target.value)}
                style={{
                  width: '100%',
                  padding: '6px 8px',
                  border: '1px solid #94a3b8',
                  borderRadius: '4px',
                  fontSize: '14px',
                  color: '#0f172a',
                  backgroundColor: '#ffffff',
                  boxSizing: 'border-box',
                }}
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <button
              type="submit"
              disabled={isSaving}
              style={{
                padding: '7px 14px',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: '600',
                cursor: isSaving ? 'not-allowed' : 'pointer',
              }}
            >
              {isSaving ? 'Updating...' : 'Save Changes'}
            </button>
            {msg && (
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: msg.startsWith('Error') ? '#dc2626' : '#16a34a',
                }}
              >
                {msg}
              </span>
            )}
          </div>
        </form>
      )}
    </div>
  );
};