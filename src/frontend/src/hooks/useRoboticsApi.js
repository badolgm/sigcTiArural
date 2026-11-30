import { useState, useEffect } from 'react';
import { resolveEndpoint } from '../config/endpoints.js';

// VITE_API_URL es el ORIGIN del backend (sin sufijo /api): misma convención que
// AuthContext.jsx y render.yaml. El prefijo /api se añade en la ruta, no en la
// base, para que el valor de Render y el dev server (fallback '') alcancen el mismo
// endpoint canónico /api/robot-telemetry/ (api/urls.py -> router.register).
const API_BASE_URL = resolveEndpoint(import.meta.env.VITE_API_URL, '');

export const useRoboticsApi = (robotId) => {
  const [telemetry, setTelemetry] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    const fetchTelemetry = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/robot-telemetry/?robot__robot_id=${robotId}&ordering=-timestamp&limit=1`);
        
        if (!response.ok) {
          throw new Error('Error fetching telemetry');
        }
        
        const data = await response.json();
        
        if (isMounted && data.results && data.results.length > 0) {
          setTelemetry(data.results[0]);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          console.warn("Robotics API Warning:", err);
          setError(err.message);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    // Polling cada 1 segundo (1000ms)
    const intervalId = setInterval(fetchTelemetry, 1000);
    
    // Primera llamada inmediata
    fetchTelemetry();

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [robotId]);

  return { telemetry, error, loading };
};
