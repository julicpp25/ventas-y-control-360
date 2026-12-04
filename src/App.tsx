import React, { useState, useEffect } from 'react';
import { PINModal } from './components/PINModal';
import { Navbar } from './components/Navbar';
import { QuickSaleVoice } from './components/QuickSaleVoice';
import { RestaurantOrders } from './components/RestaurantOrders';
import { HistoryAndCash } from './components/HistoryAndCash';
import { UserSession, QuickSaleRecord, RestaurantOrder } from './types';
import { Smartphone, Monitor } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<UserSession | null>(() => {
    const saved = localStorage.getItem('vozlocal_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState<'quick' | 'orders' | 'history'>('quick');
  const [isMobileFrame, setIsMobileFrame] = useState(true);

  // Quick Sales state
  const [quickSales, setQuickSales] = useState<QuickSaleRecord[]>(() => {
    const saved = localStorage.getItem('vozlocal_quicksales');
    return saved ? JSON.parse(saved) : [
      {
        id: 'qs-1',
        items: [{ id: 'i1', amount: 45.50, rawText: 'cuarenta y cinco con cincuenta', timestamp: Date.now() - 3600000 }],
        total: 45.50,
        timestamp: Date.now() - 3600000,
        sellerName: 'Administrador',
        paymentMethod: 'cash',
      },
    ];
  });

  // Restaurant Orders state
  const [orders, setOrders] = useState<RestaurantOrder[]>(() => {
    const saved = localStorage.getItem('vozlocal_orders');
    return saved ? JSON.parse(saved) : [
      {
        id: 'ord-1',
        customerName: 'Mesa 3 / Carlos',
        customerPhone: '+51999888777',
        source: 'whatsapp',
        rawMessage: '2 Ceviches 35, 1 Inca Kola 5',
        items: [
          { id: 'it-1', quantity: 2, name: 'Ceviche Mixto', price: 17.50, completed: true },
          { id: 'it-2', quantity: 1, name: 'Inca Kola 1L', price: 5.00, completed: false },
        ],
        totalAmount: 40.00,
        status: 'preparing',
        paymentStatus: 'fiado',
        createdAt: Date.now() - 7200000,
        sellerName: 'Vendedor 1 (Juan)',
        notes: 'Entregar con extra ají limo',
      },
    ];
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('vozlocal_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('vozlocal_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('vozlocal_quicksales', JSON.stringify(quickSales));
  }, [quickSales]);

  useEffect(() => {
    localStorage.setItem('vozlocal_orders', JSON.stringify(orders));
  }, [orders]);

  const handleLogin = (role: UserSession['role'], name: string) => {
    setUser({ role, name });
  };

  const handleLogout = () => {
    setUser(null);
  };

  const handleSaveQuickSale = (record: QuickSaleRecord) => {
    setQuickSales((prev) => [record, ...prev]);
  };

  const handleAddOrder = (newOrder: RestaurantOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
  };

  const handleUpdateOrder = (updatedOrder: RestaurantOrder) => {
    setOrders((prev) => prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o)));
  };

  const handleDeleteOrder = (id: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  const handleUpdateOrderPayment = (orderId: string, paymentStatus: 'paid' | 'fiado') => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, paymentStatus } : o))
    );
  };

  if (!user) {
    return <PINModal onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased items-center justify-start py-4">
      {/* Top Device View Switcher */}
      <div className="w-full max-w-6xl px-4 mb-3 flex items-center justify-between">
        <div className="text-xs text-slate-400 font-mono">
          VozLocal POS • {isMobileFrame ? 'Vista de Celular (APK Simulator)' : 'Vista Completa'}
        </div>
        <button
          onClick={() => setIsMobileFrame(!isMobileFrame)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
        >
          {isMobileFrame ? <Monitor className="w-4 h-4 text-emerald-400" /> : <Smartphone className="w-4 h-4 text-emerald-400" />}
          {isMobileFrame ? 'Cambiar a Vista Web' : 'Cambiar a Formato Celular'}
        </button>
      </div>

      {/* Main Container: Mobile Frame or Full Screen */}
      <div
        className={`w-full transition-all duration-300 ${
          isMobileFrame
            ? 'max-w-md bg-slate-900 rounded-[40px] shadow-2xl border-8 border-slate-800 overflow-hidden min-h-[850px] flex flex-col my-2 ring-1 ring-slate-700'
            : 'max-w-6xl flex-1 flex flex-col'
        }`}
      >
        {/* Mobile Status Bar simulation if mobile frame */}
        {isMobileFrame && (
          <div className="bg-slate-950 px-6 py-2 flex items-center justify-between text-[11px] text-slate-400 font-mono border-b border-slate-800">
            <span>12:05</span>
            <div className="w-20 h-3 bg-slate-800 rounded-full mx-auto"></div>
            <span>5G 🔋 98%</span>
          </div>
        )}

        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          user={user}
          onLogout={handleLogout}
        />

        <main className="flex-1 w-full mx-auto px-4 py-6 overflow-y-auto">
          {activeTab === 'quick' && (
            <QuickSaleVoice user={user} onSaveSale={handleSaveQuickSale} />
          )}
          {activeTab === 'orders' && (
            <RestaurantOrders
              user={user}
              orders={orders}
              onAddOrder={handleAddOrder}
              onUpdateOrder={handleUpdateOrder}
              onDeleteOrder={handleDeleteOrder}
            />
          )}
          {activeTab === 'history' && (
            <HistoryAndCash
              user={user}
              quickSales={quickSales}
              orders={orders}
              onUpdateOrderPayment={handleUpdateOrderPayment}
            />
          )}
        </main>

        <footer className="py-4 text-center text-[11px] text-slate-500 border-t border-slate-900 mt-auto">
          VozLocal POS • Versión Celular / APK
        </footer>
      </div>
    </div>
  );
};
