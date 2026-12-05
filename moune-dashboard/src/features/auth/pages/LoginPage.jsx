import Button from '../../../components/ui/Button';
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import logo from '../../../assets/logo.png';
import InputField from '../../../components/ui/InputField';
import { signIn } from '../../../api/axiosInstance';
import { useSession } from '../../../hooks/useAuth';
import { errorMessage } from '../../../api/dashboardApi';

export default function LoginPage({ role = 'ADMIN' }) {
  const session = useSession();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setError('');
    setBusy(true);
    try {
      await signIn({ email: fields.get('email').trim(), password: fields.get('password') });
    } catch (error) {
      setError(errorMessage(error));
      setBusy(false);
    }
  }

  if (session) return <Navigate to={`/${session.user.role.toLowerCase()}/dashboard`} replace />;
  const admin = role === 'ADMIN';

  return <main className="login-shell">
    <section className="login-brand">
      <img src={logo} alt="شعار مونة" />
      <p>مونة الجدات</p>
    </section>
    <section className="login-form">
      <h1>{admin ? 'دخول الإدارة' : 'دخول الجدات'}</h1>
      <p className="muted">سجّلي الدخول لفتح لوحة التحكم.</p>
      <form className="form-stack" onSubmit={submit}>
        <InputField label="البريد الإلكتروني" name="email" type="email" autoComplete="username" required dir="ltr" />
        <InputField label="كلمة المرور" name="password" type="password" autoComplete="current-password" required dir="ltr" />
        {error && <p className="error" role="alert">{error}</p>}
        <Button type="submit" disabled={busy}>{busy ? 'جارٍ تسجيل الدخول…' : 'تسجيل الدخول'}</Button>
      </form>
      <Link to={admin ? '/grandma/login' : '/admin/login'}>{admin ? 'الانتقال إلى دخول الجدات' : 'الانتقال إلى دخول الإدارة'}</Link>
    </section>
  </main>;
}
