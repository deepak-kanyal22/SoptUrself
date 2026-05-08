import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { haversine } from '../utils/haversine';

const ISS_API = 'https://api.open-notify.org';

export function useISS() {
  const [position, setPosition] = useState(null);
  const [history, setHistory] = useState([]);
  const [speedHistory, setSpeedHistory] = useState([]);
  const [speed, setSpeed] = useState(0);
  const [location, setLocation] = useState('Calculating...');
  const [people, setPeople] = useState({ number: 0, astronauts: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const prevPos = useRef(null);
  const prevTime = useRef(null);

  const fetchPosition = useCallback(async () => {
    try {
      const { data } = await axios.get(`${ISS_API}/iss-now.json`);
      const lat = parseFloat(data.iss_position.latitude);
      const lon = parseFloat(data.iss_position.longitude);
      const now = Date.now();

      let calculatedSpeed = 0;
      if (prevPos.current && prevTime.current) {
        const dist = haversine(prevPos.current.lat, prevPos.current.lon, lat, lon);
        const timeDiff = (now - prevTime.current) / 3600000;
        calculatedSpeed = timeDiff > 0 ? dist / timeDiff : 27600;
      } else {
        calculatedSpeed = 27600;
      }

      prevPos.current = { lat, lon };
      prevTime.current = now;

      setPosition({ lat, lon });
      setSpeed(Math.round(calculatedSpeed));

      setHistory(prev => {
        const updated = [...prev, { lat, lon }];
        return updated.slice(-15);
      });

      setSpeedHistory(prev => {
        const updated = [
          ...prev,
          { time: new Date(now).toLocaleTimeString(), speed: Math.round(calculatedSpeed) },
        ];
        return updated.slice(-30);
      });

      // Reverse geocode
      try {
        const geoRes = await axios.get(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
          { timeout: 5000 }
        );
        const addr = geoRes.data.address;
        setLocation(
          addr.country ||
            addr.ocean ||
            addr.sea ||
            addr.body_of_water ||
            'Open Ocean'
        );
      } catch {
        setLocation('Open Ocean');
      }

      setError(null);
    } catch (err) {
      setError('Failed to fetch ISS position. Retrying...');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPeople = useCallback(async () => {
    try {
      const { data } = await axios.get(`${ISS_API}/astros.json`);
      setPeople({ number: data.number, astronauts: data.people });
    } catch {
      setPeople({ number: 0, astronauts: [] });
    }
  }, []);

  useEffect(() => {
    fetchPosition();
    fetchPeople();
    const interval = setInterval(fetchPosition, 15000);
    return () => clearInterval(interval);
  }, [fetchPosition, fetchPeople]);

  return {
    position,
    history,
    speed,
    speedHistory,
    location,
    people,
    loading,
    error,
    refresh: fetchPosition,
  };
}
