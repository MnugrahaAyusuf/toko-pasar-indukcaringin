import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../api';
import { Plus, Search, Upload, Edit3, Save, X, RefreshCw, History, AlertCircle, Trash2, Check, Package, RotateCcw, Image as ImageIcon } from 'lucide-react';

export default function AdminProducts() {
  const { user, loading } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [search, setSearch] = useState('');
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});
  const [history, setHistory] = useState(null);
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkData, setBulkData] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [newProduct, setNewProduct] = useState({
    category_id: '', name: '', slug: '', price: '', wholesale_qty: '10', wholesale_price: '', unit: 'kg', stock_status: 'tersedia', image: ''
  });
  const [newImage, setNewImage] = useState(null);
  const [editImage, setEditImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const showMsg = (msg, type = 'success') => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => setMessage(''), 4000);
  };

  const loadData = async () => {
    setLoadingData(true);
    try {
      const [prods, cats] = await Promise.all([
        api.products.adminList(),
        api.categories.list()
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (e) { showMsg('Gagal memuat data: ' + e.message, 'error'); }
    setLoadingData(false);
  };

  useEffect(() => { loadData(); }, []);

  if (loading) return null;
  if (!user || user.role !== 'admin') return <Navigate to="/" />;

  const formatPrice = (p) => `Rp ${(p || 0).toLocaleString('id-ID')}`;
  const filtered = products.filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()));
  const activeProducts = filtered.filter(p => p.is_active);
  const inactiveProducts = filtered.filter(p => !p.is_active);

  const startEdit = (p) => {
    setEditId(p.id);
    setEditData({ price: p.price, wholesale_price: p.wholesale_price, stock_status: p.stock_status, image: p.image || '' });
  };

  const saveEdit = async () => {
    setSaving(true);
    try {
      await api.products.update(editId, editData);
      if (editImage) {
        await api.products.uploadImage(editId, editImage);
        setEditImage(null);
      }
      setEditId(null);
      loadData();
      showMsg('Produk berhasil diperbarui');
    } catch (e) { showMsg('Gagal memperbarui: ' + e.message, 'error'); }
    setSaving(false);
  };

  const toggleBulk = () => {
    setBulkMode(!bulkMode);
    if (!bulkMode) setBulkData({});
  };

  const bulkPriceChange = (pid, val) => {
    setBulkData(prev => ({ ...prev, [pid]: { ...prev[pid], price: Number(val) } }));
  };

  const bulkWPriceChange = (pid, val) => {
    setBulkData(prev => ({ ...prev, [pid]: { ...prev[pid], wholesale_price: val ? Number(val) : null } }));
  };

  const applyBulk = async () => {
    setSaving(true);
    const updates = Object.entries(bulkData).map(([id, d]) => ({
      id: Number(id), price: d.price, wholesale_price: d.wholesale_price, stock_status: 'tersedia'
    }));
    try {
      await api.products.bulkUpdate(updates);
      showMsg(`${updates.length} produk berhasil diperbarui`);
      setBulkData({});
      setBulkMode(false);
      loadData();
    } catch (e) { showMsg('Error: ' + e.message, 'error'); }
    setSaving(false);
  };

  const showHistory = async (pid) => {
    try { setHistory(await api.products.history(pid)); }
    catch (e) { showMsg('Gagal memuat riwayat', 'error'); }
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSaving(true);
    try {
      const res = await api.products.uploadExcel(file);
      showMsg(`${res.updated} produk diperbarui dari file`);
      loadData();
    } catch (e) { showMsg('Gagal upload: ' + e.message, 'error'); }
    setSaving(false);
    e.target.value = '';
  };

  const handleDelete = async (id) => {
    setSaving(true);
    try {
      await api.products.update(id, { is_active: 0 });
      setDeleteConfirm(null);
      showMsg('Produk dinonaktifkan');
      loadData();
    } catch (e) { showMsg('Gagal: ' + e.message, 'error'); }
    setSaving(false);
  };

  const handleReactivate = async (id) => {
    setSaving(true);
    try {
      await api.products.update(id, { is_active: 1 });
      showMsg('Produk diaktifkan kembali');
      loadData();
    } catch (e) { showMsg('Gagal: ' + e.message, 'error'); }
    setSaving(false);
  };

  const generateSlug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const handleAddProduct = async () => {
    if (!newProduct.name || !newProduct.price) {
      showMsg('Nama dan harga wajib diisi', 'error');
      return;
    }
    setSaving(true);
    try {
      const slug = newProduct.slug || generateSlug(newProduct.name);
      const payload = {
        ...newProduct, slug,
        price: Number(newProduct.price),
        wholesale_qty: Number(newProduct.wholesale_qty) || 10,
        wholesale_price: newProduct.wholesale_price ? Number(newProduct.wholesale_price) : null,
        category_id: newProduct.category_id ? Number(newProduct.category_id) : null,
        image: newProduct.image || null,
      };
      await api.products.create(payload);
      if (!newProduct.image && newImage) {
        const prodList = await api.products.adminList();
        const created = prodList.find(p => p.slug === slug);
        if (created) {
          await api.products.uploadImage(created.id, newImage);
        }
      }
      setShowAddModal(false);
      setNewProduct({ category_id: '', name: '', slug: '', price: '', wholesale_qty: '10', wholesale_price: '', unit: 'kg', stock_status: 'tersedia' });
      setNewImage(null);
      setPreviewUrl(null);
      showMsg('Produk berhasil ditambahkan');
      loadData();
    } catch (e) { showMsg('Gagal: ' + e.message, 'error'); }
    setSaving(false);
  };

  const statusColor = (s) => {
    if (s === 'tersedia') return 'text-green-600 bg-green-50';
    if (s === 'terbatas') return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const handleEditImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) setEditImage(file);
  };

  const renderProductRow = (p) => (
    <div key={p.id} className={`card p-4 ${bulkMode ? 'border-market-200 bg-market-50/30' : ''}`}>
      <div className="grid md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-3 flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
            {p.image ? (
              <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Package className="w-5 h-5 text-gray-300" />
              </div>
            )}
          </div>
          <div>
            <p className="font-medium text-sm text-gray-900">{p.name}</p>
            <p className="text-xs text-gray-400">ID: {p.id} &middot; {p.unit}</p>
          </div>
        </div>
        <div className="md:col-span-2">
          <span className="text-xs text-gray-500">{p.category_name || '-'}</span>
        </div>
        <div className="md:col-span-1">
          <span className="text-xs text-gray-500">{p.unit}</span>
        </div>

        {editId === p.id ? (
          <>
            <div className="md:col-span-1">
              <input type="number" value={editData.price}
                onChange={e => setEditData({...editData, price: Number(e.target.value)})}
                className="input-field text-sm py-1 px-2 w-24" />
            </div>
            <div className="md:col-span-1">
              <input type="number" value={editData.wholesale_price || ''}
                onChange={e => setEditData({...editData, wholesale_price: e.target.value ? Number(e.target.value) : null})}
                className="input-field text-sm py-1 px-2 w-24" placeholder="-" />
            </div>
            <div className="md:col-span-1">
              <select value={editData.stock_status}
                onChange={e => setEditData({...editData, stock_status: e.target.value})}
                className="input-field text-sm py-1 px-2">
                <option value="tersedia">Tersedia</option>
                <option value="terbatas">Terbatas</option>
                <option value="kosong">Kosong</option>
              </select>
            </div>
            <div className="md:col-span-3 flex gap-2 items-center flex-wrap">
              <input type="text" value={editData.image || ''}
                onChange={e => setEditData({...editData, image: e.target.value})}
                className="input-field text-xs py-1 px-2 w-36" placeholder="URL gambar" />
              <label className="text-xs text-primary-600 cursor-pointer hover:text-primary-700 flex items-center gap-1">
                <ImageIcon className="w-3 h-3" />
                {editImage ? '1 file' : 'Upload'}
                <input type="file" accept="image/*" onChange={handleEditImageSelect} className="hidden" />
              </label>
              <button onClick={saveEdit} disabled={saving}
                className="bg-green-500 text-white px-3 py-1.5 rounded text-xs font-medium hover:bg-green-600 flex items-center gap-1">
                <Save className="w-3 h-3" /> Simpan
              </button>
              <button onClick={() => { setEditId(null); setEditImage(null); }}
                className="border border-gray-200 px-3 py-1.5 rounded text-xs hover:bg-gray-50">Batal</button>
            </div>
          </>
        ) : bulkMode ? (
          <>
            <div className="md:col-span-1">
              <input type="number" placeholder={formatPrice(p.price)}
                value={bulkData[p.id]?.price || ''}
                onChange={e => bulkPriceChange(p.id, e.target.value)}
                className="input-field text-sm py-1 px-2 w-24" />
            </div>
            <div className="md:col-span-1">
              <input type="number" placeholder={p.wholesale_price ? formatPrice(p.wholesale_price) : '-'}
                value={bulkData[p.id]?.wholesale_price || ''}
                onChange={e => bulkWPriceChange(p.id, e.target.value)}
                className="input-field text-sm py-1 px-2 w-24" />
            </div>
            <div className="md:col-span-1">
              <span className={`text-xs px-2 py-1 rounded-full ${statusColor(p.stock_status)}`}>{p.stock_status}</span>
            </div>
            <div className="md:col-span-3">
              <span className="text-xs text-gray-400">Kosongkan jika tidak diubah</span>
            </div>
          </>
        ) : (
          <>
            <div className="md:col-span-1">
              <span className="text-sm font-bold text-primary-700">{formatPrice(p.price)}</span>
            </div>
            <div className="md:col-span-1">
              <span className="text-xs text-gray-600">{p.wholesale_price ? formatPrice(p.wholesale_price) : '-'}</span>
            </div>
            <div className="md:col-span-1">
              <span className={`text-xs px-2 py-1 rounded-full ${statusColor(p.stock_status)}`}>{p.stock_status}</span>
            </div>
            <div className="md:col-span-3 flex gap-3">
              <button onClick={() => startEdit(p)}
                className="text-primary-600 text-xs font-medium hover:text-primary-700 flex items-center gap-1">
                <Edit3 className="w-3 h-3" /> Edit
              </button>
              <button onClick={() => showHistory(p.id)}
                className="text-gray-500 text-xs font-medium hover:text-gray-700 flex items-center gap-1">
                <History className="w-3 h-3" /> Riwayat
              </button>
              {p.is_active ? (
                <button onClick={() => setDeleteConfirm(p)}
                  className="text-red-400 text-xs font-medium hover:text-red-600 flex items-center gap-1">
                  <Trash2 className="w-3 h-3" /> Nonaktifkan
                </button>
              ) : (
                <button onClick={() => handleReactivate(p.id)} disabled={saving}
                  className="text-green-500 text-xs font-medium hover:text-green-700 flex items-center gap-1">
                  <RotateCcw className="w-3 h-3" /> Aktifkan
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kelola Produk</h1>
          <p className="text-gray-500 text-sm">{activeProducts.length} aktif &middot; {inactiveProducts.length} nonaktif</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowAddModal(true)}
            className="btn-primary text-sm py-2 px-4 flex items-center gap-2">
            <Plus className="w-4 h-4" /> Tambah Produk
          </button>
          <label className="btn-outline text-sm py-2 px-4 cursor-pointer flex items-center gap-2">
            <Upload className="w-4 h-4" /> Upload Excel
            <input type="file" accept=".xlsx,.xls,.csv" onChange={handleUpload} className="hidden" />
          </label>
          <button onClick={toggleBulk} className={`text-sm py-2 px-4 rounded-lg font-semibold transition-all ${bulkMode ? 'bg-market-500 text-white' : 'border-2 border-primary-600 text-primary-600 hover:bg-primary-50'}`}>
            {bulkMode ? 'Selesai Massal' : 'Update Massal'}
          </button>
          <button onClick={loadData} className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50" title="Refresh">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {message && (
        <div className={`rounded-lg p-3 mb-4 text-sm flex items-center gap-2 ${
          messageType === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
        }`}>
          {messageType === 'error' ? <AlertCircle className="w-4 h-4 flex-shrink-0" /> : <Check className="w-4 h-4 flex-shrink-0" />}
          <span className="flex-1">{message}</span>
          <button onClick={() => setMessage('')} className="ml-2 hover:opacity-70"><X className="w-4 h-4" /></button>
        </div>
      )}

      {bulkMode && (
        <div className="card p-4 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm">Update Harga Massal</h3>
            {Object.keys(bulkData).length > 0 && (
              <button onClick={applyBulk} disabled={saving}
                className="bg-market-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-market-600">
                {saving ? 'Menyimpan...' : `Update ${Object.keys(bulkData).length} Produk`}
              </button>
            )}
          </div>
          <p className="text-xs text-gray-500">Masukkan harga baru untuk produk. Kosongkan jika tidak diubah.</p>
        </div>
      )}

      <div className="relative mb-6">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input type="text" placeholder="Cari produk..." value={search}
          onChange={e => setSearch(e.target.value)} className="input-field pl-10" />
      </div>

      {loadingData ? (
        <div className="space-y-3">
          {[1,2,3].map(i => (
            <div key={i} className="card p-4 animate-pulse"><div className="h-5 bg-gray-200 rounded w-1/3" /></div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-12 h-12 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500">Produk tidak ditemukan</p>
        </div>
      ) : (
        <div className="space-y-6">
          {activeProducts.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">Produk Aktif ({activeProducts.length})</h3>
              <div className="space-y-2">{activeProducts.map(renderProductRow)}</div>
            </div>
          )}
          {inactiveProducts.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-400 mb-2">Produk Nonaktif ({inactiveProducts.length})</h3>
              <div className="space-y-2">{inactiveProducts.map(renderProductRow)}</div>
            </div>
          )}
        </div>
      )}

      {history && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setHistory(null)}>
          <div className="bg-white rounded-2xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold flex items-center gap-2"><History className="w-4 h-4" /> Riwayat Harga</h3>
              <button onClick={() => setHistory(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {history.length === 0 && <p className="text-sm text-gray-400">Belum ada riwayat</p>}
              {history.map(h => (
                <div key={h.id} className="flex justify-between text-sm py-2 border-b border-gray-50">
                  <span className="text-gray-500">{new Date(h.created_at).toLocaleString('id-ID')}</span>
                  <span className="font-semibold">{formatPrice(h.price)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
          <div className="bg-white rounded-2xl max-w-sm w-full p-6" onClick={e => e.stopPropagation()}>
            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="font-bold text-gray-900">Nonaktifkan Produk?</h3>
              <p className="text-sm text-gray-500 mt-1">"{deleteConfirm.name}" tidak akan tampil di katalog</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)}
                className="flex-1 border border-gray-200 rounded-lg py-2.5 text-sm font-medium hover:bg-gray-50">Batal</button>
              <button onClick={() => handleDelete(deleteConfirm.id)} disabled={saving}
                className="flex-1 bg-red-500 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-red-600">Nonaktifkan</button>
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowAddModal(false)}>
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900">Tambah Produk Baru</h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Produk *</label>
                <input type="text" value={newProduct.name}
                  onChange={e => setNewProduct({...newProduct, name: e.target.value, slug: generateSlug(e.target.value)})}
                  className="input-field" placeholder="Contoh: Bayam Hijau" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
                <input type="text" value={newProduct.slug}
                  onChange={e => setNewProduct({...newProduct, slug: e.target.value})}
                  className="input-field text-sm text-gray-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                  <select value={newProduct.category_id}
                    onChange={e => setNewProduct({...newProduct, category_id: e.target.value})}
                    className="input-field">
                    <option value="">Pilih kategori</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Satuan</label>
                  <select value={newProduct.unit}
                    onChange={e => setNewProduct({...newProduct, unit: e.target.value})}
                    className="input-field">
                    <option value="kg">Kg</option>
                    <option value="ikat">Ikat</option>
                    <option value="karung">Karung</option>
                    <option value="peti">Peti</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Harga *</label>
                  <input type="number" value={newProduct.price}
                    onChange={e => setNewProduct({...newProduct, price: e.target.value})}
                    className="input-field" placeholder="10000" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Harga Grosir</label>
                  <input type="number" value={newProduct.wholesale_price}
                    onChange={e => setNewProduct({...newProduct, wholesale_price: e.target.value})}
                    className="input-field" placeholder="Kosongkan jika tidak ada" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Min. Grosir</label>
                  <input type="number" value={newProduct.wholesale_qty}
                    onChange={e => setNewProduct({...newProduct, wholesale_qty: e.target.value})}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status Stok</label>
                  <select value={newProduct.stock_status}
                    onChange={e => setNewProduct({...newProduct, stock_status: e.target.value})}
                    className="input-field">
                    <option value="tersedia">Tersedia</option>
                    <option value="terbatas">Terbatas</option>
                    <option value="kosong">Kosong</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gambar Produk</label>
                <div className="space-y-2">
                  <input type="text" value={newProduct.image}
                    onChange={e => {
                      setNewProduct({...newProduct, image: e.target.value});
                      if (e.target.value) setPreviewUrl(e.target.value);
                    }}
                    className="input-field text-sm" placeholder="URL gambar (opsional)" />
                  <div className="flex items-center gap-3">
                    <label className="cursor-pointer flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-all text-sm text-gray-500 hover:text-primary-600">
                      <ImageIcon className="w-4 h-4" />
                      {newImage ? newImage.name : 'Atau upload file'}
                      <input type="file" accept="image/*" onChange={e => {
                        const f = e.target.files[0];
                        if (f) { setNewImage(f); setPreviewUrl(URL.createObjectURL(f)); }
                      }} className="hidden" />
                    </label>
                    {previewUrl && (
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden border">
                        <img src={previewUrl} alt="preview" className="w-full h-full object-cover" />
                        <button onClick={() => { setNewImage(null); setPreviewUrl(null); setNewProduct(p => ({...p, image: ''})); }}
                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <button onClick={handleAddProduct} disabled={saving}
                className="btn-primary w-full mt-2">
                {saving ? 'Menyimpan...' : 'Tambah Produk'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
