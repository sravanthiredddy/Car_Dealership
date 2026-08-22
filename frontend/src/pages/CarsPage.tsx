import { useEffect, useState } from 'react';
import { CarCard, type Car } from '../components/CarCard';

export const CarsPage = () => {
  const [cars, setCars] = useState<Car[]>([]);
  const userRole = localStorage.getItem('userRole') || localStorage.getItem('role') || 'USER';

  const fetchCars = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/cars');
      const data = await res.json();
      if (Array.isArray(data)) {
        setCars(data);
      }
    } catch (err) {
      console.error('Failed to fetch inventory:', err);
    }
  };

  useEffect(() => {
    fetchCars();
  }, []);

  const handleUpdateCar = async (id: string, updates: { price: number; quantity: number }) => {
    const token = localStorage.getItem('token');

    const res = await fetch(`http://localhost:5000/api/cars/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        price: updates.price,
        quantity: updates.quantity,
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update vehicle');
    }

    // Refresh cars from backend to immediately render new price and stock
    await fetchCars();
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>Vehicle Inventory</h2>
        <div style={{ fontSize: '13px', color: '#4b5563' }}>
          Active Role: <strong style={{ color: userRole === 'ADMIN' ? '#4f46e5' : '#059669' }}>{userRole}</strong>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
        {cars.map((car) => (
          <CarCard
            key={car.id}
            car={car}
            handleCarUpdate={handleUpdateCar}
          />
        ))}
      </div>
    </div>
  );
};