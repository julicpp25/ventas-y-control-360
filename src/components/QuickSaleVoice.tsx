import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Plus, Trash2, RotateCcw, Volume2, CheckCircle, Calculator, DollarSign, AlertCircle } from 'lucide-react';
import { QuickSaleItem, QuickSaleRecord, UserSession } from '../types';
import { parseSpokenAmount, speakText } from '../utils/helpers';

interface QuickSaleVoiceProps {
  user: UserSession;
  onSaveSale: (record: QuickSaleRecord) => void;
}

export const QuickSaleVoice: React.FC<QuickSaleVoiceProps> = ({ user, onSaveSale }) => {
  const [items, setItems] = useState<QuickSaleItem[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'transfer' | 'fiado'>('cash');
  const [lastSpoken, setLastSpoken] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.lang = 'es-ES';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }

        const spokenText = (final || interim).toLowerCase().trim();
        setTranscript(spokenText);

        if (final) {
          handleVoiceCommand(final);
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        if (isListening) {
          try {
            recognition.start();
          } catch (e) {
            // ignore
          }
        }
      };

      recognitionRef.current = recognition;
    } else {
      setSpeechSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    };
  }, [isListening]);

  const toggleListening = () => {
    if (!speechSupported) {
      alert('Tu navegador no soporta reconocimiento de voz nativo (usa Chrome o Edge). Puedes usar la entrada manual.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      try {
        recognitionRef.current?.stop();
      } catch (e) {}
    } else {
      setTranscript('');
      setIsListening(true);
      try {
        recognitionRef.current?.start();
        speakText('Escuchando montos. Diga los precios y al terminar diga sumar.');
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleVoiceCommand = (text: string) => {
    const clean = text.toLowerCase().trim();
    setLastSpoken(clean);

    if (clean.includes('sumar') || clean.includes('total') || clean.includes('cobrar')) {
      handleSumAndSave();
      return;
    }

    if (clean.includes('borrar') || clean.includes('eliminar') || clean.includes('último')) {
      handleRemoveLast();
      speakText('Último monto borrado');
      return;
    }

    if (clean.includes('reiniciar') || clean.includes('limpiar') || clean.includes('nuevo')) {
      handleClearAll();
      speakText('Cuenta reiniciada');
      return;
    }

    // Try parsing amount
    const amount = parseSpokenAmount(clean);
    if (amount !== null && amount > 0) {
      addItem(amount, clean);
      speakText(amount.toFixed(2));
    }
  };

  const addItem = (amount: number, rawText: string) => {
    const newItem: QuickSaleItem = {
      id: Math.random().toString(36).substring(2, 9),
      amount: Math.round(amount * 100) / 100,
      rawText,
      timestamp: Date.now(),
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(manualInput);
    if (!isNaN(val) && val > 0) {
      addItem(val, manualInput);
      setManualInput('');
    }
  };

  const handleRemoveLast = () => {
    setItems((prev) => prev.slice(0, -1));
  };

  const handleClearAll = () => {
    setItems([]);
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const totalSum = items.reduce((acc, curr) => acc + curr.amount, 0);

  const handleSumAndSave = () => {
    if (items.length === 0) {
      speakText('No hay montos para sumar');
      return;
    }

    const total = Math.round(totalSum * 100) / 100;
    const record: QuickSaleRecord = {
      id: Math.random().toString(36).substring(2, 9),
      items: [...items],
      total,
      timestamp: Date.now(),
      sellerName: user.name,
      paymentMethod,
    };

    onSaveSale(record);
    speakText(`Total sumado: ${total.toFixed(2)} soles. Venta guardada con éxito.`);
    setItems([]);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Banner / Voice Mic Control */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden border border-slate-700/60">
        <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-mono border border-emerald-500/30">
              <Mic className="w-3.5 h-3.5 animate-pulse" />
              {isListening ? '🎤 Escuchando voz en vivo...' : 'Micrófono en pausa'}
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Cuenta Rápida por Voz</h2>
            <p className="text-sm text-slate-300 max-w-md">
              Diga los montos (ej. <span className="text-emerald-400 font-semibold">"diez con cincuenta"</span>). Diga <span className="text-emerald-400 font-semibold">"sumar"</span> para calcular y cobrar al instante.
            </p>
          </div>

          {/* Big Mic Button */}
          <div className="flex flex-col items-center gap-3">
            <button
              onClick={toggleListening}
              className={`w-24 h-24 rounded-full flex items-center justify-center shadow-2xl transition-all transform active:scale-95 ${
                isListening
                  ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse ring-8 ring-red-500/30'
                  : 'bg-gradient-to-tr from-emerald-500 to-teal-400 hover:from-emerald-600 hover:to-teal-500 text-slate-950 ring-8 ring-emerald-500/20'
              }`}
            >
              {isListening ? <MicOff className="w-10 h-10" /> : <Mic className="w-10 h-10 font-bold" />}
            </button>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              {isListening ? 'Detener Escucha' : 'Iniciar Voz'}
            </span>
          </div>
        </div>

        {/* Real-time transcript feedback */}
        {isListening && (
          <div className="mt-6 p-4 bg-slate-800/90 rounded-2xl border border-slate-700 flex items-center gap-3 animate-fade-in">
            <div className="w-3 h-3 rounded-full bg-red-500 animate-ping"></div>
            <div className="text-xs text-slate-400 uppercase font-mono">Detectando:</div>
            <div className="text-sm font-semibold text-emerald-300 italic">
              "{transcript || 'Diga un monto o comando...'}"
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left: Input & Commands */}
        <div className="space-y-6">
          {/* Manual Input Card */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/80 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-emerald-600" />
              Entrada Manual Alternativa
            </h3>
            <form onSubmit={handleManualAdd} className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-3 text-slate-400 text-sm">$</span>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm transition-all flex items-center justify-center"
              >
                <Plus className="w-5 h-5" />
              </button>
            </form>
          </div>

          {/* Voice Command Guide */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-bold text-emerald-900 uppercase tracking-wider flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-emerald-600" />
              Comandos de Voz
            </h3>
            <ul className="space-y-2 text-xs text-emerald-800">
              <li className="flex items-center justify-between bg-white/80 p-2 rounded-lg border border-emerald-100">
                <span className="font-medium">"Diez con cincuenta"</span>
                <span className="font-mono text-emerald-600 font-bold">+$10.50</span>
              </li>
              <li className="flex items-center justify-between bg-white/80 p-2 rounded-lg border border-emerald-100">
                <span className="font-medium">"Sumar" / "Total"</span>
                <span className="font-mono text-emerald-600 font-bold">Cobrar & Guardar</span>
              </li>
              <li className="flex items-center justify-between bg-white/80 p-2 rounded-lg border border-emerald-100">
                <span className="font-medium">"Borrar"</span>
                <span className="font-mono text-emerald-600 font-bold">Quitar último</span>
              </li>
              <li className="flex items-center justify-between bg-white/80 p-2 rounded-lg border border-emerald-100">
                <span className="font-medium">"Reiniciar"</span>
                <span className="font-mono text-emerald-600 font-bold">Limpiar todo</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right: Current Tally List & Total */}
        <div className="md:col-span-2 bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-600" />
                Montos en Cuenta Actual ({items.length})
              </h3>
              {items.length > 0 && (
                <button
                  onClick={handleClearAll}
                  className="text-xs font-semibold text-red-500 hover:text-red-700 flex items-center gap-1 bg-red-50 px-2.5 py-1 rounded-lg border border-red-100 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reiniciar
                </button>
              )}
            </div>

            {items.length === 0 ? (
              <div className="text-center py-12 text-slate-400 space-y-2">
                <Calculator className="w-12 h-12 mx-auto opacity-30 text-slate-400" />
                <p className="text-sm font-medium">No hay montos agregados todavía</p>
                <p className="text-xs text-slate-400">Use el micrófono, diga un monto o ingréselo manualmente</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {items.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200/60 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center">
                        {index + 1}
                      </span>
                      <div>
                        <span className="font-mono font-bold text-slate-800 text-base">
                          ${item.amount.toFixed(2)}
                        </span>
                        {item.rawText && (
                          <span className="text-xs text-slate-400 ml-2 italic">({item.rawText})</span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Total & Payment Method Actions */}
          <div className="mt-6 pt-6 border-t border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-500">Total a Pagar:</span>
              <span className="text-3xl font-extrabold font-mono text-slate-900">
                ${totalSum.toFixed(2)}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setPaymentMethod('cash')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                  paymentMethod === 'cash'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                💵 Efectivo
              </button>
              <button
                onClick={() => setPaymentMethod('transfer')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                  paymentMethod === 'transfer'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                📱 Transferencia
              </button>
              <button
                onClick={() => setPaymentMethod('fiado')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                  paymentMethod === 'fiado'
                    ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                ⏳ Fiado (Fin semana)
              </button>
            </div>

            <button
              onClick={handleSumAndSave}
              disabled={items.length === 0}
              className={`w-full py-4 rounded-2xl text-sm font-bold shadow-lg transition-all flex items-center justify-center gap-2 ${
                items.length > 0
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white cursor-pointer active:scale-98 shadow-emerald-500/20'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <CheckCircle className="w-5 h-5" />
              SUMAR Y GUARDAR VENTA (${totalSum.toFixed(2)})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
