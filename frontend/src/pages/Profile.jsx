import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Phone, Store, Shield, Package } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';

export default function Profile() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" />;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Profil Saya</h1>

      <div className="card p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
            <User className="w-8 h-8 text-primary-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">{user.name}</h2>
            <span className="badge-green">{user.role === 'admin' ? 'Admin' : 'Pelanggan Grosir'}</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3 text-sm">
            <Mail className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">{user.email}</span>
          </div>
          {user.phone && (
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">{user.phone}</span>
            </div>
          )}
          {user.store_name && (
            <div className="flex items-center gap-3 text-sm">
              <Store className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">{user.store_name}</span>
            </div>
          )}
          <div className="flex items-center gap-3 text-sm">
            <Shield className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">Bergabung sejak {new Date().toLocaleDateString('id-ID')}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Link to="/pesanan" className="card p-6 text-center hover:border-primary-200">
          <Package className="w-8 h-8 text-primary-600 mx-auto mb-2" />
          <p className="font-semibold text-sm">Pesanan Saya</p>
        </Link>
        <Link to="/katalog" className="card p-6 text-center hover:border-primary-200">
          <Store className="w-8 h-8 text-primary-600 mx-auto mb-2" />
          <p className="font-semibold text-sm">Belanja Lagi</p>
        </Link>
      </div>
    </div>
  );
}
