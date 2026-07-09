import { useState } from 'react';
import { useCart } from '../contexts/CartContext';
import { ShoppingCart, Check, Plus, Leaf, Apple, Carrot, Flame, Salad, ChefHat, Package } from 'lucide-react';

const iconMap = {
  leaf: Leaf, apple: Apple, carrot: Carrot, flame: Flame, salad: Salad, spice: ChefHat
};

export default function ProductCard({ product }) {
  const { addItem, items } = useCart();
  const [added, setAdded] = useState(false);
  const cartItem = items.find(i => i.product_id === product.id);

  const Icon = iconMap[product.category_slug] || Package;

  const handleAdd = () => {
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const formatPrice = (p) => `Rp ${(p || 0).toLocaleString('id-ID')}`;

  return (
    <div className="card p-4 group">
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
          {product.image ? (
            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-primary-50 flex items-center justify-center group-hover:bg-primary-100 transition-colors">
              <Icon className="w-6 h-6 text-primary-600" />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 text-sm truncate">{product.name}</h3>
          <p className="text-xs text-gray-500 capitalize">{product.category_name} &middot; per {product.unit}</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-lg font-bold text-primary-700">{formatPrice(product.price)}</span>
            {product.wholesale_price && (
              <span className="text-xs text-market-500 font-medium">
                Grosir {product.wholesale_qty}+: {formatPrice(product.wholesale_price)}
              </span>
            )}
          </div>
          <div className="mt-1 flex items-center gap-2">
            <span className={`text-xs font-medium ${
              product.stock_status === 'tersedia' ? 'text-green-600' :
              product.stock_status === 'terbatas' ? 'text-yellow-600' : 'text-red-600'
            }`}>
              {product.stock_status === 'tersedia' ? 'Tersedia' :
               product.stock_status === 'terbatas' ? 'Terbatas' : 'Kosong'}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-center gap-1">
          {cartItem ? (
            <div className="flex items-center gap-1">
              <span className="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded-full">
                {cartItem.qty}
              </span>
            </div>
          ) : null}
          <button
            onClick={handleAdd}
            disabled={product.stock_status === 'kosong'}
            className={`p-2 rounded-lg transition-all ${
              added ? 'bg-green-500 text-white scale-110' :
              'bg-primary-50 text-primary-600 hover:bg-primary-100 hover:text-primary-700'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {added ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
