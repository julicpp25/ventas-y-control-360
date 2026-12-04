import React, { useState, useEffect } from 'react';
import { PINModal } from './components/PINModal';
import { Navbar } from './components/Navbar';
import { QuickSaleVoice } from './components/QuickSaleVoice';
import { RestaurantOrders } from './components/RestaurantOrders';
import { HistoryAndCash } from './components/HistoryAndCash';
import { UserSession, QuickSaleRecord, RestaurantOrder } from './types';
import { Smartphone, Monitor, Cloud, CloudOff } from 'lucide-react';
import { db, testFirestoreConnection } from './firebase';
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy } from 'firebase/firestore';

export default function App() {
  const [user, setUser] = useState<UserSession | null>(() => {
    const saved = localStorage.getItem('vozlocal_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState<'quick' | 'orders' | 'history'>('quick');
  const [isMobileFrame, setIsMobileFrame] = useState(true);
  const [isFirestoreConnected, setIsFirestoreConnected] = useState(true);

  // Quick Sales state
  const [quickSales, setQuickSales] = useState<QuickSaleRecord[]>([]);
  // Restaurant Orders state
  const [orders, setOrders] = useState<RestaurantOrder[]>([]);

  useEffect(() => {
    testFirestoreConnection().then(() => {
      setIsFirestoreConnected(true);
    }).catch(() => {
      setIsFirestoreConnected(false);
    });

    // Real-time listener for quick sales
    const qSalesQuery = query(collection(db, 'quick_sales'), orderBy('timestamp', 'desc'));
    const unsubSales = onSnapshot(qSalesQuery, (snapshot) => {
      const salesList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as QuickSaleRecord[];
      setQuickSales(salesList);
    }, (error) => {
      console.warn('Firestore quick sales offline/error, falling back to localStorage', error);
      const saved = localStorage.getItem('vozlocal_quicksales');
      if (saved) setQuickSales(JSON.parse(saved));
      setIsFirestoreConnected(false);
    });

    // Real-time listener for orders
    const qOrdersQuery = query(collection(db, 'restaurant_orders'), orderBy('timestamp', 'desc'));
    const unsubOrders = onSnapshot(qOrdersQuery, (snapshot) => {
      const ordersList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as RestaurantOrder[];
      setOrders(ordersList);
    }, (error) => {
      console.warn('Firestore orders offline/error, falling back to localStorage', error);
      const saved = localStorage.getItem('vozlocal_orders');
      if (saved) setOrders(JSON.parse(saved));
      setIsFirestoreConnected(false);
    });

    return () => {
      unsubSales();
      unsubOrders();
    };
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem('vozlocal_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('vozlocal_user');
    }
  }, [user]);

  const handleLogin = (role: UserSession['role'], name: string) => {
    setUser({ role, name });
  };

  const handleLogout = () => {
    setUser(null);
  };

  const handleSaveQuickSale = async (record: QuickSaleRecord) => {
    try {
      const { id, ...data } = record;
      await addDoc(collection(db, 'quick_sales'), data);
    } catch (e) {
      console.error('Error saving quick sale to Firestore, saving locally', e);
      setQuickSales(prev => [record, ...prev]);
    }
  };

  const handleAddOrder = async (newOrder: RestaurantOrder) => {
    try {
      const { id, ...data } = newOrder;
      await addDoc(collection(db, 'restaurant_orders'), data);
    } catch (e) {
      console.error('Error adding order to Firestore, saving locally', e);
      setOrders(prev => [newOrder, ...prev]);
    }
  };

  const handleUpdateOrder = async (updatedOrder: RestaurantOrder) => {
    try {
      const docRef = doc(db, 'restaurant_orders', updatedOrder.id);
      const { id, ...data } = updatedOrder;
      await updateDoc(docRef, data as any);
    } catch (e) {
      console.error('Error updating order in Firestore', e);
      setOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
    }
  };

  const handleDeleteOrder = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'restaurant_orders', id));
    } catch (e) {
      console.error('Error deleting order from Firestore', e);
      setOrders(prev => prev.filter(o => o.id !== id));
    }
  };

  const handleUpdateOrderPayment = async (orderId: string, paymentStatus: 'paid' | 'fiado') => {
    try {
      const docRef = doc(db, 'restaurant_orders', orderId);
      await updateDoc(docRef, { paymentStatus });
    } catch (e) {
      console.error('Error updating payment status in Firestore', e);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, paymentStatus } : o));
    }
  };

  if (!user) {
    return <PINModal onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased items-center justify-start py-4">
      {/* Top Device View Switcher & Firestore Status */}
      <div className="w-full max-w-6xl px-4 mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
          {isFirestoreConnected ? (
            <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              <Cloud className="w-3.5 h-3.5" /> Firestore (Gratuito) Activo
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
              <CloudOff className="w-3.5 h-3.5" /> Modo Local / Offline
            </span>
          )}
        </div>
        <button
          onClick={() => setIsMobileFrame(!isMobileFrame)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
        >
          {isMobileFrame ? <Monitor className="w-4 h-4 text-emerald-400" /> : <Smartphone className="w-4 h-4 text-emerald-400" />}
          {isMobileFrame ? 'Vista Web' : 'Formato Celular'}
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
        {isMobileFrame && (
          <div className="bg-slate-950 px-6 py-2 flex items-center justify-between text-[11px] text-slate-400 font-mono border-b border-slate-800">
            <span>12:45</span>
            <div className="w-20 h-3 bg-slate-800 rounded-full mx-auto"></div>
            <span>5G 🔋 100%</span>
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
          VozLocal POS • Firestore Cloud & APK Ready
        </footer>
      </div>
    </div>
  );
};
