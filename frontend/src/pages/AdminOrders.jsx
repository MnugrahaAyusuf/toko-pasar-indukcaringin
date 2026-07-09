import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../api';
import { Package, Search, Eye, Clock, CheckCircle, XCircle, Truck, MessageSquare } from 'lucide-react';

export default function AdminOrders() {
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState(null);
  const [filter, setFilter] = useState('all');

  const loadOrders = async () => {
    setLoadingOrders(true);
    try {
      const data = await api.orders.list();
      setOrders(data);
    } catch (e) {}
    setLoadingOrders(false);
  };

  useEffect(() => { loadOrders(); }, []);

  if (loading) return null;
  if (!user || user.role !== 'admin') return <Navigate to="/" />;

  const formatPrice = (p) => `Rp ${(p || 0).toLocaleString('id-ID')}`;

  const statusColors = {
    'menunggu': 'badge-yellow',
    'diproses': 'badge-blue',
    'dikirim': 'badge-green',
    'selesai': 'badge-green',
    'dibatalkan': 'badge-red',
  };

  const filtered = orders.filter(o => {
    if (filter !== 'all' && o.order_status !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return o.order_number?.toLowerCase().includes(q) || o.customer_name?.toLowerCase().includes(q);
    }
    return true;
  });

  const updateStatus = async (id, status) => {
    try {
      await api.orders.updateStatus(id, { order_status: status });
      loadOrders();
      if (detail?.id === id) setDetail({...detail, order_status: status});
    } catch (e) { alert('Error: ' + e.message); }
  };

  const updatePayment = async (id, status) => {
    try {
      await api.orders.updateStatus(id, { payment_status: status });
      loadOrders();
      if (detail?.id === id) setDetail({...detail, payment_status: status});
    } catch (e) { alert('Error: ' + e.message); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kelola Pesanan</h1>
          <p className="text-gray-500 text-sm">{orders.length} total pesanan</p>
        </div>
        <button onClick={loadOrders} className="text-sm text-primary-600 font-medium">Refresh</button>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {['all', 'menunggu', 'diproses', 'dikirim', 'selesai', 'dibatalkan'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filter === s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}>
            {s === 'all' ? 'Semua' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="relative mb-6">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input type="text" placeholder="Cari pesanan..." value={search}
          onChange={e => setSearch(e.target.value)} className="input-field pl-10" />
      </div>

      {detail && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setDetail(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900">Detail Pesanan</h3>
              <button onClick={() => setDetail(null)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm font-mono font-bold text-gray-900 mb-1">{detail.order_number}</p>
            <p className="text-xs text-gray-500 mb-4">{detail.customer_name} &middot; {detail.customer_phone || '-'}</p>

            <div className="space-y-3 mb-4">
              {detail.items?.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-600">{item.product_name} x{item.qty}</span>
                  <span className="font-medium">{formatPrice(item.subtotal)}</span>
                </div>
              ))}
            </div>

            <div className="border-t pt-3 mb-4">
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span className="text-primary-700">{formatPrice(detail.total)}</span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 mb-1">Status Pesanan</p>
                <div className="flex gap-2">
                  {['menunggu', 'diproses', 'dikirim', 'selesai', 'dibatalkan'].map(s => (
                    <button key={s} onClick={() => updateStatus(detail.id, s)}
                      className={`text-xs px-3 py-1.5 rounded-full font-medium ${
                        detail.order_status === s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Status Pembayaran</p>
                <div className="flex gap-2">
                  <button onClick={() => updatePayment(detail.id, 'pending')}
                    className={`text-xs px-3 py-1.5 rounded-full font-medium ${
                      detail.payment_status === 'pending' ? 'bg-yellow-500 text-white' : 'bg-gray-100 text-gray-600'
                    }`}>Pending</button>
                  <button onClick={() => updatePayment(detail.id, 'paid')}
                    className={`text-xs px-3 py-1.5 rounded-full font-medium ${
                      detail.payment_status === 'paid' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600'
                    }`}>Lunas</button>
                </div>
              </div>
              {detail.notes && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">Catatan</p>
                  <p className="text-sm text-gray-700">{detail.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {loadingOrders ? (
        <div className="space-y-3">
          {[1,2,3,4].map(i => <div key={i} className="card p-4 animate-pulse"><div className="h-5 bg-gray-200 rounded w-1/3" /></div>)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-12 h-12 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500">Tidak ada pesanan</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(order => (
            <div key={order.id} className="card p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-mono font-bold text-gray-900">{order.order_number}</span>
                    <span className={statusColors[order.order_status] || 'badge-yellow'}>{order.order_status}</span>
                    <span className={order.payment_status === 'paid' ? 'badge-green' : 'badge-yellow'}>
                      {order.payment_status === 'paid' ? 'Lunas' : 'Pending'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    {order.customer_name} &middot; {new Date(order.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold text-primary-700">{formatPrice(order.total)}</span>
                  <button onClick={() => setDetail(order)}
                    className="p-2 bg-primary-50 text-primary-600 rounded-lg hover:bg-primary-100">
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
