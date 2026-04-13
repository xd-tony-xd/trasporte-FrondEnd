import React from 'react';
import Navbar from '../components/Navbar';

const Dashboard = () => {
  return (
    <div>
      <Navbar isAdmin={true} />
      <div className="container mx-auto p-6">
        <h2 className="text-3xl font-bold mb-6">Dashboard Administrador</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-blue-500 text-white p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-bold">🚌 Buses</h3>
            <p className="text-3xl mt-2">Gestionar flota</p>
          </div>
          <div className="bg-green-500 text-white p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-bold">🗺️ Rutas</h3>
            <p className="text-3xl mt-2">Destinos</p>
          </div>
          <div className="bg-purple-500 text-white p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-bold">🛣️ Viajes</h3>
            <p className="text-3xl mt-2">Programados</p>
          </div>
          <div className="bg-orange-500 text-white p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-bold">👥 Pasajeros</h3>
            <p className="text-3xl mt-2">Registrados</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;