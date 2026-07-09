import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { Minus, Plus, Trash2, ShoppingBag, AlertCircle, ArrowLeft, Percent } from 'lucide-react';

export default function Cart() {
  const { items, updateQty, removeItem, subtotal, clearCart, hasWholesale } = useCart();
  const { user } = useAuth();

  const formatPrice = (p) => `Rp ${(p || 0).toLocaleString('id-ID')}`;

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-16 h-16 text-gray-200 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Keranjang Belanja Kosong</h2>
        <p className="text-gray-500 mb-6">Tambahkan produk dari katalog untuk memulai belanja</p>
        <Link to="/katalog" className="btn-primary inline-flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Mulai Belanja
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Keranjang Belanja</h1>
        <button onClick={clearCart} className="text-sm text-red-500 hover:text-red-600 font-medium">
          Hapus Semua
        </button>
      </div>

      {hasWholesale && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 flex items-center gap-3">
          <Percent className="w-5 h-5 text-green-600" />
          <p className="text-sm text-green-700 font-medium">Diskon grosir telah diterapkan pada beberapa item!</p>
        </div>
      )}

      <div className="space-y-3">
        {items.map(item => {
          const useWholesale = item.wholesale_price && item.qty >= (item.wholesale_qty || 10);
          return (
            <div key={item.product_id} className="card p-4">
              <div className="flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 text-sm">{item.name}</h3>
                  <p className="text-xs text-gray-500">per {item.unit}</p>
                  <div className="mt-1">
                    <span className="text-lg font-bold text-primary-700">{formatPrice(item.price)}</span>
                    {useWholesale && (
                      <span className="ml-2 text-xs bg-market-100 text-market-700 px-2 py-0.5 rounded-full font-medium">
                        Harga Grosir
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-gray-200 rounded-lg">
                    <button onClick={() => updateQty(item.product_id, item.qty - 1)}
                      className="p-2 hover:bg-gray-50 transition-colors rounded-l-lg">
                      <Minus className="w-4 h-4 text-gray-500" />
                    </button>
                    <span className="px-4 py-2 font-semibold text-sm min-w-[3rem] text-center">{item.qty}</span>
                    <button onClick={() => updateQty(item.product_id, item.qty + 1)}
                      className="p-2 hover:bg-gray-50 transition-colors rounded-r-lg">
                      <Plus className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                  <div className="text-right min-w-[80px]">
                    <p className="font-bold text-gray-900">{formatPrice(item.price * item.qty)}</p>
                  </div>
                  <button onClick={() => removeItem(item.product_id)}
                    className="p-2 text-gray-300 hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {item.wholesale_price && item.qty < (item.wholesale_qty || 10) && (
                <p className="text-xs text-market-600 mt-2 ml-1">
                  Beli {item.wholesale_qty - item.qty} lagi untuk harga grosir ({formatPrice(item.wholesale_price)}/{item.unit})
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="card p-6 mt-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-gray-600">Subtotal</span>
          <span className="text-xl font-bold text-gray-900">{formatPrice(subtotal)}</span>
        </div>
        {subtotal < 300000 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-yellow-700">
              Minimum pesanan Rp 300.000. Tambah Rp {(300000 - subtotal).toLocaleString('id-ID')} lagi.
            </p>
          </div>
        )}
        <Link
          to={user ? "/checkout" : "/login"}
          className={`btn-primary w-full flex items-center justify-center gap-2 ${
            subtotal < 300000 ? 'opacity-50 pointer-events-none' : ''
          }`}
        >
          Lanjut ke Checkout
        </Link>
      </div>
    </div>
  );
}
