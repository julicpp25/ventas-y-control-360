import React, { useState } from 'react';
import { UtensilsCrossed, Plus, CheckCircle, Clock, Share2, FileText, CheckSquare, Square, Trash2, DollarSign, MessageSquare } from 'lucide-react';
import { RestaurantOrder, OrderItem, UserSession } from '../types';
import { parseWhatsAppOrderText, generateWhatsAppOrderText } from '../utils/helpers';

interface RestaurantOrdersProps {
  user: UserSession;
  orders: RestaurantOrder[];
  onAddOrder: (order: RestaurantOrder) => void;
  onUpdateOrder: (order: RestaurantOrder) => void;
  onDeleteOrder: (id: string) => void;
}

export const RestaurantOrders: React.FC<RestaurantOrdersProps> = ({
  user,
  orders,
  onAddOrder,
  onUpdateOrder,
  onDeleteOrder,
}) => {
  const [showNewModal, setShowNewModal] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [source, setSource] = useState<'whatsapp' | 'manual'>('whatsapp');
  const [rawWhatsAppText, setRawWhatsAppText] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<'paid' | 'fiado'>('paid');
  const [notes, setNotes] = useState('');

  // Items for new order modal
  const [newItems, setNewItems] = useState<{ quantity: number; name: string; price: number }[]>([
    { quantity: 1, name: '', price: 0 }
  ]);

  const handleImportWhatsApp = () => {
    if (!rawWhatsAppText.trim()) return;
    const parsed = parseWhatsAppOrderText(rawWhatsAppText);
    if (parsed.items.length > 0) {
      setNewItems(parsed.items);
    }
  };

  const handleAddItemRow = () => {
    setNewItems((prev) => [...prev, { quantity: 1, name: '', price: 0 }]);
  };

  const handleUpdateItemRow = (index: number, field: string, value: any) => {
    setNewItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleRemoveItemRow = (index: number) => {
    setNewItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || newItems.length === 0) {
      alert('Por favor ingrese el nombre del cliente y al menos un ítem.');
      return;
    }

    const orderItems: OrderItem[] = newItems.map((item, i) => ({
      id: `item-${i}-${Date.now()}`,
      quantity: item.quantity,
      name: item.name || 'Ítem sin nombre',
      price: item.price || 0,
      completed: false,
    }));

    const totalAmount = orderItems.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);

    const newOrder: RestaurantOrder = {
      id: Math.random().toString(36).substring(2, 9),
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      source,
      rawMessage: rawWhatsAppText,
      items: orderItems,
      totalAmount,
      status: 'pending',
      paymentStatus,
      createdAt: Date.now(),
      sellerName: user.name,
      notes: notes.trim(),
    };

    onAddOrder(newOrder);
    setShowNewModal(false);
    setCustomerName('');
    setCustomerPhone('');
    setRawWhatsAppText('');
    setNewItems([{ quantity: 1, name: '', price: 0 }]);
    setNotes('');
  };

  const toggleItemCheck = (orderId: string, itemId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    const updatedItems = order.items.map((i) =>
      i.id === itemId ? { ...i, completed: !i.completed } : i
    );

    // Check if all items completed
    const allCompleted = updatedItems.every((i) => i.completed);
    const newStatus = allCompleted ? 'ready' : 'preparing';

    onUpdateOrder({
      ...order,
      items: updatedItems,
      status: newStatus,
    });
  };

  const updateOrderStatus = (orderId: string, status: RestaurantOrder['status']) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    onUpdateOrder({ ...order, status });
  };

  const togglePaymentStatus = (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    const newPay = order.paymentStatus === 'paid' ? 'fiado' : 'paid';
    onUpdateOrder({ ...order, paymentStatus: newPay });
  };

  const sendWhatsAppSummary = (order: RestaurantOrder) => {
    const text = generateWhatsAppOrderText(order);
    const url = `https://wa.me/${order.customerPhone || ''}?text=${text}`;
    window.open(url, '_blank');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header & New Order Button */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold mb-2 border border-emerald-200">
            <UtensilsCrossed className="w-3.5 h-3.5" />
            Bolsa y Pedidos de Tienda
          </div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Pedidos de Verdulería, Frutería y Abarrotes</h2>
          <p className="text-xs text-slate-500 mt-1">
            Importe listas de WhatsApp o registre pedidos, gestione el checklist de alistado de productos y controle pagos (Contado o Fiado a fin de semana).
          </p>
        </div>
        <button
          onClick={() => setShowNewModal(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-2xl text-sm font-bold shadow-md shadow-emerald-600/20 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Nuevo Pedido / WhatsApp
        </button>
      </div>

      {/* Orders Grid */}
      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 space-y-3">
          <UtensilsCrossed className="w-12 h-12 mx-auto text-slate-300" />
          <h3 className="text-base font-bold text-slate-700">No hay pedidos registrados</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Haga clic en "Nuevo Pedido / WhatsApp" para importar un mensaje o registrar una comanda de cocina.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {orders.map((order) => {
            const completedCount = order.items.filter((i) => i.completed).length;
            const progress = order.items.length > 0 ? (completedCount / order.items.length) * 100 : 0;

            return (
              <div
                key={order.id}
                className={`bg-white rounded-3xl p-6 shadow-sm border transition-all flex flex-col justify-between ${
                  order.paymentStatus === 'fiado' ? 'border-amber-300 ring-2 ring-amber-400/20' : 'border-slate-200/80'
                }`}
              >
                <div>
                  {/* Top order info */}
                  <div className="flex items-start justify-between pb-4 border-b border-slate-100 mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-base">{order.customerName}</span>
                        {order.source === 'whatsapp' && (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                            <MessageSquare className="w-3 h-3" /> WA
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {order.sellerName}
                      </div>
                    </div>

                    <button
                      onClick={() => togglePaymentStatus(order.id)}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                        order.paymentStatus === 'paid'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-100 text-amber-800 border border-amber-300 animate-pulse'
                      }`}
                    >
                      {order.paymentStatus === 'paid' ? '✅ PAGADO' : '⏳ FIADO'}
                    </button>
                  </div>

                  {/* Checklist & Progress Bar */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                      <span>Alistados ({completedCount}/{order.items.length})</span>
                      <span className="font-mono">{Math.round(progress)}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full transition-all duration-300 rounded-full"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>

                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => toggleItemCheck(order.id, item.id)}
                          className={`flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer transition-all border ${
                            item.completed
                              ? 'bg-emerald-50/60 text-slate-400 border-emerald-100 line-through'
                              : 'bg-slate-50 text-slate-800 border-slate-200/60 hover:bg-slate-100'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {item.completed ? (
                              <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <span className="font-semibold">{item.quantity}x {item.name}</span>
                          </div>
                          {item.price > 0 && (
                            <span className="font-mono text-slate-600">${(item.price * item.quantity).toFixed(2)}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {order.notes && (
                    <div className="bg-amber-50/60 border border-amber-200/60 rounded-xl p-2.5 text-xs text-amber-900 mb-4">
                      <span className="font-bold">Nota:</span> {order.notes}
                    </div>
                  )}
                </div>

                {/* Bottom Actions */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-slate-500">Total comanda:</div>
                    <div className="font-mono text-lg font-extrabold text-slate-900">
                      ${order.totalAmount.toFixed(2)}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => sendWhatsAppSummary(order)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      Enviar WA
                    </button>
                    <button
                      onClick={() => onDeleteOrder(order.id)}
                      className="bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-slate-200"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Order Modal */}
      {showNewModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-6 md:p-8 max-h-[90vh] overflow-y-auto border border-slate-100">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <UtensilsCrossed className="w-5 h-5 text-emerald-600" />
                Registrar o Importar Pedido
              </h3>
              <button
                onClick={() => setShowNewModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="space-y-5">
              {/* Source Mode */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSource('whatsapp')}
                  className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-2 ${
                    source === 'whatsapp'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  Importar de WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => setSource('manual')}
                  className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-2 ${
                    source === 'manual'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  Captura Manual
                </button>
              </div>

              {/* Customer info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nombre del Cliente / Mesa *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Juan Pérez / Mesa 4"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp / Teléfono (Opcional)</label>
                  <input
                    type="text"
                    placeholder="Ej. +51999888777"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* WhatsApp Text Importer */}
              {source === 'whatsapp' && (
                <div className="space-y-2 bg-emerald-50/50 p-4 rounded-2xl border border-emerald-200/60">
                  <label className="block text-xs font-bold text-emerald-900">
                    Pegar mensaje de WhatsApp del cliente:
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Ej: 2 Ceviches 30, 1 Arroz con Pato 25, 2 Inca Kola"
                    value={rawWhatsAppText}
                    onChange={(e) => setRawWhatsAppText(e.target.value)}
                    className="w-full p-3 bg-white border border-emerald-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={handleImportWhatsApp}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all"
                  >
                    Procesar y Extraer Ítems
                  </button>
                </div>
              )}

              {/* Items Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">Ítems del Pedido / Checklist</label>
                  <button
                    type="button"
                    onClick={handleAddItemRow}
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Agregar Ítem
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {newItems.map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleUpdateItemRow(index, 'quantity', parseFloat(e.target.value) || 1)}
                        className="w-16 px-2 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-center"
                        placeholder="Cant"
                      />
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => handleUpdateItemRow(index, 'name', e.target.value)}
                        className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                        placeholder="Nombre del plato o producto"
                      />
                      <div className="relative w-24">
                        <span className="absolute left-2.5 top-2 text-slate-400 text-xs">$</span>
                        <input
                          type="number"
                          step="0.01"
                          value={item.price}
                          onChange={(e) => handleUpdateItemRow(index, 'price', parseFloat(e.target.value) || 0)}
                          className="w-full pl-6 pr-2 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                          placeholder="Precio"
                        />
                      </div>
                      {newItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItemRow(index)}
                          className="p-2 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Status & Notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Estado de Pago</label>
                  <select
                    value={paymentStatus}
                    onChange={(e: any) => setPaymentStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                  >
                    <option value="paid">✅ Pagado (Contado)</option>
                    <option value="fiado">⏳ Fiado (Por cobrar a fin de semana)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Notas Adicionales</label>
                  <input
                    type="text"
                    placeholder="Ej. Sin ají, entregar a las 2pm"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                  />
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 rounded-2xl text-sm font-bold shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                Registrar Pedido y Activar Checklist
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
