import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import ProductCard from '../components/ProductCard';
import { Package, Truck, Clock, ShieldCheck, ArrowRight, ShoppingCart, Leaf, ChefHat } from 'lucide-react';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [cutoff, setCutoff] = useState(null);
  const { user } = useAuth();
  const { totalItems } = useCart();

  useEffect(() => {
    api.categories.list().then(setCategories).catch(() => {});
    api.products.list().then(setProducts).catch(() => {});
    api.cutoff.status().then(setCutoff).catch(() => {});
  }, []);

  const featured = products.slice(0, 8);

  return (
    <div>
      <section className="bg-gradient-to-br from-primary-700 via-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm mb-6">
                <Clock className="w-4 h-4" />
                <span>{cutoff ? (cutoff.is_closed ? 'Pemesanan Ditutup' : 'Pemesanan Dibuka') : 'Loading...'}</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mb-4">
                Supplier Sayur & Bumbu<br />
                <span className="text-primary-200">Pasar Induk</span>
              </h1>
              <p className="text-primary-100 text-lg mb-8 leading-relaxed">
                Harga grosir termutakhir setiap hari. Pesan sebelum jam 21.00, terima sebelum subuh.
                Khusus untuk bisnis kuliner Anda.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/katalog" className="inline-flex items-center gap-2 bg-white text-primary-700 px-6 py-3 rounded-lg font-semibold hover:bg-primary-50 transition-all active:scale-95">
                  Lihat Katalog <ArrowRight className="w-4 h-4" />
                </Link>
                {!user && (
                  <Link to="/daftar" className="inline-flex items-center gap-2 border-2 border-white/30 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/10 transition-all">
                    Daftar Grosir
                  </Link>
                )}
              </div>
            </div>
            <div className="hidden md:flex justify-center">
              <div className="relative">
                <div className="w-64 h-64 bg-primary-500 rounded-full blur-3xl opacity-30 absolute -top-10 -right-10" />
                <div className="relative grid grid-cols-2 gap-4">
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center">
                    <Leaf className="w-8 h-8 mx-auto mb-2 text-primary-200" />
                    <div className="text-2xl font-bold">30+</div>
                    <div className="text-xs text-primary-200">Produk Segar</div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center mt-6">
                    <ChefHat className="w-8 h-8 mx-auto mb-2 text-primary-200" />
                    <div className="text-2xl font-bold">B2B</div>
                    <div className="text-xs text-primary-200">Grosir & Horeka</div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center -mt-4">
                    <Truck className="w-8 h-8 mx-auto mb-2 text-primary-200" />
                    <div className="text-2xl font-bold">Subuh</div>
                    <div className="text-xs text-primary-200">Pengiriman 03.00</div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center mt-4">
                    <ShieldCheck className="w-8 h-8 mx-auto mb-2 text-primary-200" />
                    <div className="text-2xl font-bold">100%</div>
                    <div className="text-xs text-primary-200">Garansi Segar</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {cutoff && (
        <div className={`${cutoff.is_closed ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'} border-b`}>
          <div className="max-w-7xl mx-auto px-4 py-3 text-center text-sm font-medium">
            <Clock className="w-4 h-4 inline mr-1" />
            {cutoff.message}
          </div>
        </div>
      )}

      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Kategori Produk</h2>
            <p className="text-gray-500 mt-1">Pilih berdasarkan kebutuhan dapur Anda</p>
          </div>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {categories.map(cat => (
            <Link key={cat.id} to={`/katalog/${cat.slug}`}
              className="card p-4 text-center hover:border-primary-200 hover:shadow-md transition-all group">
              <div className="w-10 h-10 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:bg-primary-100 transition-colors">
                <Package className="w-5 h-5 text-primary-600" />
              </div>
              <span className="text-xs font-medium text-gray-700">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Produk Pilihan</h2>
              <p className="text-gray-500 mt-1">Harga berlaku hingga pukul 21.00 WIB</p>
            </div>
            <Link to="/katalog" className="text-primary-600 font-medium text-sm flex items-center gap-1 hover:text-primary-700">
              Lihat Semua <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid md:grid-cols-4 gap-4">
            {featured.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="card p-6 text-center">
            <div className="w-12 h-12 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-6 h-6 text-primary-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Cut-Off 21.00 WIB</h3>
            <p className="text-sm text-gray-500">Pemesanan sebelum jam 9 malam untuk pengiriman esok subuh</p>
          </div>
          <div className="card p-6 text-center">
            <div className="w-12 h-12 bg-market-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Truck className="w-6 h-6 text-market-500" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Pengiriman Subuh</h3>
            <p className="text-sm text-gray-500">Slot khusus 03.00-06.00 WIB untuk restoran dan hotel</p>
          </div>
          <div className="card p-6 text-center">
            <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Harga Transparan</h3>
            <p className="text-sm text-gray-500">Update harga harian sesuai Pasar Induk. Diskon grosir otomatis.</p>
          </div>
        </div>
      </section>

      {user && totalItems > 0 && (
        <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-8 md:bottom-8 z-40">
          <Link to="/keranjang"
            className="flex items-center justify-center gap-3 bg-primary-600 text-white px-6 py-3 rounded-full shadow-lg hover:bg-primary-700 transition-all active:scale-95">
            <ShoppingCart className="w-5 h-5" />
            <span className="font-semibold">{totalItems} item &middot; Lanjut ke Keranjang</span>
          </Link>
        </div>
      )}
    </div>
  );
}
