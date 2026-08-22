import { useEffect, useState } from 'react';
import { CarCard, type Car } from '../components/CarCard';

export const CatalogPage = () => {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  // Retrieve current token
  const token = localStorage.getItem('token');

  const fetchCars = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/cars');
      const data = await res.json();
      if (Array.isArray(data)) {
        setCars(data);
      }
    } catch (err) {
      console.error('Error fetching inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCars();
  }, []);

  const handleUpdateCar = async (id: string, updates: { price: number; quantity: number }) => {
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

    await fetchCars();
  };

  const handleReserve = async (carId: string) => {
    if (!token) {
      alert('Please log in to reserve a vehicle.');
      return;
    }

    const res = await fetch('http://localhost:5000/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ carId }),
    });

    if (res.ok) {
      alert('Vehicle reserved successfully!');
      await fetchCars();
    } else {
      const err = await res.json();
      alert(`Reservation failed: ${err.error || 'Vehicle not available'}`);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-400">Loading vehicles...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6 text-white">Vehicle Inventory</h1>
      
      {cars.length === 0 ? (
        <p className="text-slate-400">No vehicles found in inventory.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cars.map((car) => (
            <CarCard
              key={car.id}
              car={car}
              handleCarUpdate={handleUpdateCar}
              handleReserve={handleReserve}
            />
          ))}
        </div>
      )}
    </div>
  );
};