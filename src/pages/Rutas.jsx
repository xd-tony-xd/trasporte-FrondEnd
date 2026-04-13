import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

const Rutas = () => {
  const [rutas, setRutas] = useState([]);
  const [formData, setFormData] = useState({
    origen: '', destino: '', precioBase: '',
    latOrigen: '', lonOrigen: '', latDestino: '', lonDestino: ''
  });

  useEffect(() => {
    cargarRutas();
  }, []);

  const cargarRutas = async () => {
    const response = await api.get('/rutas');
    setRutas(response.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/rutas', formData);
    setFormData({
      origen: '', destino: '', precioBase: '',
      latOrigen: '', lonOrigen: '', latDestino: '', lonDestino: ''
    });
    cargarRutas();
  };

  const handleDelete = async (id) => {
    await api.delete(`/rutas/${id}`);
    cargarRutas();
  };

  return (
    <div>
      <Navbar isAdmin={true} />
      <div className="container mx-auto p-6">
        <h2 className="text-3xl font-bold mb-6">Gestión de Rutas</h2>
        
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="text" placeholder="Origen" value={formData.origen} onChange={(e) => setFormData({...formData, origen: e.target.value})} className="border p-2 rounded" required />
            <input type="text" placeholder="Destino" value={formData.destino} onChange={(e) => setFormData({...formData, destino: e.target.value})} className="border p-2 rounded" required />
            <input type="number" step="0.01" placeholder="Precio Base" value={formData.precioBase} onChange={(e) => setFormData({...formData, precioBase: e.target.value})} className="border p-2 rounded" required />
            <input type="number" step="any" placeholder="Lat Origen" value={formData.latOrigen} onChange={(e) => setFormData({...formData, latOrigen: e.target.value})} className="border p-2 rounded" />
            <input type="number" step="any" placeholder="Lon Origen" value={formData.lonOrigen} onChange={(e) => setFormData({...formData, lonOrigen: e.target.value})} className="border p-2 rounded" />
            <input type="number" step="any" placeholder="Lat Destino" value={formData.latDestino} onChange={(e) => setFormData({...formData, latDestino: e.target.value})} className="border p-2 rounded" />
            <input type="number" step="any" placeholder="Lon Destino" value={formData.lonDestino} onChange={(e) => setFormData({...formData, lonDestino: e.target.value})} className="border p-2 rounded" />
          </div>
          <button type="submit" className="mt-4 bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700">
            Agregar Ruta
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rutas.map(ruta => (
            <div key={ruta.id} className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-xl font-bold">{ruta.origen} → {ruta.destino}</h3>
              <p className="text-lg text-green-600">S/ {ruta.precioBase}</p>
              <button onClick={() => handleDelete(ruta.id)} className="mt-2 bg-red-600 text-white px-4 py-1 rounded hover:bg-red-700">
                Eliminar
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Rutas;