import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export default function CurrencyDetails() {
  const { code } = useParams(); 
  const navigate = useNavigate();
  
  const [currencyData, setCurrencyData] = useState(null);
  const [amount, setAmount] = useState(''); 
  const [selectedDate, setSelectedDate] = useState(''); 
  const [calculatedValue, setCalculatedValue] = useState(null);
  const [calculationInfo, setCalculationInfo] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCurrentData = async () => {
      try {
        let response = await fetch(`https://api.nbp.pl/api/exchangerates/rates/A/${code}/?format=json`);
        if (!response.ok) {
           response = await fetch(`https://api.nbp.pl/api/exchangerates/rates/B/${code}/?format=json`);
        }
        const data = await response.json();
        setCurrencyData(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCurrentData();
  }, [code]);

  const fetchRateRecursive = async (dateStr) => {
    try {
      const response = await fetch(`https://api.nbp.pl/api/exchangerates/rates/A/${code}/${dateStr}/?format=json`);
      
      if (response.ok) {
        return await response.json();
      } else {
        const prevDate = new Date(dateStr);
        prevDate.setDate(prevDate.getDate() - 1);
        const prevDateStr = prevDate.toISOString().split('T')[0];
        
        if (new Date() - prevDate > 1000 * 60 * 60 * 24 * 30) throw new Error("Nie znaleziono kursu w rozsądnym czasie");
        
        return await fetchRateRecursive(prevDateStr);
      }
    } catch (e) {
       const responseB = await fetch(`https://api.nbp.pl/api/exchangerates/rates/B/${code}/${dateStr}/?format=json`);
       if(responseB.ok) return await responseB.json();
       throw e;
    }
  };

  const handleCalculate = async (e) => {
    e.preventDefault();
    if (!amount || !selectedDate) return;

    try {
      const rateData = await fetchRateRecursive(selectedDate);
      
      const rate = rateData.rates[0].mid;
      const effectiveDate = rateData.rates[0].effectiveDate;
      
      const result = parseFloat(amount) * rate;
      setCalculatedValue(result.toFixed(2));
      setCalculationInfo(`Przeliczono po kursie ${rate} z dnia ${effectiveDate}`);
      
    } catch (err) {
      setCalculationInfo('Nie udało się pobrać kursu dla wybranej daty.');
    }
  };

  if (loading) return <p>Ładowanie...</p>;
  if (!currencyData) return <p>Nie znaleziono waluty.</p>;

  return (
    <div>
      <button onClick={() => navigate(-1)}>← Wróć</button>
      
      <h2>{currencyData.currency} ({currencyData.code})</h2>
      <p>Aktualny kurs: <strong>{currencyData.rates[0].mid} PLN</strong> (z dnia {currencyData.rates[0].effectiveDate})</p>

      <hr />
      
      <h3>Kalkulator historyczny</h3>
      <form onSubmit={handleCalculate} style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '300px' }}>
        <label>
          Kwota w {code}:
          <input 
            type="number" 
            step="0.01" 
            value={amount} 
            onChange={(e) => setAmount(e.target.value)} 
            required 
            placeholder="np. 100"
          />
        </label>
        
        <label>
          Data kursu:
          <input 
            type="date" 
            value={selectedDate} 
            onChange={(e) => setSelectedDate(e.target.value)} 
            required 
            max={new Date().toISOString().split('T')[0]}
          />
        </label>
        
        <button type="submit">Przelicz na PLN</button>
      </form>

      {calculatedValue && (
        <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#f0f0f0', borderRadius: '5px' }}>
          <h4>Wynik: {calculatedValue} PLN</h4>
          <small>{calculationInfo}</small>
        </div>
      )}
    </div>
  );
}