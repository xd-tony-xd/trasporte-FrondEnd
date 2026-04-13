import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';

const UserPanel = () => {
  const [viajes, setViajes] = useState([]);
  const [pasajero, setPasajero] = useState(null);
  const [dni, setDni] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    cargarViajes();
  }, []);

  const cargarViajes = async () => {
    try {
      const response = await api.get('/viajes');
      const viajesFiltrados = response.data.filter(v => 
        v.estado === 'EN_RUTA' || v.estado === 'PROGRAMADO'
      );
      setViajes(viajesFiltrados);
    } catch (error) {
      console.error('Error cargando viajes:', error);
    }
  };

  const buscarPasajero = async () => {
    if (!dni) {
      alert('Ingresa tu DNI');
      return;
    }
    try {
      const response = await api.get(`/pasajeros/${dni}`);
      setPasajero(response.data);
    } catch (error) {
      alert('Pasajero no encontrado. Regístrate primero.');
    }
  };

  const comprarPasaje = async (viaje) => {
    if (!pasajero) {
      alert('Primero ingresa tu DNI');
      return;
    }

    if (viaje.asientosDisponibles <= 0) {
      alert('No hay asientos disponibles');
      return;
    }

    const asiento = prompt('Número de asiento (1-' + viaje.bus?.capacidad + '):');
    if (!asiento) return;

    const asientoNum = parseInt(asiento);
    if (asientoNum < 1 || asientoNum > viaje.bus?.capacidad) {
      alert('Número de asiento inválido');
      return;
    }

    setLoading(true);
    
    const venta = {
      viaje: { id: viaje.id },
      pasajero: { id: pasajero.id },
      asientoNro: asientoNum,
      total: viaje.ruta?.precioBase || 0
    };

    try {
      // Guardar el viajeId en localStorage antes de redirigir
      localStorage.setItem('viajeIdPendiente', viaje.id);
      localStorage.setItem('asientoComprado', asientoNum);
      
      // Crear la venta
      await api.post('/ventas', venta);
      
      // Crear pago en Mercado Pago
      const pagoResponse = await api.post('pagos/crear', {
        total: viaje.ruta?.precioBase || 0
      });
      
      // Mostrar mensaje al usuario
      alert('✅ Serás redirigido a Mercado Pago.\n\nDespués de pagar, cierra la pestaña y vuelve a la app para ver tu mapa.');
      
      // Redirigir a Mercado Pago
      window.location.href = pagoResponse.data.paymentLink;
      
    } catch (error) {
      console.error('Error:', error);
      alert('Error al procesar la compra: ' + (error.response?.data?.message || error.message));
      setLoading(false);
    }
  };

  const verMapa = (viajeId) => {
    navigate(`/mapa/${viajeId}`);
  };

  return (
    <div>
      <Navbar isAdmin={false} />
      <div className="container mx-auto p-6">
        <h2 className="text-3xl font-bold mb-6">Panel de Usuario</h2>
        
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h3 className="text-xl font-bold mb-4">Ingresa tu DNI</h3>
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="DNI (ej: 12345678)"
              value={dni}
              onChange={(e) => setDni(e.target.value)}
              className="border p-2 rounded flex-1"
            />
            <button 
              onClick={buscarPasajero} 
              className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
            >
              Verificar
            </button>
          </div>
          {pasajero && (
            <div className="mt-4 p-4 bg-green-100 rounded">
              <p className="text-lg">✅ Bienvenido: {pasajero.nombre} {pasajero.apellido}</p>
            </div>
          )}
        </div>

        <h3 className="text-2xl font-bold mb-4">Viajes Disponibles</h3>
        {viajes.length === 0 ? (
          <p className="text-gray-600">No hay viajes disponibles en este momento.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {viajes.map(viaje => (
              <div key={viaje.id} className="bg-white p-4 rounded-lg shadow">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="text-xl font-bold">
                      {viaje.ruta?.origen || 'Origen'} → {viaje.ruta?.destino || 'Destino'}
                    </h4>
                    <p>Salida: {viaje.fechaSalida ? new Date(viaje.fechaSalida).toLocaleString() : 'No especificada'}</p>
                    <p>Asientos disponibles: {viaje.asientosDisponibles || 0}</p>
                    <p className="text-lg font-bold text-green-600">
                      S/ {viaje.ruta?.precioBase || 0}
                    </p>
                  </div>
                  <div className="space-x-2">
                    <button
                      onClick={() => comprarPasaje(viaje)}
                      className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400"
                      disabled={loading || viaje.asientosDisponibles === 0 || !pasajero}
                    >
                      {loading ? 'Procesando...' : 'Comprar'}
                    </button>
                    {viaje.estado === 'EN_RUTA' && (
                      <button
                        onClick={() => verMapa(viaje.id)}
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                      >
                        Ver Mapa
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserPanel;