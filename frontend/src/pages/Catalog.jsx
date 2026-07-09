import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import ProductCard from '../components/ProductCard';
import { Search, SlidersHorizontal, X, Clock, AlertCircle } from 'lucide-react';

export default function Catalog() {
  const { category } = useParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cutoff, setCutoff] = useState(null);
  const [search, setSearch] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);

  useEffect(() => {
    api.categories.list().then(setCategories).catch(() => {});
    api.cutoff.status().then(setCutoff).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    api.products.list(category)
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category]);

  const filtered = products.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase())
  );

  const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {category ? categories.find(c => c.slug === category)?.name || 'Katalog' : 'Semua Produk'}
          </h1>
          {cutoff && (
            <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
              <Clock className="w-3.5 h-3.5" />
              Harga berlaku hingga hari ini pukul {cutoff.cutoff_time} WIB
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:flex-none">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Cari produk..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-10 text-sm"
            />
          </div>
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className={`p-3 rounded-lg border transition-colors ${filterOpen ? 'bg-primary-50 border-primary-300' : 'border-gray-200 hover:bg-gray-50'}`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {filterOpen && (
        <div className="card p-4 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm">Filter Kategori</h3>
            <button onClick={() => setFilterOpen(false)}><X className="w-4 h-4 text-gray-400" /></button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/katalog"
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                !category ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}>
              Semua
            </Link>
            {categories.map(cat => (
              <Link key={cat.id} to={`/katalog/${cat.slug}`}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  category === cat.slug ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}>
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid md:grid-cols-4 gap-4">
          {[1,2,3,4,5,6,7,8].map(i => (
            <div key={i} className="card p-4 animate-pulse">
              <div className="flex gap-3">
                <div className="w-12 h-12 bg-gray-200 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-5 bg-gray-200 rounded w-1/3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-500 mb-2">Produk tidak ditemukan</h3>
          <p className="text-sm text-gray-400">Coba kata kunci lain atau filter kategori berbeda</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-4 gap-4">
          {filtered.map(p => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
