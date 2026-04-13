import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

const Buses = () => {
  const [buses, setBuses] = useState([]);
  const [formData, setFormData] = useState({ placa: '', capacidad: '', modelo: '' });

  useEffect(() => {
    cargarBuses();
  }, []);

  const cargarBuses = async () => {
    const response = await api.get('/bus');
    setBuses(response.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/bus', formData);
    setFormData({ placa: '', capacidad: '', modelo: '' });
    cargarBuses();
  };

  const handleDelete = async (id) => {
    await api.delete(`/bus/${id}`);
    cargarBuses();
  };

  return (
    <div>
      <Navbar isAdmin={true} />
      <div className="container mx-auto p-6">
        <h2 className="text-3xl font-bold mb-6">Gestión de Buses</h2>
        
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Placa"
              value={formData.placa}
              onChange={(e) => setFormData({...formData, placa: e.target.value})}
              className="border p-2 rounded"
              required
            />
            <input
              type="number"
              placeholder="Capacidad"
              value={formData.capacidad}
              onChange={(e) => setFormData({...formData, capacidad: e.target.value})}
              className="border p-2 rounded"
              required
            />
            <input
              type="text"
              placeholder="Modelo"
              value={formData.modelo}
              onChange={(e) => setFormData({...formData, modelo: e.target.value})}
              className="border p-2 rounded"
              required
            />
          </div>
          <button type="submit" className="mt-4 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
            Agregar Bus
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {buses.map(bus => (
            <div key={bus.id} className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-xl font-bold">{bus.placa}</h3>
              <p>Capacidad: {bus.capacidad} asientos</p>
              <p>Modelo: {bus.modelo}</p>
              <button
                onClick={() => handleDelete(bus.id)}
                className="mt-2 bg-red-600 text-white px-4 py-1 rounded hover:bg-red-700"
              >
                Eliminar
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Buses;