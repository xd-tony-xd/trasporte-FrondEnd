import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

const Viajes = () => {
  const [viajes, setViajes] = useState([]);
  const [buses, setBuses] = useState([]);
  const [rutas, setRutas] = useState([]);
  const [formData, setFormData] = useState({
    bus: { id: '' },
    ruta: { id: '' },
    fechaSalida: ''
  });

  useEffect(() => {
    cargarViajes();
    cargarBuses();
    cargarRutas();
  }, []);

  const cargarViajes = async () => {
    const response = await api.get('/viajes');
    setViajes(response.data);
  };

  const cargarBuses = async () => {
    const response = await api.get('/bus');
    setBuses(response.data);
  };

  const cargarRutas = async () => {
    const response = await api.get('/rutas');
    setRutas(response.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/viajes', formData);
    setFormData({ bus: { id: '' }, ruta: { id: '' }, fechaSalida: '' });
    cargarViajes();
  };

  const actualizarEstado = async (id, estado) => {
    await api.put(`/viajes/${id}/estado?estado=${estado}`);
    cargarViajes();
  };

  return (
    <div>
      <Navbar isAdmin={true} />
      <div className="container mx-auto p-6">
        <h2 className="text-3xl font-bold mb-6">Programar Viajes</h2>
        
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <select value={formData.bus.id} onChange={(e) => setFormData({...formData, bus: {id: e.target.value}})} className="border p-2 rounded" required>
              <option value="">Seleccionar Bus</option>
              {buses.map(bus => <option key={bus.id} value={bus.id}>{bus.placa} - {bus.capacidad} asientos</option>)}
            </select>
            <select value={formData.ruta.id} onChange={(e) => setFormData({...formData, ruta: {id: e.target.value}})} className="border p-2 rounded" required>
              <option value="">Seleccionar Ruta</option>
              {rutas.map(ruta => <option key={ruta.id} value={ruta.id}>{ruta.origen} → {ruta.destino}</option>)}
            </select>
            <input type="datetime-local" value={formData.fechaSalida} onChange={(e) => setFormData({...formData, fechaSalida: e.target.value})} className="border p-2 rounded" required />
          </div>
          <button type="submit" className="mt-4 bg-purple-600 text-white px-6 py-2 rounded hover:bg-purple-700">
            Programar Viaje
          </button>
        </form>

        <div className="grid grid-cols-1 gap-4">
          {viajes.map(viaje => (
            <div key={viaje.id} className="bg-white p-4 rounded-lg shadow">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold">{viaje.ruta?.origen} → {viaje.ruta?.destino}</h3>
                  <p>Bus: {viaje.bus?.placa} | Salida: {new Date(viaje.fechaSalida).toLocaleString()}</p>
                  <p>Asientos disponibles: {viaje.asientosDisponibles}</p>
                  <p className="font-semibold">Estado: {viaje.estado}</p>
                </div>
                <div className="space-x-2">
                  {viaje.estado === 'PROGRAMADO' && (
                    <button onClick={() => actualizarEstado(viaje.id, 'EN_RUTA')} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                      Iniciar
                    </button>
                  )}
                  {viaje.estado === 'EN_RUTA' && (
                    <button onClick={() => actualizarEstado(viaje.id, 'FINALIZADO')} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                      Finalizar
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Viajes;