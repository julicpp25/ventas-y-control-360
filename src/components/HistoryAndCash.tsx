import React, { useState } from 'react';
import { History, DollarSign, Calendar, CheckCircle, Clock, Share2, ShieldAlert, FileSpreadsheet, Filter } from 'lucide-react';
import { QuickSaleRecord, RestaurantOrder, UserSession } from '../types';

interface HistoryAndCashProps {
  user: UserSession;
  quickSales: QuickSaleRecord[];
  orders: RestaurantOrder[];
  onUpdateOrderPayment: (orderId: string, paymentStatus: 'paid' | 'fiado') => void;
}

export const HistoryAndCash: React.FC<HistoryAndCashProps> = ({
  user,
  quickSales,
  orders,
  onUpdateOrderPayment,
}) => {
  const [filter, setFilter] = useState<'all' | 'paid' | 'fiado'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Combine quick sales and orders into unified history records
  const allSales = [
    ...quickSales.map((s) => ({
      id: s.id,
      type: 'quick' as const,
      title: `Cuenta Rápida (${s.items.length} ítems)`,
      total: s.total,
      timestamp: s.timestamp,
      sellerName: s.sellerName,
      paymentStatus: s.paymentMethod === 'fiado' ? ('fiado' as const) : ('paid' as const),
      details: s.items.map((i) => `${i.amount.toFixed(2)}`).join(', '),
    })),
    ...orders.map((o) => ({
      id: o.id,
      type: 'order' as const,
      title: `Pedido: ${o.customerName}`,
      total: o.totalAmount,
      timestamp: o.createdAt,
      sellerName: o.sellerName,
      paymentStatus: o.paymentStatus,
      details: o.items.map((i) => `${i.quantity}x ${i.name}`).join(', '),
      originalOrder: o,
    })),
  ].sort((a, b) => b.timestamp - a.timestamp);

  const filteredSales = allSales.filter((item) => {
    const matchesFilter =
      filter === 'all' || (filter === 'paid' && item.paymentStatus === 'paid') || (filter === 'fiado' && item.paymentStatus === 'fiado');
    const matchesSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sellerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.details.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Calculate totals for Cash Register Closing (Cierre de Caja)
  const totalCollected = allSales
    .filter((s) => s.paymentStatus === 'paid')
    .reduce((acc, curr) => acc + curr.total, 0);

  const totalFiados = allSales
    .filter((s) => s.paymentStatus === 'fiado')
    .reduce((acc, curr) => acc + curr.total, 0);

  const totalGeneral = totalCollected + totalFiados;
  const transactionCount = allSales.length;

  const exportCashSummaryWhatsApp = () => {
    const text = encodeURIComponent(
      `📊 *CIERRE DE CAJA DIARIO* - VozLocal POS\n\n` +
      `📅 Fecha: ${new Date().toLocaleDateString()}\n` +
      `👤 Vendedor/Admin: ${user.name}\n\n` +
      `💵 Cobrado en Efectivo/Transf: $${totalCollected.toFixed(2)}\n` +
      `⏳ Fiados (Por cobrar fin de semana): $${totalFiados.toFixed(2)}\n` +
      `💰 *Total General Ventas:* $${totalGeneral.toFixed(2)}\n` +
      `🧾 Total Transacciones: ${transactionCount}\n\n` +
      `_Reporte generado automáticamente_`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Cash Register Summary Card */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl border border-slate-700/60 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-mono mb-2 border border-emerald-500/30">
            <DollarSign className="w-3.5 h-3.5" />
            Cierre de Caja y Cuentas Pendientes
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">Resumen Financiero Diario</h2>
          <p className="text-xs text-slate-300 mt-1">
            Supervise el efectivo recaudado y las cuentas fiadas para cobrar a fin de semana.
          </p>
        </div>

        <button
          onClick={exportCashSummaryWhatsApp}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-2xl text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2 cursor-pointer active:scale-95 shrink-0"
        >
          <Share2 className="w-4 h-4" />
          Enviar Cierre por WhatsApp
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200/80 space-y-1">
          <div className="text-xs font-semibold text-slate-400 uppercase">Total Recaudado (Pagado)</div>
          <div className="text-2xl font-extrabold font-mono text-emerald-600">${totalCollected.toFixed(2)}</div>
        </div>
        <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200/80 space-y-1">
          <div className="text-xs font-semibold text-slate-400 uppercase">Cuentas Fiadas (Fin de Semana)</div>
          <div className="text-2xl font-extrabold font-mono text-amber-600">${totalFiados.toFixed(2)}</div>
        </div>
        <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200/80 space-y-1">
          <div className="text-xs font-semibold text-slate-400 uppercase">Total General del Día</div>
          <div className="text-2xl font-extrabold font-mono text-slate-900">${totalGeneral.toFixed(2)}</div>
        </div>
        <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200/80 space-y-1">
          <div className="text-xs font-semibold text-slate-400 uppercase">Transacciones Totales</div>
          <div className="text-2xl font-extrabold font-mono text-blue-600">{transactionCount}</div>
        </div>
      </div>

      {/* History Table Container */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <History className="w-5 h-5 text-emerald-600" />
            Historial de Transacciones y Fiados
          </h3>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <input
              type="text"
              placeholder="Buscar cliente, vendedor o monto..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />

            <div className="flex items-center bg-slate-100 p-1 rounded-xl shrink-0">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  filter === 'all' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setFilter('paid')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  filter === 'paid' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Pagados
              </button>
              <button
                onClick={() => setFilter('fiado')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  filter === 'fiado' ? 'bg-white text-amber-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Fiados
              </button>
            </div>
          </div>
        </div>

        {filteredSales.length === 0 ? (
          <div className="text-center py-12 text-slate-400 space-y-2">
            <History className="w-12 h-12 mx-auto opacity-30" />
            <p className="text-sm font-medium">No se encontraron transacciones con los filtros seleccionados</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-400 uppercase font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Hora / Fecha</th>
                  <th className="py-3 px-4">Tipo / Detalle</th>
                  <th className="py-3 px-4">Vendedor</th>
                  <th className="py-3 px-4">Estado Pago</th>
                  <th className="py-3 px-4 text-right">Monto</th>
                  <th className="py-3 px-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSales.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-slate-500">
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{item.title}</div>
                      <div className="text-[11px] text-slate-400 truncate max-w-xs">{item.details}</div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-600">{item.sellerName}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          item.paymentStatus === 'paid'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}
                      >
                        {item.paymentStatus === 'paid' ? '✅ Pagado' : '⏳ Fiado (Pendiente)'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-extrabold text-slate-900 text-sm">
                      ${item.total.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {item.type === 'order' && (
                        <button
                          onClick={() => {
                            const newStatus = item.paymentStatus === 'paid' ? 'fiado' : 'paid';
                            onUpdateOrderPayment(item.id, newStatus);
                          }}
                          className={`px-3 py-1 rounded-xl font-bold transition-all text-[11px] ${
                            item.paymentStatus === 'paid'
                              ? 'bg-slate-100 hover:bg-amber-50 text-slate-600 hover:text-amber-700 border border-slate-200'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                          }`}
                        >
                          {item.paymentStatus === 'paid' ? 'Marcar Fiado' : '✅ Cobrar / Pagar'}
                        </button>
                      )}
                      {item.type === 'quick' && (
                        <span className="text-slate-400 text-[10px] italic">Cuenta Rápida</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
