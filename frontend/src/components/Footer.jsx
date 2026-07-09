import { Link } from 'react-router-dom';
import { Package, Phone, Mail, MapPin, Clock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <Package className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-lg text-white">Pasar<span className="text-primary-400">Maya</span></span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              Platform supplier sayur & bumbu pasar induk terpercaya untuk bisnis kuliner Anda.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Jam Operasional</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary-400" />
                <span>Pemesanan: 06.00 - 21.00 WIB</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary-400" />
                <span>Pengiriman Subuh: 03.00 - 06.00 WIB</span>
              </div>
              <p className="text-gray-500 mt-2 text-xs">Cut-off pemesanan pukul 21.00 WIB</p>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Kontak</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary-400" />
                <span>0812-3456-7890</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-primary-400" />
                <span>info@pasarmaya.id</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary-400" />
                <span>Pasar Induk, Jakarta</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Menu</h3>
            <div className="space-y-2 text-sm">
              <Link to="/katalog" className="block hover:text-primary-400 transition-colors">Katalog Produk</Link>
              <Link to="/pesanan" className="block hover:text-primary-400 transition-colors">Cek Pesanan</Link>
              <Link to="/login" className="block hover:text-primary-400 transition-colors">Masuk / Daftar</Link>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
          &copy; 2026 PasarMaya. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
