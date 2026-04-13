import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

const Pasajeros = () => {
  const [pasajeros, setPasajeros] = useState([]);
  const [formData, setFormData] = useState({ dni: '', nombre: '', apellido: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/pasajeros', formData);
    setFormData({ dni: '', nombre: '', apellido: '' });
  };

  const buscarPorDni = async (dni) => {
    const response = await api.get(`/pasajeros/${dni}`);
    if (response.data) {
      alert(`Pasajero: ${response.data.nombre} ${response.data.apellido}`);
    }
  };

  return (
    <div>
      <Navbar isAdmin={true} />
      <div className="container mx-auto p-6">
        <h2 className="text-3xl font-bold mb-6">Registro de Pasajeros</h2>
        
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input type="text" placeholder="DNI" value={formData.dni} onChange={(e) => setFormData({...formData, dni: e.target.value})} className="border p-2 rounded" required />
            <input type="text" placeholder="Nombre" value={formData.nombre} onChange={(e) => setFormData({...formData, nombre: e.target.value})} className="border p-2 rounded" required />
            <input type="text" placeholder="Apellido" value={formData.apellido} onChange={(e) => setFormData({...formData, apellido: e.target.value})} className="border p-2 rounded" required />
          </div>
          <button type="submit" className="mt-4 bg-orange-600 text-white px-6 py-2 rounded hover:bg-orange-700">
            Registrar Pasajero
          </button>
        </form>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-xl font-bold mb-4">Buscar Pasajero</h3>
          <div className="flex gap-4">
            <input type="text" id="dniBuscar" placeholder="Ingrese DNI" className="border p-2 rounded flex-1" />
            <button onClick={() => buscarPorDni(document.getElementById('dniBuscar').value)} className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
              Buscar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Pasajeros;