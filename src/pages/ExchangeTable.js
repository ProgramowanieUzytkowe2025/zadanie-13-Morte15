import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function ExchangeTable() {
  const [rates, setRates] = useState([]);
  const [tableType, setTableType] = useState('A');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRates = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`https://api.nbp.pl/api/exchangerates/tables/${tableType}/?format=json`);
        if (!response.ok) throw new Error('Błąd pobierania danych');
        const data = await response.json();
        setRates(data[0].rates);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRates();
  }, [tableType]); 

  return (
    <div>
      <h2>Tabela kursów walut</h2>
      
      <div style={{ marginBottom: '1rem' }}>
        <label>Wybierz tabelę: </label>
        <select value={tableType} onChange={(e) => setTableType(e.target.value)}>
          <option value="A">Tabela A (Średnie kursy)</option>
          <option value="B">Tabela B (Średnie kursy - pozostałe)</option>
          <option value="C">Tabela C (Kupno/Sprzedaż)</option>
        </select>
      </div>

      {loading && <p>Ładowanie...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!loading && !error && (
        <table border="1" cellPadding="5" style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>
              <th>Kod</th>
              <th>Waluta</th>
              <th>Kurs</th>
              <th>Szczegóły</th>
            </tr>
          </thead>
          <tbody>
            {rates.map((rate) => (
              <tr key={rate.code}>
                <td>{rate.code}</td>
                <td>{rate.currency}</td>
                <td>
                  {rate.mid ? `${rate.mid} PLN` : `Kupno: ${rate.bid} / Sprzedaż: ${rate.ask}`}
                </td>
                <td>
                  <Link to={`/tabela-kursowa/${rate.code}`}>Przelicz</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}