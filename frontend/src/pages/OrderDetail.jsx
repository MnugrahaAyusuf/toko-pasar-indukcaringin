import { useState, useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../api';
import { ArrowLeft, Package, Clock, CreditCard, MapPin, MessageSquare } from 'lucide-react';

export default function OrderDetail() {
  const { id } = useParams();
  const { user, loading } = useAuth();
  const [order, setOrder] = useState(null);
  const [loadingOrder, setLoadingOrder] = useState(true);

  useEffect(() => {
    if (user) {
      api.orders.get(id)
        .then(setOrder)
        .catch(() => setOrder(null))
        .finally(() => setLoadingOrder(false));
    }
  }, [user, id]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" />;

  const formatPrice = (p) => `Rp ${(p || 0).toLocaleString('id-ID')}`;

  if (loadingOrder) return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-1/3" />
        <div className="h-40 bg-gray-200 rounded" />
      </div>
    </div>
  );

  if (!order) return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center">
      <Package className="w-16 h-16 text-gray-200 mx-auto mb-4" />
      <h2 className="text-xl font-bold text-gray-900 mb-2">Pesanan Tidak Ditemukan</h2>
      <Link to="/pesanan" className="text-primary-600 font-medium">Kembali ke daftar pesanan</Link>
    </div>
  );

  const statusColors = {
    'menunggu': 'badge-yellow',
    'diproses': 'badge-blue',
    'dikirim': 'badge-green',
    'selesai': 'badge-green',
    'dibatalkan': 'badge-red',
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/pesanan" className="p-2 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Detail Pesanan</h1>
          <p className="text-sm text-gray-500 font-mono">{order.order_number}</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="card p-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-500 mb-1">Status Pesanan</p>
              <span className={statusColors[order.order_status] || 'badge-yellow'}>
                {order.order_status}
              </span>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Status Pembayaran</p>
              <span className={order.payment_status === 'paid' ? 'badge-green' : 'badge-yellow'}>
                {order.payment_status === 'paid' ? 'Lunas' : 'Pending'}
              </span>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Tanggal</p>
              <p className="text-sm font-medium text-gray-900">
                {new Date(order.created_at).toLocaleDateString('id-ID', {
                  year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                })}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Metode Pembayaran</p>
              <p className="text-sm font-medium text-gray-900 capitalize">{order.payment_method || 'Transfer'}</p>
            </div>
            {order.delivery_slot && (
              <div>
                <p className="text-xs text-gray-500 mb-1">Slot Pengiriman</p>
                <p className="text-sm font-medium text-gray-900">
                  {order.delivery_slot === 'subuh' ? 'Subuh (03.00-06.00)' : 'Pagi (06.00-10.00)'}
                </p>
              </div>
            )}
            {order.substitution_option && (
              <div>
                <p className="text-xs text-gray-500 mb-1">Opsi Substitusi</p>
                <p className="text-sm font-medium text-gray-900">
                  {order.substitution_option === 'wa' ? 'Hubungi WA' :
                   order.substitution_option === 'replace' ? 'Ganti grade serupa' : 'Refund'}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Item Pesanan</h2>
          <div className="divide-y divide-gray-100">
            {order.items?.map(item => (
              <div key={item.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">{item.product_name}</p>
                  <p className="text-xs text-gray-500">{item.qty} x {item.unit} @ {formatPrice(item.price)}</p>
                </div>
                <span className="font-semibold text-gray-900">{formatPrice(item.subtotal)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-100 pt-4 mt-2">
            <div className="flex justify-between">
              <span className="font-bold text-gray-900">Total</span>
              <span className="text-xl font-bold text-primary-700">{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        {order.notes && (
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-2">Catatan</h3>
            <p className="text-sm text-gray-600">{order.notes}</p>
          </div>
        )}

        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <p className="text-sm font-medium text-yellow-800 flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            Butuh bantuan?
          </p>
          <p className="text-xs text-yellow-700 mt-1">
            Hubungi kami via WhatsApp 0812-3456-7890 untuk perubahan pesanan atau informasi pengiriman.
          </p>
        </div>
      </div>
    </div>
  );
}
