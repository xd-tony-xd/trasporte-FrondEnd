import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const PagoExitoso = () => {
  const navigate = useNavigate();
  const [viajeId, setViajeId] = useState(null);
  const [asiento, setAsiento] = useState(null);

  useEffect(() => {
    // Recuperar datos guardados
    const id = localStorage.getItem('viajeIdPendiente');
    const asientoNum = localStorage.getItem('asientoComprado');
    
    if (id) {
      setViajeId(id);
      setAsiento(asientoNum);
    }
  }, []);

  const irAlMapa = () => {
    const id = localStorage.getItem('viajeIdPendiente');
    if (id) {
      localStorage.removeItem('viajeIdPendiente');
      localStorage.removeItem('asientoComprado');
      navigate(`/mapa/${id}`);
    } else {
      navigate('/panel');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-lg shadow-md text-center max-w-md w-full">
        <div className="text-6xl mb-4">✅</div>
        <h2 className="text-2xl font-bold text-green-600 mb-4">
          ¡Pago Exitoso!
        </h2>
        <p className="text-gray-600 mb-2">
          Tu pasaje ha sido comprado correctamente.
        </p>
        {asiento && (
          <p className="text-lg font-bold text-blue-600 mb-4">
            Asiento #{asiento} confirmado
          </p>
        )}
        <button
          onClick={irAlMapa}
          className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 text-lg font-semibold"
        >
          Ver Mapa del Bus 🗺️
        </button>
        <p className="text-xs text-gray-400 mt-4">
          Si no ves el mapa, haz clic en el botón de arriba
        </p>
      </div>
    </div>
  );
};

export default PagoExitoso;