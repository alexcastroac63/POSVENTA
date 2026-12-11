/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext';
import { SkipLink } from '../common/SkipLink';
import { AppFooter } from '../layout/AppFooter';
import {
  ShoppingCart,
  Lock,
  User as UserIcon,
  KeyRound,
  Delete,
  Keyboard,
} from 'lucide-react';

type LoginMode = 'credentials' | 'pin';

const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export const LoginScreen: React.FC = () => {
  const { login, branch, users } = useRestaurant();
  const [loginMode, setLoginMode] = useState<LoginMode>('credentials');
  const [username, setUsername] = useState('sofia');
  const [password, setPassword] = useState('••••••••');
  const [pin, setPin] = useState('');
  const [showKeypad, setShowKeypad] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const handleToggleLoginMode = () => {
    setLoginMode((prev) => (prev === 'credentials' ? 'pin' : 'credentials'));
    setErrorMsg('');
    setPin('');
  };

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = normalizeText(username);
    if (!q) {
      setErrorMsg('Ingresa tu usuario o rol para continuar.');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Ingresa tu clave de acceso.');
      return;
    }

    const matched = users.find(
      (u) =>
        normalizeText(u.name).includes(q) ||
        normalizeText(u.role) === q ||
        normalizeText(u.id).includes(q)
    );

    if (!matched) {
      setErrorMsg('Usuario no encontrado. Prueba con Sofia, Carlos, Rodrigo o Elena.');
      return;
    }

    setErrorMsg('');
    login(matched);
  };

  const handlePinDigit = (digit: string) => {
    setErrorMsg('');
    setPin((prev) => (prev.length < 4 ? `${prev}${digit}` : prev));
  };

  const handlePinBackspace = () => {
    setErrorMsg('');
    setPin((prev) => prev.slice(0, -1));
  };

  const handlePinClear = () => {
    setErrorMsg('');
    setPin('');
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) {
      setErrorMsg('Ingresa un PIN numérico de 4 dígitos.');
      return;
    }

    const matched = users.find((u) => u.pin === pin);
    if (!matched) {
      setErrorMsg('PIN incorrecto. Verifica los 4 dígitos e intenta de nuevo.');
      return;
    }

    setErrorMsg('');
    login(matched);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans">
      <SkipLink targetId="main-content" label="Saltar al inicio de sesión" />
      {/* Clean Executive Top Bar */}
      <header className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-700 flex items-center justify-center text-white shadow-xs" aria-hidden="true">
            <ShoppingCart className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-black text-slate-900 uppercase tracking-tight">
              RESTO-XYZ POS OMNICANAL
            </h1>
            <span className="text-[11px] text-slate-600 font-medium">Terminal POS Punto de Venta</span>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-300 text-emerald-900 px-3 py-1.5 rounded-xl text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-700 animate-pulse motion-reduce:animate-none" aria-hidden="true"></span>
          <span>{branch} • En Línea</span>
        </div>
      </header>

      {/* Main Login Canvas */}
      <main id="main-content" tabIndex={-1} className="flex-1 flex items-center justify-center p-4 sm:p-8 outline-none">
        <div className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-md flex flex-col items-center">
          {/* Round Green Cart Icon */}
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-700 border-4 border-emerald-100 flex items-center justify-center shadow-md mb-4" aria-hidden="true">
            <ShoppingCart className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
          </div>

          <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase mb-1">
            Iniciar Sesión
          </h2>
          <p className="text-xs text-slate-600 mb-5 text-center">
            {loginMode === 'credentials'
              ? 'Acceso con Usuario y Clave'
              : 'Acceso rápido con PIN numérico de 4 dígitos'}
          </p>

          {loginMode === 'credentials' ? (
            <div className="w-full space-y-5">
              <form onSubmit={handleCredentialsSubmit} className="w-full space-y-4">
                <div>
                  <label htmlFor="login-username" className="block text-xs font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                    <UserIcon className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" /> Usuario:
                  </label>
                  <input
                    id="login-username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setErrorMsg('');
                    }}
                    aria-invalid={Boolean(errorMsg)}
                    aria-describedby={errorMsg ? 'login-error' : undefined}
                    className="w-full bg-slate-50 border border-slate-500 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-600 focus:bg-white focus-visible:border-emerald-700 transition shadow-2xs"
                    placeholder="Ej: sofia, carlos, rodrigo o elena"
                  />
                </div>

                <div>
                  <label htmlFor="login-password" className="block text-xs font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" /> Clave:
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMsg('');
                    }}
                    aria-invalid={Boolean(errorMsg)}
                    aria-describedby={errorMsg ? 'login-error' : undefined}
                    className="w-full bg-slate-50 border border-slate-500 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-600 focus:bg-white focus-visible:border-emerald-700 transition tracking-widest shadow-2xs"
                    placeholder="••••••••"
                  />
                </div>

                {errorMsg && (
                  <p id="login-error" role="alert" className="text-rose-700 text-xs text-center font-semibold">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full mt-2 bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] text-white font-bold py-3.5 px-4 min-h-11 rounded-xl shadow-md transition text-sm uppercase tracking-wider cursor-pointer"
                >
                  Ingresar al Sistema
                </button>
              </form>

              <section aria-labelledby="test-users-heading" className="pt-4 border-t border-slate-200">
                <h3
                  id="test-users-heading"
                  className="text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-2.5 text-center"
                >
                  Usuarios de Prueba (Acceso Rápido)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {users.map((u) => {
                    const roleBadgeClass =
                      u.role === 'gerente'
                        ? 'bg-indigo-50 text-indigo-900 border-indigo-400'
                        : u.role === 'cajero'
                        ? 'bg-amber-50 text-amber-900 border-amber-400'
                        : u.role === 'chef'
                        ? 'bg-rose-50 text-rose-900 border-rose-400'
                        : 'bg-emerald-50 text-emerald-900 border-emerald-400';

                    const roleLabel =
                      u.role === 'gerente'
                        ? 'Gerente'
                        : u.role === 'cajero'
                        ? 'Cajero'
                        : u.role === 'chef'
                        ? 'Chef'
                        : 'Mesero';

                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          setErrorMsg('');
                          login(u);
                        }}
                        className="flex items-center gap-3 p-2.5 min-h-11 bg-slate-50 hover:bg-emerald-50 border border-slate-400 hover:border-emerald-700 rounded-xl text-left transition shadow-2xs cursor-pointer active:scale-[0.98]"
                      >
                        <img
                          src={u.avatar}
                          alt=""
                          aria-hidden="true"
                          className="w-10 h-10 rounded-full object-cover border border-slate-300 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-slate-900 truncate">{u.name}</div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${roleBadgeClass}`}>
                              {roleLabel}
                            </span>
                            <span className="text-[10px] font-mono text-slate-700">PIN {u.pin}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          ) : (
            <form onSubmit={handlePinSubmit} className="w-full space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-pin" className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" /> PIN de 4 dígitos:
                  </label>
                  <button
                    type="button"
                    aria-expanded={showKeypad}
                    onClick={() => setShowKeypad((prev) => !prev)}
                    className="inline-flex items-center gap-1 px-2 py-1 min-h-7 rounded-lg text-[11px] font-bold text-emerald-800 hover:bg-emerald-50 border border-emerald-600 transition cursor-pointer"
                  >
                    <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{showKeypad ? 'Ocultar teclado' : 'Mostrar teclado'}</span>
                  </button>
                </div>

                <input
                  id="login-pin"
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={4}
                  autoComplete="one-time-code"
                  value={pin}
                  onChange={(e) => {
                    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setPin(digitsOnly);
                    setErrorMsg('');
                  }}
                  aria-invalid={Boolean(errorMsg)}
                  aria-describedby={errorMsg ? 'login-pin-error' : 'login-pin-hint'}
                  className="w-full bg-slate-50 border-2 border-slate-500 rounded-xl px-4 py-3 text-2xl font-mono font-black text-slate-900 text-center tracking-[0.65em] placeholder-slate-400 focus:bg-white focus-visible:border-emerald-700 transition shadow-2xs"
                  placeholder="••••"
                />

                {/* Visual 4-digit progress indicators */}
                <div className="flex items-center justify-center gap-2.5 mt-2.5" aria-hidden="true">
                  {[0, 1, 2, 3].map((idx) => (
                    <span
                      key={idx}
                      className={`w-3 h-3 rounded-full border transition ${
                        idx < pin.length
                          ? 'bg-emerald-700 border-emerald-700 scale-110'
                          : 'bg-slate-100 border-slate-400'
                      }`}
                    />
                  ))}
                </div>

                <p id="login-pin-hint" className="text-[11px] text-slate-600 text-center mt-2">
                  PINs demo: Sofia 1234 · Carlos 4321 · Rodrigo 7788 · Elena 9999
                </p>
              </div>

              {errorMsg && (
                <p id="login-pin-error" role="alert" className="text-rose-700 text-xs text-center font-semibold">
                  {errorMsg}
                </p>
              )}

              {/* Optional On-Screen Numeric Keypad at the bottom of PIN entry */}
              {showKeypad && (
                <div
                  role="group"
                  aria-label="Teclado numérico en pantalla"
                  className="bg-slate-50 border border-slate-300 rounded-2xl p-3 grid grid-cols-3 gap-2"
                >
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                    <button
                      key={digit}
                      type="button"
                      onClick={() => handlePinDigit(digit)}
                      className="min-h-11 py-2.5 bg-white hover:bg-emerald-50 active:scale-95 border border-slate-500 hover:border-emerald-700 rounded-xl text-base font-mono font-black text-slate-900 transition shadow-2xs cursor-pointer"
                    >
                      {digit}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={handlePinClear}
                    className="min-h-11 py-2.5 bg-slate-100 hover:bg-slate-200 active:scale-95 border border-slate-500 rounded-xl text-xs font-bold text-slate-800 uppercase transition cursor-pointer"
                  >
                    Limpiar
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePinDigit('0')}
                    className="min-h-11 py-2.5 bg-white hover:bg-emerald-50 active:scale-95 border border-slate-500 hover:border-emerald-700 rounded-xl text-base font-mono font-black text-slate-900 transition shadow-2xs cursor-pointer"
                  >
                    0
                  </button>

                  <button
                    type="button"
                    onClick={handlePinBackspace}
                    aria-label="Borrar último dígito"
                    title="Borrar último dígito"
                    className="min-h-11 py-2.5 bg-rose-50 hover:bg-rose-100 active:scale-95 border border-rose-500 rounded-xl text-rose-800 flex items-center justify-center transition cursor-pointer"
                  >
                    <Delete className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={pin.length !== 4}
                className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] text-white font-bold py-3.5 px-4 min-h-11 rounded-xl shadow-md transition text-sm uppercase tracking-wider cursor-pointer"
              >
                Ingresar con PIN
              </button>
            </form>
          )}

          {/* Switch Login Mode Button */}
          <div className="w-full mt-5 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={handleToggleLoginMode}
              className="w-full py-2.5 px-4 min-h-11 bg-slate-100 hover:bg-slate-200 border border-slate-500 text-slate-900 font-bold rounded-xl text-xs transition flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              {loginMode === 'credentials' ? (
                <>
                  <KeyRound className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  <span>Cambiar a inicio con PIN numérico (4 dígitos)</span>
                </>
              ) : (
                <>
                  <UserIcon className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  <span>Cambiar a inicio con Usuario y Clave</span>
                </>
              )}
            </button>
          </div>
        </div>
      </main>

      {/* Clean Bottom Footer */}
      <AppFooter />
    </div>
  );
};
