import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Usuarios() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get("/usuarios").then(res => setUsers(res.data));
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl mb-4">Usuarios</h1>

      {users.map(u => (
        <div key={u.id} className="border p-2 mt-2">
          <p>Usuario: {u.username}</p>
          <p>Rol: {u.rol?.nombre}</p>
        </div>
      ))}
    </div>
  );
}