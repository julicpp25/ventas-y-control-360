import React, { useState } from 'react';
import { Lock, UserCheck, ShieldCheck, KeyRound } from 'lucide-react';
import { UserRole } from '../types';

interface PINModalProps {
  onLogin: (role: UserRole, name: string) => void;
}

export const PINModal: React.FC<PINModalProps> = ({ onLogin }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleNumPress = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      if (newPin.length === 4) {
        verifyPin(newPin);
      }
    }
  };

  const handleClear = () => {
    setPin('');
    setError('');
  };

  const verifyPin = (enteredPin: string) => {
    if (enteredPin === '1234') {
      onLogin('admin', 'Administrador');
    } else if (enteredPin === '1111' || enteredPin === '2222') {
      onLogin('seller', enteredPin === '1111' ? 'Vendedor 1 (Juan)' : 'Vendedor 2 (María)');
    } else {
      setError('PIN Incorrecto. (Admin: 1234, Vendedor: 1111)');
      setTimeout(() => {
        setPin('');
        setError('');
      }, 1500);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 overflow-hidden border border-slate-100">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3 text-emerald-600 shadow-inner">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-800">Acceso Seguro con PIN</h2>
          <p className="text-xs text-slate-500 mt-1">
            Ingrese PIN para Administrador o Vendedor
          </p>
        </div>

        {/* PIN Display Dots */}
        <div className="flex justify-center gap-3 mb-6">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center text-xl font-bold transition-all ${
                pin.length > i
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-700 shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-400'
              }`}
            >
              {pin.length > i ? '•' : ''}
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-4 p-2 bg-red-50 border border-red-200 text-red-600 text-xs text-center rounded-lg font-medium animate-bounce">
            {error}
          </div>
        )}

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              onClick={() => handleNumPress(num)}
              className="h-14 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 active:scale-95 transition-all rounded-xl text-xl font-semibold text-slate-700 shadow-xs border border-slate-200/60 flex items-center justify-center"
            >
              {num}
            </button>
          ))}
          <button
            onClick={handleClear}
            className="h-14 bg-slate-100 hover:bg-red-50 hover:text-red-600 active:scale-95 transition-all rounded-xl text-xs font-bold text-slate-500 border border-slate-200 flex items-center justify-center"
          >
            BORRAR
          </button>
          <button
            onClick={() => handleNumPress('0')}
            className="h-14 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 active:scale-95 transition-all rounded-xl text-xl font-semibold text-slate-700 shadow-xs border border-slate-200/60 flex items-center justify-center"
          >
            0
          </button>
          <button
            onClick={() => {
              // Quick demo login helper
              onLogin('admin', 'Administrador (Demo)');
            }}
            className="h-14 bg-emerald-600 hover:bg-emerald-700 active:scale-95 transition-all rounded-xl text-xs font-bold text-white shadow-md flex flex-col items-center justify-center p-1"
          >
            <ShieldCheck className="w-4 h-4 mb-0.5" />
            ADMIN
          </button>
        </div>

        <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-500 flex items-center justify-between border border-slate-200/60">
          <div>
            <span className="font-semibold text-slate-700">Admin PIN:</span> 1234
          </div>
          <div>
            <span className="font-semibold text-slate-700">Vendedor PIN:</span> 1111
          </div>
        </div>
      </div>
    </div>
  );
};
