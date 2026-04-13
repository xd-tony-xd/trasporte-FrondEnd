import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = ({ isAdmin = false }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="bg-gray-800 text-white p-4">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold">🚌 Transporte</h1>
        <div className="space-x-4">
          {isAdmin ? (
            <>
              <Link to="/dashboard" className="hover:text-blue-300">Dashboard</Link>
              <Link to="/buses" className="hover:text-blue-300">Buses</Link>
              <Link to="/rutas" className="hover:text-blue-300">Rutas</Link>
              <Link to="/viajes" className="hover:text-blue-300">Viajes</Link>
              <Link to="/pasajeros" className="hover:text-blue-300">Pasajeros</Link>
            </>
          ) : (
            <Link to="/panel" className="hover:text-blue-300">Mis Viajes</Link>
          )}
          <button
            onClick={handleLogout}
            className="bg-red-600 px-4 py-2 rounded hover:bg-red-700"
          >
            Salir
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;