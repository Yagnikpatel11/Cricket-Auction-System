import './App.css';
import { useCallback, useEffect, useState } from 'react';
import Login from './comp/login';
import Navbar from './comp/navbar';
import Auctionroom from './comp/auctionroom';
import Players from './comp/players';
import Teams from './comp/teams';
import { THEMES } from './constants';

function App() {
  const [token, settoken] = useState(localStorage.getItem('token'))
  const [tab, settab] = useState('auction')
  const saved = localStorage.getItem('theme')
  const [theme, settheme] = useState(THEMES.some((t) => t.id === saved) ? saved : 'dark')
  const [toast, settoast] = useState(null)

  // stable function, so child components don't reload in a loop
  const notify = useCallback((msg, type = 'ok') => settoast({ msg, type }), [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme])

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => settoast(null), 3500);
    return () => clearTimeout(t);
  }, [toast])

  const logout = useCallback(() => { localStorage.removeItem('token'); settoken(null); }, [])

  useEffect(() => {
    window.addEventListener('auth-expired', logout);
    return () => window.removeEventListener('auth-expired', logout);
  }, [logout])

  if (!token) {
    return <Login onlogin={(t) => { localStorage.setItem('token', t); settoken(t); }} />
  }

  return (
    <div className='shell'>
      <Navbar tab={tab} settab={settab} onlogout={logout} theme={theme}
        toggletheme={() => settheme(THEMES[(THEMES.findIndex((t) => t.id === theme) + 1) % THEMES.length].id)} />
      <main className='main'>
        {tab === 'auction' && <Auctionroom notify={notify} />}
        {tab === 'players' && <Players notify={notify} />}
        {tab === 'teams' && <Teams notify={notify} />}
      </main>
      {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}

export default App;
