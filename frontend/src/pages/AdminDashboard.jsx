import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../api';
import { Package, ShoppingCart, Users, DollarSign, TrendingUp, Clock, AlertTriangle, ArrowRight } from 'lucide-react';

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.admin.dashboard().then(setData).catch(() => {});
  }, []);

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

  const cards = [
    { label: 'Total Produk', value: data?.totalProducts || 0, icon: Package, color: 'bg-green-500' },
    { label: 'Total Pesanan', value: data?.totalOrders || 0, icon: ShoppingCart, color: 'bg-blue-500' },
    { label: 'Pending', value: data?.pendingOrders || 0, icon: Clock, color: 'bg-yellow-500' },
    { label: 'Pendapatan', value: formatPrice(data?.totalRevenue || 0), icon: DollarSign, color: 'bg-primary-600' },
    { label: 'Pelanggan', value: data?.totalUsers || 0, icon: Users, color: 'bg-purple-500' },
    { label: 'Hari Ini', value: data?.todayOrders || 0, icon: TrendingUp, color: 'bg-market-500' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Admin</h1>
          <p className="text-gray-500">Selamat datang, {user.name}</p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/produk" className="btn-outline text-sm py-2 px-4">Kelola Produk</Link>
          <Link to="/admin/pesanan" className="btn-primary text-sm py-2 px-4">Kelola Pesanan</Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {cards.map(card => (
          <div key={card.label} className="card p-4">
            <div className={`w-10 h-10 ${card.color} rounded-lg flex items-center justify-center mb-3`}>
              <card.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            <p className="text-xs text-gray-500 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Pesanan Terbaru</h2>
          {data?.recentOrders?.length > 0 ? (
            <div className="space-y-3">
              {data.recentOrders.slice(0, 5).map(order => (
                <div key={order.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-xs font-mono font-medium text-gray-900">{order.order_number}</p>
                    <p className="text-xs text-gray-500">{order.customer_name} &middot; {formatPrice(order.total)}</p>
                  </div>
                  <span className={statusColors[order.order_status] || 'badge-yellow'}>{order.order_status}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-4">Belum ada pesanan</p>
          )}
          <Link to="/admin/pesanan" className="text-sm text-primary-600 font-medium flex items-center gap-1 mt-4">
            Lihat Semua <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Status Pesanan</h2>
          {data?.orderByStatus?.length > 0 ? (
            <div className="space-y-3">
              {data.orderByStatus.map(s => (
                <div key={s.status} className="flex items-center justify-between py-2">
                  <span className="text-sm text-gray-600 capitalize">{s.status}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 bg-gray-100 rounded-full h-2">
                      <div className="bg-primary-500 h-2 rounded-full" style={{ width: `${(s.count / data.totalOrders) * 100}%` }} />
                    </div>
                    <span className="text-sm font-bold text-gray-900 w-8 text-right">{s.count}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-4">Belum ada data</p>
          )}
        </div>
      </div>

      <div className="mt-6 card p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Info</h2>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <span className="text-green-500">&bull;</span>
            <span>Low stock: {data?.lowStock || 0} produk</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <span className="text-blue-500">&bull;</span>
            <span>Pesanan hari ini: {data?.todayOrders || 0}</span>
          </div>
          <Link to="/admin/pengaturan" className="flex items-center gap-2 text-market-600 hover:text-market-700">
            <AlertTriangle className="w-4 h-4" />
            <span>Atur MOQ & Cut-off time</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
