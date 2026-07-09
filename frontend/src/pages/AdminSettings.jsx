import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../api';
import { Settings, Save, Clock, DollarSign, AlertCircle } from 'lucide-react';

export default function AdminSettings() {
  const { user, loading } = useAuth();
  const [settings, setSettings] = useState({ moq: '300000', cutoff_time: '21:00' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.admin.settings().then(setSettings).catch(() => {});
  }, []);

  if (loading) return null;
  if (!user || user.role !== 'admin') return <Navigate to="/" />;

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.admin.updateSettings(settings);
      setMessage('Pengaturan berhasil disimpan');
    } catch (e) {
      setMessage('Error: ' + e.message);
    }
    setSaving(false);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pengaturan</h1>
        <p className="text-gray-500 text-sm">Atur minimum order dan cut-off pemesanan</p>
      </div>

      <div className="card p-6 space-y-6">
        {message && (
          <div className={`rounded-lg p-3 text-sm flex items-center gap-2 ${
            message.startsWith('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
          }`}>
            <AlertCircle className="w-4 h-4" />
            {message}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-primary-600" />
            Minimum Order (MOQ)
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">Rp</span>
            <input type="number" value={settings.moq}
              onChange={e => setSettings({...settings, moq: e.target.value})}
              className="input-field pl-10" />
          </div>
          <p className="text-xs text-gray-500 mt-1">Minimum total belanja agar bisa checkout</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary-600" />
            Waktu Cut-Off
          </label>
          <input type="time" value={settings.cutoff_time}
            onChange={e => setSettings({...settings, cutoff_time: e.target.value})}
            className="input-field" />
          <p className="text-xs text-gray-500 mt-1">Pemesanan di atas jam ini akan diproses untuk hari berikutnya</p>
        </div>

        <button onClick={handleSave} disabled={saving}
          className="btn-primary w-full flex items-center justify-center gap-2">
          <Save className="w-4 h-4" />
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </div>
    </div>
  );
}
