import { useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";

export default function Ventas() {
  const [form, setForm] = useState({
    viaje: { id: "" },
    pasajero: { id: "" },
    asientoNro: "",
    total: "",
  });

  const vender = async () => {
    await api.post("/ventas", form);
    alert("Venta realizada");
  };

  return (
    <div className="bg-gray-100 min-h-screen">
      <Navbar />

      <div className="p-6">
        <h1 className="text-xl font-bold mb-4">Comprar Pasaje</h1>

        <div className="flex gap-2">
          <input className="border p-2 rounded" placeholder="Viaje ID"
            onChange={(e) => setForm({ ...form, viaje: { id: e.target.value } })} />

          <input className="border p-2 rounded" placeholder="Pasajero ID"
            onChange={(e) => setForm({ ...form, pasajero: { id: e.target.value } })} />

          <input className="border p-2 rounded" placeholder="Asiento"
            onChange={(e) => setForm({ ...form, asientoNro: e.target.value })} />

          <input className="border p-2 rounded" placeholder="Total"
            onChange={(e) => setForm({ ...form, total: e.target.value })} />

          <button onClick={vender} className="bg-blue-500 text-white px-4 rounded">
            Comprar
          </button>
        </div>
      </div>
    </div>
  );
}