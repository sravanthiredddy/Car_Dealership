import React, { useState } from 'react';

export interface QuickEditProps {
  car: { id: string; price: number; quantity: number; status: string };
  onUpdate: (id: string, newPrice: number, newQty: number) => Promise<void>;
}

export const AdminQuickEdit: React.FC<QuickEditProps> = ({ car, onUpdate }) => {
  const [price, setPrice] = useState<number>(car.price);
  const [quantity, setQuantity] = useState<number>(car.quantity);
  const [isSaving, setIsSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMsg('');
    try {
      await onUpdate(car.id, Number(price), Number(quantity));
      setMsg('Updated successfully!');
      setTimeout(() => setMsg(''), 3000);
    } catch (err: any) {
      setMsg(`Error: ${err.message || 'Failed to update'}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} style={{ marginTop: '10px', padding: '10px', border: '1px solid #ddd', borderRadius: '6px', backgroundColor: '#f9f9f9' }}>
      <strong style={{ fontSize: '13px' }}>Admin: Restock & Price Control</strong>
      <div style={{ display: 'flex', gap: '10px', margin: '8px 0' }}>
        <label style={{ fontSize: '12px' }}>
          Price ($):
          <input
            type="number"
            min="1"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            style={{ width: '100px', marginLeft: '5px', padding: '4px' }}
            required
          />
        </label>
        <label style={{ fontSize: '12px' }}>
          Stock:
          <input
            type="number"
            min="0"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            style={{ width: '70px', marginLeft: '5px', padding: '4px' }}
            required
          />
        </label>
      </div>
      <button type="submit" disabled={isSaving} style={{ padding: '4px 10px', cursor: 'pointer' }}>
        {isSaving ? 'Updating...' : 'Save Changes'}
      </button>
      {msg && (
        <span style={{ marginLeft: '10px', fontSize: '12px', color: msg.startsWith('Error') ? 'red' : 'green' }}>
          {msg}
        </span>
      )}
    </form>
  );
};