import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Polyline, ZoomControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import api from '../api/axios';
import Navbar from '../components/Navbar';

// Fix para iconos de Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Tu API Key de OpenRouteService
const ORS_API_KEY = "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjlmNDM1MmQ1OWJkMDQyNWRiYWIyMGMxMWFmZWI2ZmU5IiwiaCI6Im11cm11cjY0In0=";

const MapaViaje = () => {
  const { viajeId } = useParams();
  const [viaje, setViaje] = useState(null);
  const [rutaData, setRutaData] = useState(null);
  const [rutaCoords, setRutaCoords] = useState([]);
  const [busPosicion, setBusPosicion] = useState(null);
  const [progreso, setProgreso] = useState(0);
  const [distanciaTotal, setDistanciaTotal] = useState(0);
  const [tiempoTotal, setTiempoTotal] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [autoCentrar, setAutoCentrar] = useState(true);
  const mapRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    cargarDatosDesdeBackend();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [viajeId]);

  const cargarDatosDesdeBackend = async () => {
    setLoading(true);
    try {
      // 1. Obtener todos los viajes
      const viajesRes = await api.get('/viajes');
      const viajes = viajesRes.data;
      const viajeEncontrado = viajes.find(v => v.id === parseInt(viajeId));
      
      if (!viajeEncontrado) {
        throw new Error(`Viaje ${viajeId} no encontrado`);
      }
      
      setViaje(viajeEncontrado);
      
      // 2. Obtener la ruta del viaje
      const rutaId = viajeEncontrado.ruta?.id;
      if (rutaId) {
        const rutaRes = await api.get(`/rutas/${rutaId}`);
        setRutaData(rutaRes.data);
        
        // 3. Obtener ruta real desde OpenRouteService
        const origen = { lat: rutaRes.data.latOrigen, lng: rutaRes.data.lonOrigen };
        const destino = { lat: rutaRes.data.latDestino, lng: rutaRes.data.lonDestino };
        
        await obtenerRutaRealOpenRoute(origen, destino, rutaRes.data);
      } else {
        throw new Error("La ruta no tiene coordenadas");
      }
      
    } catch (err) {
      console.error("Error:", err);
      setError(err.message);
      setLoading(false);
    }
  };

  const obtenerRutaRealOpenRoute = async (origen, destino, rutaDB) => {
    try {
      const response = await fetch(
        `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${ORS_API_KEY}&start=${origen.lng},${origen.lat}&end=${destino.lng},${destino.lat}`
      );
      
      const data = await response.json();
      
      if (data.features && data.features[0]) {
        const coords = data.features[0].geometry.coordinates.map(coord => [coord[1], coord[0]]);
        setRutaCoords(coords);
        
        const distanciaMetros = data.features[0].properties.summary.distance;
        const distanciaKm = (distanciaMetros / 1000).toFixed(1);
        const tiempoSegundos = data.features[0].properties.summary.duration;
        const tiempoHoras = (tiempoSegundos / 3600).toFixed(1);
        
        setDistanciaTotal(distanciaKm);
        setTiempoTotal(`${tiempoHoras} horas`);
        
        iniciarSimulacionBus(coords);
      } else {
        throw new Error("No se encontró ruta en OpenRouteService");
      }
    } catch (err) {
      console.error("Error OpenRouteService:", err);
      // Usar línea recta como respaldo
      const origenArr = [origen.lat, origen.lng];
      const destinoArr = [destino.lat, destino.lng];
      const puntosRectos = generarPuntosRectos(origenArr, destinoArr, 50);
      setRutaCoords(puntosRectos);
      setDistanciaTotal(calcularDistancia(origen.lat, origen.lng, destino.lat, destino.lng).toFixed(1));
      setTiempoTotal("Desconocido");
      iniciarSimulacionBus(puntosRectos);
    } finally {
      setLoading(false);
    }
  };

  const generarPuntosRectos = (origen, destino, numPuntos) => {
    const puntos = [];
    const [lat1, lon1] = origen;
    const [lat2, lon2] = destino;
    
    for (let i = 0; i <= numPuntos; i++) {
      const t = i / numPuntos;
      const lat = lat1 + (lat2 - lat1) * t;
      const lon = lon1 + (lon2 - lon1) * t;
      puntos.push([lat, lon]);
    }
    return puntos;
  };

  const calcularDistancia = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radio terrestre en km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const iniciarSimulacionBus = (coords) => {
    let index = 0;
    setBusPosicion(coords[0]);
    
    intervalRef.current = setInterval(() => {
      if (index < coords.length - 1) {
        index++;
        setBusPosicion(coords[index]);
        
        const porcentaje = (index / (coords.length - 1)) * 100;
        setProgreso(porcentaje);
        
        if (autoCentrar && mapRef.current) {
          mapRef.current.setView(coords[index], mapRef.current.getZoom());
        }
        
        if (index === coords.length - 1) {
          clearInterval(intervalRef.current);
        }
      }
    }, 800);
  };

  const centrarEnBus = () => {
    if (mapRef.current && busPosicion) {
      mapRef.current.setView(busPosicion, mapRef.current.getZoom());
      setAutoCentrar(true);
    }
  };

  const centrarEnRutaCompleta = () => {
    if (mapRef.current && rutaData) {
      const centerLat = (rutaData.latOrigen + rutaData.latDestino) / 2;
      const centerLon = (rutaData.lonOrigen + rutaData.lonDestino) / 2;
      mapRef.current.setView([centerLat, centerLon], 6.5);
      setAutoCentrar(false);
    }
  };

  const toggleAutoCentrar = () => {
    setAutoCentrar(!autoCentrar);
  };

  if (loading) {
    return (
      <div>
        <Navbar isAdmin={false} />
        <div className="container mx-auto p-6 text-center">
          <div className="text-xl">Cargando datos desde tu backend y OpenRouteService...</div>
          <div className="mt-4 animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Navbar isAdmin={false} />
        <div className="container mx-auto p-6">
          <div className="bg-red-100 p-4 rounded-lg text-center">
            <p className="text-red-600">Error: {error}</p>
            <button 
              onClick={() => window.location.href = '/panel'}
              className="mt-4 bg-blue-600 text-white px-4 py-2 rounded"
            >
              Volver al Panel
            </button>
          </div>
        </div>
      </div>
    );
  }

  const origen = rutaData ? [rutaData.latOrigen, rutaData.lonOrigen] : [-12.0464, -77.0428];
  const destino = rutaData ? [rutaData.latDestino, rutaData.lonDestino] : [-16.409, -71.5375];
  const centro = busPosicion || origen;

  return (
    <div>
      <Navbar isAdmin={false} />
      <div className="container mx-auto p-6">
        <h2 className="text-3xl font-bold mb-6">
          🚌 Seguimiento: {rutaData?.origen || "Lima"} → {rutaData?.destino || "Arequipa"}
        </h2>
        
        <div className="flex flex-wrap gap-2 mb-4">
          <button 
            onClick={centrarEnBus}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            🚌 Centrar en Bus
          </button>
          <button 
            onClick={centrarEnRutaCompleta}
            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 flex items-center gap-2"
          >
            🗺️ Ver Ruta Completa
          </button>
          <button 
            onClick={toggleAutoCentrar}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
              autoCentrar ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-gray-500 hover:bg-gray-600'
            } text-white`}
          >
            {autoCentrar ? '🔒 Auto-centrado ON' : '🔓 Auto-centrado OFF'}
          </button>
        </div>
        
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-lg shadow mb-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm opacity-90">Ruta</p>
              <p className="font-bold">{rutaData?.origen} → {rutaData?.destino}</p>
            </div>
            <div>
              <p className="text-sm opacity-90">Bus</p>
              <p className="font-bold">{viaje?.bus?.placa || "BUS-001"}</p>
            </div>
            <div>
              <p className="text-sm opacity-90">Distancia</p>
              <p className="font-bold">{distanciaTotal} km</p>
            </div>
            <div>
              <p className="text-sm opacity-90">Progreso</p>
              <p className="font-bold text-xl">{Math.round(progreso)}%</p>
            </div>
          </div>
          
          <div className="mt-4">
            <div className="w-full bg-white/30 rounded-full h-3">
              <div 
                className="bg-yellow-400 h-3 rounded-full transition-all duration-500"
                style={{ width: `${progreso}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <MapContainer 
            center={centro} 
            zoom={7}
            minZoom={3}
            maxZoom={18}
            zoomControl={true}
            scrollWheelZoom={true}
            doubleClickZoom={true}
            dragging={true}
            touchZoom={true}
            style={{ height: "550px", width: "100%", borderRadius: "8px" }}
            ref={mapRef}
          >
            <TileLayer 
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; OpenStreetMap contributors'
            />
            
            {rutaCoords.length > 0 && (
              <Polyline 
                positions={rutaCoords} 
                color="#3B82F6" 
                weight={6}
                opacity={0.9}
              />
            )}
            
            <Marker position={origen}>
              <Popup>🚩 ORIGEN: {rutaData?.origen || "Lima"}</Popup>
            </Marker>
            
            <Marker position={destino}>
              <Popup>🏁 DESTINO: {rutaData?.destino || "Arequipa"}</Popup>
            </Marker>
            
            {busPosicion && (
              <Marker 
                position={busPosicion}
                icon={L.divIcon({
                  html: '🚌',
                  className: 'bus-marker',
                  iconSize: [32, 32],
                  popupAnchor: [0, -16]
                })}
              >
                <Popup>
                  <div className="text-center">
                    <p className="font-bold">🚌 Bus en movimiento</p>
                    <p>Progreso: {Math.round(progreso)}%</p>
                  </div>
                </Popup>
              </Marker>
            )}
          </MapContainer>
        </div>

        <div className="mt-4 bg-blue-50 p-4 rounded-lg shadow">
          <h3 className="font-bold mb-2">🖱️ Controles del mapa:</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            <div>🔍 <strong>Zoom:</strong> Rueda del mouse o botones +/-</div>
            <div>🖐️ <strong>Mover mapa:</strong> Arrastra con el mouse</div>
            <div>👆 <strong>Doble clic:</strong> Acerca el zoom</div>
            <div>🔘 <strong>Auto-centrado OFF:</strong> El mapa NO se moverá solo</div>
            <div>🚌 <strong>Botón azul:</strong> Centra en el bus (una vez)</div>
            <div>🗺️ <strong>Botón gris:</strong> Ve toda la ruta</div>
          </div>
        </div>

        <div className="mt-4 text-center">
          <button 
            onClick={() => window.location.href = '/panel'}
            className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700"
          >
            ← Volver al Panel
          </button>
        </div>
      </div>
    </div>
  );
};

export default MapaViaje;