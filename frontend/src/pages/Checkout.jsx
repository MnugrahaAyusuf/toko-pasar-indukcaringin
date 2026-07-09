import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../api';
import { ShoppingBag, AlertCircle, CreditCard, Truck, MessageSquare, CheckCircle, ArrowLeft } from 'lucide-react';

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cutoff, setCutoff] = useState(null);
  const [substitution, setSubstitution] = useState('wa');
  const [deliverySlot, setDeliverySlot] = useState('subuh');
  const [paymentMethod, setPaymentMethod] = useState('transfer');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) navigate('/login');
    if (items.length === 0 && !result) navigate('/keranjang');
    api.cutoff.status().then(setCutoff).catch(() => {});
  }, [user, items]);

  const formatPrice = (p) => `Rp ${(p || 0).toLocaleString('id-ID')}`;

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');
    try {
      const orderData = {
        items: items.map(i => ({ product_id: i.product_id, qty: i.qty })),
        substitution_option: substitution,
        delivery_slot: deliverySlot,
        payment_method: paymentMethod,
        notes,
      };
      const res = await api.orders.create(orderData);
      setResult(res);
      clearCart();
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Pesanan Berhasil!</h2>
        <p className="text-gray-500 mb-2">Nomor pesanan:</p>
        <p className="text-2xl font-bold text-primary-600 mb-6">{result.order_number}</p>
        <p className="text-sm text-gray-500 mb-8">
          Total pembayaran: <span className="font-bold text-gray-900">{formatPrice(result.total)}</span>
        </p>
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-8 text-left">
          <p className="text-sm font-medium text-yellow-800 mb-1">
            <MessageSquare className="w-4 h-4 inline mr-1" />
            Konfirmasi Pembayaran
          </p>
          <p className="text-xs text-yellow-700">
            Silakan transfer ke rekening BCA 1234567890 a/n PasarMaya dan kirim bukti transfer ke WhatsApp 0812-3456-7890 untuk konfirmasi pesanan.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <Link to="/pesanan" className="btn-primary">Lihat Pesanan Saya</Link>
          <Link to="/katalog" className="btn-outline">Belanja Lagi</Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/keranjang" className="p-2 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="card p-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Truck className="w-5 h-5 text-primary-600" /> Opsi Pengiriman
            </h2>
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                <input type="radio" name="delivery" value="subuh" checked={deliverySlot === 'subuh'} onChange={e => setDeliverySlot(e.target.value)} className="accent-primary-600" />
                <div>
                  <p className="font-medium text-sm text-gray-900">Pengiriman Subuh (03.00 - 06.00 WIB)</p>
                  <p className="text-xs text-gray-500">Khusus pelanggan restoran & hotel</p>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                <input type="radio" name="delivery" value="pagi" checked={deliverySlot === 'pagi'} onChange={e => setDeliverySlot(e.target.value)} className="accent-primary-600" />
                <div>
                  <p className="font-medium text-sm text-gray-900">Pengiriman Pagi (06.00 - 10.00 WIB)</p>
                  <p className="text-xs text-gray-500">Pengiriman reguler</p>
                </div>
              </label>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-market-500" /> Opsi Substitusi Produk
            </h2>
            <p className="text-xs text-gray-500 mb-3">Jika produk yang dipesan kosong/stok tidak mencukupi:</p>
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                <input type="radio" name="subs" value="wa" checked={substitution === 'wa'} onChange={e => setSubstitution(e.target.value)} className="accent-primary-600" />
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-green-500" />
                  <span className="text-sm font-medium text-gray-900">Hubungi saya via WhatsApp</span>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                <input type="radio" name="subs" value="replace" checked={substitution === 'replace'} onChange={e => setSubstitution(e.target.value)} className="accent-primary-600" />
                <div>
                  <span className="text-sm font-medium text-gray-900">Ganti dengan produk grade serupa</span>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                <input type="radio" name="subs" value="refund" checked={substitution === 'refund'} onChange={e => setSubstitution(e.target.value)} className="accent-primary-600" />
                <div>
                  <span className="text-sm font-medium text-gray-900">Refund selisih uang ke deposit/bank</span>
                </div>
              </label>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary-600" /> Metode Pembayaran
            </h2>
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                <input type="radio" name="payment" value="transfer" checked={paymentMethod === 'transfer'} onChange={e => setPaymentMethod(e.target.value)} className="accent-primary-600" />
                <span className="text-sm font-medium text-gray-900">Transfer Bank (BCA/Mandiri/BNI)</span>
              </label>
              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                <input type="radio" name="payment" value="qris" checked={paymentMethod === 'qris'} onChange={e => setPaymentMethod(e.target.value)} className="accent-primary-600" />
                <span className="text-sm font-medium text-gray-900">QRIS</span>
              </label>
              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                <input type="radio" name="payment" value="ewallet" checked={paymentMethod === 'ewallet'} onChange={e => setPaymentMethod(e.target.value)} className="accent-primary-600" />
                <span className="text-sm font-medium text-gray-900">E-Wallet (GoPay/OVO/Dana)</span>
              </label>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-semibold text-gray-900 mb-3">Catatan Pesanan</h2>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Contoh: mohon dipotong, pisahkan bawang, dll..."
              className="input-field h-24 resize-none text-sm"
            />
          </div>
        </div>

        <div className="md:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="font-semibold text-gray-900 mb-4">Ringkasan Belanja</h2>
            <div className="space-y-3 mb-4">
              {items.map(item => (
                <div key={item.product_id} className="flex justify-between text-sm">
                  <span className="text-gray-600 truncate max-w-[140px]">{item.name} x{item.qty}</span>
                  <span className="font-medium text-gray-900">{formatPrice(item.price * item.qty)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-4">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-900">Total</span>
                <span className="text-xl font-bold text-primary-700">{formatPrice(subtotal)}</span>
              </div>
            </div>

            {cutoff?.is_closed && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mt-4">
                <p className="text-xs text-red-700 font-medium flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  Pesanan akan diproses untuk pengiriman besok dengan harga esok hari
                </p>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mt-4">
                <p className="text-xs text-red-700">{error}</p>
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={submitting || subtotal < 300000}
              className="btn-primary w-full mt-4 flex items-center justify-center gap-2"
            >
              {submitting ? 'Memproses...' : `Bayar ${formatPrice(subtotal)}`}
            </button>

            {subtotal < 300000 && (
              <p className="text-xs text-center text-gray-500 mt-2">
                Minimum pesanan Rp 300.000
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
