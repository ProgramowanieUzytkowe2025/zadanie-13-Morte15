import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function GoldPrice() {
  const [currentPrice, setCurrentPrice] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const currentRes = await fetch('https://api.nbp.pl/api/cenyzlota/?format=json');
        const currentData = await currentRes.json();
        setCurrentPrice(currentData[0].cena);

        const historyRes = await fetch('https://api.nbp.pl/api/cenyzlota/last/30/?format=json');
        const hData = await historyRes.json();
        setHistoryData(hData);
        
      } catch (err) {
        console.error("Błąd API NBP", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <p>Ładowanie...</p>;

  return (
    <div>
      <h2>Cena złota</h2>
      
      <div style={{ fontSize: '1.5rem', marginBottom: '20px' }}>
        Aktualna cena: <strong>{currentPrice} PLN / 1g</strong>
      </div>

      <h3>Historia ceny (ostatnie 30 dni)</h3>
      <div style={{ width: '100%', height: 400 }}>
        <ResponsiveContainer>
          <LineChart data={historyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="data" />
            <YAxis domain={['auto', 'auto']} />
            <Tooltip />
            <Line type="monotone" dataKey="cena" stroke="#8884d8" activeDot={{ r: 8 }} name="Cena (PLN)" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}