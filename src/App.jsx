import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Buses from './pages/Buses';
import Rutas from './pages/Rutas';
import Viajes from './pages/Viajes';
import Pasajeros from './pages/Pasajeros';
import UserPanel from './pages/UserPanel';
import MapaViaje from './pages/MapaViaje';
import PagoExitoso from './pages/PagoExitoso';
import PagoError from './pages/PagoError';
import PagoPendiente from './pages/PagoPendiente';

function App() {
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        
        {/* Rutas de pago - siempre accesibles */}
        <Route path="/pago-exitoso" element={<PagoExitoso />} />
        <Route path="/pago-error" element={<PagoError />} />
        <Route path="/pago-pendiente" element={<PagoPendiente />} />
        
        {/* Ruta del mapa - siempre accesible después de comprar */}
        <Route path="/mapa/:viajeId" element={<MapaViaje />} />
        
        {/* Ruta del panel de usuario - siempre accesible */}
        <Route path="/panel" element={<UserPanel />} />
        
        {/* Rutas de ADMIN - solo si es administrador */}
        {user?.rol?.nombre === 'ADMIN' && (
          <>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/buses" element={<Buses />} />
            <Route path="/rutas" element={<Rutas />} />
            <Route path="/viajes" element={<Viajes />} />
            <Route path="/pasajeros" element={<Pasajeros />} />
          </>
        )}
      </Routes>
    </Router>
  );
}

export default App;