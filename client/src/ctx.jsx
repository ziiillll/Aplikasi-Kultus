import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { api, setMaxMb } from './api';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = memuat, null = belum masuk
  const [mode, setMode] = useState(null);          // { shared, needCode } dari server; null = memuat
  const [picked, setPickedState] = useState(() => { try { return sessionStorage.getItem('kk:picked'); } catch { return null; } }); // 'admin' | 'view' | null
  const [tree, setTree] = useState(null);
  const [rev, setRev] = useState(0);            // naik setiap data di-refresh → halaman memuat ulang
  const [modal, setModal] = useState(null);
  const [toastState, setToastState] = useState(null);
  const timer = useRef();

  const toast = useCallback((msg, bad, opts = {}) => { setToastState({ msg, bad, id: Date.now(), actions: opts.actions }); clearTimeout(timer.current); timer.current = setTimeout(() => setToastState(null), opts.ms || 3200); }, []);
  const pauseToast = useCallback(() => clearTimeout(timer.current), []);
  const resumeToast = useCallback(() => { clearTimeout(timer.current); timer.current = setTimeout(() => setToastState(null), 2500); }, []);
  const hideToast = useCallback(() => { clearTimeout(timer.current); setToastState(null); }, []);
  const refresh = useCallback(async () => { const t = await api('/tree'); setMaxMb(t.maxUploadMb); setTree(t); setRev((r) => r + 1); return t; }, []);
  const closeModal = useCallback(() => setModal(null), []);

  const setPicked = useCallback((v) => { try { v ? sessionStorage.setItem('kk:picked', v) : sessionStorage.removeItem('kk:picked'); } catch {} setPickedState(v); }, []);
  const reloadMe = useCallback(() => api('/auth/me').then(setUser).catch(() => setUser(null)), []);
  useEffect(() => {
    api('/auth/mode').then(setMode).catch(() => setMode({ shared: false, needCode: false }));
    reloadMe();
    const out = () => { setUser(null); setTree(null); };
    window.addEventListener('kk:unauth', out);
    return () => window.removeEventListener('kk:unauth', out);
  }, []);
  useEffect(() => { if (user) refresh().catch((e) => toast(e.message, true)); }, [user?.id, refresh, toast]);
  useEffect(() => {
    if (!user) return;
    const t = setInterval(() => { if (!document.hidden && !document.querySelector('.overlay') && !document.activeElement?.closest?.('form')) refresh().catch(() => {}); }, 60000);
    return () => clearInterval(t);
  }, [user, refresh]);
  useEffect(() => { const k = (e) => e.key === 'Escape' && setModal(null); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);

  // Admin beralih ke mode lihat (on=true) atau kembali ke mode admin (on=false), tanpa masuk ulang
  const switchView = useCallback(async (on) => {
    try { await api('/auth/view-mode', 'POST', { on }); setPicked(on ? 'view' : 'admin'); setTree(null); await reloadMe(); location.hash = '#/home'; }
    catch (e) { toast(e.message, true); }
  }, [reloadMe, setPicked, toast]);

  return <Ctx.Provider value={{ user, setUser, reloadMe, mode, picked, setPicked, switchView, canSwitch: !!user?.shared && (user.role === 'admin' || !!user.canAdmin), readOnly: user?.role === 'viewer', tree, rev, refresh, toast, toastState, pauseToast, resumeToast, hideToast, modal, openModal: setModal, closeModal }}>{children}</Ctx.Provider>;
}

// Pemuatan data halaman; data lama tetap tampil saat memuat ulang (tanpa berkedip)
export function useLoad(fn, deps = []) {
  const { rev } = useApp();
  const [st, setSt] = useState({ data: null, error: null });
  useEffect(() => {
    let on = true;
    fn().then((data) => on && setSt({ data, error: null })).catch((e) => on && setSt((s) => ({ ...s, error: e.message })));
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, rev]);
  return st;
}

export function useRoute() {
  const get = () => { const [route, param] = location.hash.replace(/^#\/?/, '').split('/'); return { route: route || 'home', param }; };
  const [r, setR] = useState(get);
  useEffect(() => { const f = () => { setR(get()); window.scrollTo(0, 0); }; window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  return r;
}
