import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../api';
import { Users, Search, Shield, Store, Calendar } from 'lucide-react';

export default function AdminUsers() {
  const { user, loading } = useAuth();
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.admin.users()
      .then(setUsers)
      .catch(() => {})
      .finally(() => setLoadingUsers(false));
  }, []);

  if (loading) return null;
  if (!user || user.role !== 'admin') return <Navigate to="/" />;

  const filtered = users.filter(u =>
    !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pengguna</h1>
        <p className="text-gray-500 text-sm">{users.length} pengguna terdaftar</p>
      </div>

      <div className="relative mb-6">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input type="text" placeholder="Cari pengguna..." value={search}
          onChange={e => setSearch(e.target.value)} className="input-field pl-10" />
      </div>

      {loadingUsers ? (
        <div className="space-y-3">
          {[1,2,3].map(i => (
            <div key={i} className="card p-4 animate-pulse">
              <div className="h-5 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(u => (
            <div key={u.id} className="card p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-50 rounded-full flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-gray-900">{u.name}
                      {u.role === 'admin' && <Shield className="w-3 h-3 text-market-500 inline ml-1" />}
                    </p>
                    <p className="text-xs text-gray-500">{u.email}</p>
                    {u.store_name && (
                      <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                        <Store className="w-3 h-3" /> {u.store_name}
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <span className={u.role === 'admin' ? 'badge-market' : 'badge-green'}>
                    {u.role === 'admin' ? 'Admin' : 'Customer'}
                  </span>
                  {u.deposit > 0 && (
                    <p className="text-xs text-gray-500 mt-1">Deposit: Rp {u.deposit.toLocaleString('id-ID')}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
