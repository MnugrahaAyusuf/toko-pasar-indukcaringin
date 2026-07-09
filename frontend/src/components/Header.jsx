import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { ShoppingCart, Menu, X, User, Package, LogOut, Settings, LayoutDashboard, ChevronDown } from 'lucide-react';

export default function Header() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setProfileOpen(false);
  };

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-gray-900">Pasar<span className="text-primary-600">Maya</span></span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors">Beranda</Link>
            <Link to="/katalog" className="text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors">Katalog</Link>
            <Link to="/pesanan" className="text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors">Pesanan</Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link to="/keranjang" className="relative p-2 text-gray-600 hover:text-primary-600 transition-colors">
              <ShoppingCart className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-market-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {totalItems}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 p-2 text-gray-600 hover:text-primary-600 transition-colors"
                >
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-primary-600" />
                  </div>
                  <span className="hidden sm:block text-sm font-medium">{user.name?.split(' ')[0]}</span>
                  <ChevronDown className="w-3 h-3" />
                </button>

                {profileOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-20">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-sm font-semibold">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                      <Link to="/profil" onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                        <User className="w-4 h-4" /> Profil
                      </Link>
                      <Link to="/pesanan" onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                        <Package className="w-4 h-4" /> Pesanan Saya
                      </Link>
                      {user.role === 'admin' && (
                        <>
                          <div className="border-t border-gray-100 my-1" />
                          <Link to="/admin" onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-market-600 hover:bg-orange-50">
                            <LayoutDashboard className="w-4 h-4" /> Dashboard Admin
                          </Link>
                          <Link to="/admin/produk" onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-market-600 hover:bg-orange-50">
                            <Package className="w-4 h-4" /> Kelola Produk
                          </Link>
                          <Link to="/admin/pesanan" onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-market-600 hover:bg-orange-50">
                            <Settings className="w-4 h-4" /> Kelola Pesanan
                          </Link>
                          <Link to="/admin/pengaturan" onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-market-600 hover:bg-orange-50">
                            <Settings className="w-4 h-4" /> Pengaturan
                          </Link>
                        </>
                      )}
                      <div className="border-t border-gray-100 my-1" />
                      <button onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 w-full">
                        <LogOut className="w-4 h-4" /> Keluar
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn-primary text-sm py-2 px-4">
                Masuk
              </Link>
            )}

            <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 py-4 space-y-2">
            <Link to="/" onClick={() => setMenuOpen(false)}
              className="block px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg">Beranda</Link>
            <Link to="/katalog" onClick={() => setMenuOpen(false)}
              className="block px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg">Katalog</Link>
            <Link to="/pesanan" onClick={() => setMenuOpen(false)}
              className="block px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg">Pesanan Saya</Link>
            {user?.role === 'admin' && (
              <>
                <div className="border-t border-gray-100 my-2" />
                <Link to="/admin" onClick={() => setMenuOpen(false)}
                  className="block px-4 py-2 text-sm font-medium text-market-600 hover:bg-orange-50 rounded-lg">Dashboard Admin</Link>
                <Link to="/admin/produk" onClick={() => setMenuOpen(false)}
                  className="block px-4 py-2 text-sm font-medium text-market-600 hover:bg-orange-50 rounded-lg">Kelola Produk</Link>
                <Link to="/admin/pesanan" onClick={() => setMenuOpen(false)}
                  className="block px-4 py-2 text-sm font-medium text-market-600 hover:bg-orange-50 rounded-lg">Kelola Pesanan</Link>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
