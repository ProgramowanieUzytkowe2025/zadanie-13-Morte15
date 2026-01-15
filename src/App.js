import { Routes, Route, Link, Outlet } from 'react-router-dom';
import './App.css';
import GoldPrice from './pages/GoldPrice';
import ExchangeTable from './pages/ExchangeTable';
import CurrencyDetails from './pages/CurrencyDetails';

function Layout() {
  return (
    <div>
      <nav style={{ padding: '1rem', borderBottom: '1px solid #ccc', marginBottom: '1rem' }}>
        <Link to="/tabela-kursowa" style={{ marginRight: '10px' }}>Tabela kursowa</Link>
        <Link to="/cena-zlota" style={{ marginRight: '10px' }}>Cena złota</Link>
      </nav>
      <div style={{ padding: '0 1rem' }}>
        <Outlet />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<h3>Wybierz opcję z menu</h3>} />
        
        <Route path="tabela-kursowa" element={<ExchangeTable />} />
        <Route path="tabela-kursowa/:code" element={<CurrencyDetails />} />
        <Route path="cena-zlota" element={<GoldPrice />} />
      </Route>
    </Routes>
  );
}