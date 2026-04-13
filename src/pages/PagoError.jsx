import React from 'react';
import { useNavigate } from 'react-router-dom';

const PagoError = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Limpiar localStorage si hay error
    localStorage.removeItem('viajeIdPendiente');
    localStorage.removeItem('asientoComprado');
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md text-center max-w-md">
        <div className="text-6xl mb-4">❌</div>
        <h2 className="text-2xl font-bold text-red-600 mb-4">
          Error en el Pago
        </h2>
        <p className="text-gray-600 mb-6">
          Hubo un problema al procesar tu pago. Por favor, intenta nuevamente.
        </p>
        <button
          onClick={() => navigate('/panel')}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          Volver al Panel
        </button>
      </div>
    </div>
  );
};

export default PagoError;