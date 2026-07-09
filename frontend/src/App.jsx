import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import AdminDashboard from './pages/AdminDashboard';
import AdminProducts from './pages/AdminProducts';
import AdminOrders from './pages/AdminOrders';
import Users from './pages/AdminUsers';
import AdminSettings from './pages/AdminSettings';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/katalog" element={<Catalog />} />
          <Route path="/katalog/:category" element={<Catalog />} />
          <Route path="/keranjang" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/login" element={<Login />} />
          <Route path="/daftar" element={<Register />} />
          <Route path="/profil" element={<Profile />} />
          <Route path="/pesanan" element={<Orders />} />
          <Route path="/pesanan/:id" element={<OrderDetail />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/produk" element={<AdminProducts />} />
          <Route path="/admin/pesanan" element={<AdminOrders />} />
          <Route path="/admin/pengguna" element={<Users />} />
          <Route path="/admin/pengaturan" element={<AdminSettings />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
