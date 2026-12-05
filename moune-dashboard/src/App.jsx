import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AppRoutes from './routes/AppRoutes';
import { useSession } from './hooks/useAuth';
import { getSession, verifySession } from './api/axiosInstance';

function AccountRoutes() {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 15000 } },
  }));
  useEffect(() => () => queryClient.clear(), [queryClient]);

  return <QueryClientProvider client={queryClient}><AppRoutes /></QueryClientProvider>;
}

export default function App() {
  const session = useSession();
  const [check, setCheck] = useState(() => getSession() ? 'loading' : 'ready');

  useEffect(() => {
    if (check !== 'loading') return;
    let active = true;
    verifySession().then(() => active && setCheck('ready')).catch(() => {
      if (active) setCheck(getSession() ? 'error' : 'ready');
    });
    return () => { active = false; };
  }, [check]);

  if (check !== 'ready') {
    return <main className="session-state">{check === 'loading' ? <p role="status">جارٍ التحقق من الجلسة…</p> :
      <><p role="alert">تعذر التحقق من الجلسة. تحققي من الاتصال وحاولي مجدداً.</p>
        <button className="button" onClick={() => setCheck('loading')}>إعادة المحاولة</button></>}</main>;
  }

  return <AccountRoutes key={session ? `${session.user.role}:${session.user.id}` : 'guest'} />;
}
