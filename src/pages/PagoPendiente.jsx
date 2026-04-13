import React from 'react';
import { useNavigate } from 'react-router-dom';

const PagoPendiente = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md text-center max-w-md">
        <div className="text-6xl mb-4">⏳</div>
        <h2 className="text-2xl font-bold text-yellow-600 mb-4">
          Pago Pendiente
        </h2>
        <p className="text-gray-600 mb-6">
          Tu pago está siendo procesado. Recibirás una confirmación por correo.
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

export default PagoPendiente;