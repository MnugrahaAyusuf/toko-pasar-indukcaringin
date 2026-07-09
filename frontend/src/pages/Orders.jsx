import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../api';
import { Package, Clock, Eye, AlertCircle } from 'lucide-react';

export default function Orders() {
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    if (user) {
      api.orders.list()
        .then(setOrders)
        .catch(() => {})
        .finally(() => setLoadingOrders(false));
    }
  }, [user]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" />;

  const formatPrice = (p) => `Rp ${(p || 0).toLocaleString('id-ID')}`;

  const statusColors = {
    'menunggu': 'badge-yellow',
    'diproses': 'badge-blue',
    'dikirim': 'badge-green',
    'selesai': 'badge-green',
    'dibatalkan': 'badge-red',
  };

  const paymentStatusColors = {
    'pending': 'badge-yellow',
    'paid': 'badge-green',
    'failed': 'badge-red',
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Pesanan Saya</h1>

      {loadingOrders ? (
        <div className="space-y-4">
          {[1,2,3].map(i => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="h-5 bg-gray-200 rounded w-1/3 mb-3" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-16 h-16 text-gray-200 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-500 mb-2">Belum ada pesanan</h3>
          <p className="text-sm text-gray-400 mb-6">Mulai belanja kebutuhan dapur Anda</p>
          <Link to="/katalog" className="btn-primary inline-flex items-center gap-2">
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <Link key={order.id} to={`/pesanan/${order.id}`} className="card p-6 block hover:border-primary-200">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm font-mono font-bold text-gray-900">{order.order_number}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                    <Clock className="w-3 h-3" />
                    {new Date(order.created_at).toLocaleDateString('id-ID', {
                      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={statusColors[order.order_status] || 'badge-yellow'}>
                    {order.order_status}
                  </span>
                  <span className={paymentStatusColors[order.payment_status] || 'badge-yellow'}>
                    {order.payment_status === 'paid' ? 'Lunas' : order.payment_status || 'Pending'}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-primary-700">{formatPrice(order.total)}</span>
                <span className="text-sm text-primary-600 flex items-center gap-1">
                  Detail <Eye className="w-3 h-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
