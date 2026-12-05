import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { FiHome, FiUsers, FiUser, FiShoppingBag, FiBox, FiClipboard, FiRefreshCw,
  FiLogOut, FiMenu, FiX, FiCreditCard, FiGrid } from 'react-icons/fi';
import logo from '../../assets/logo.png';
import { signOut } from '../../api/axiosInstance';

const adminLinks = [
  ['dashboard', 'الرئيسية', FiHome], ['grandmas', 'إدارة الجدات', FiUsers],
  ['customers', 'إدارة الزبائن', FiUser], ['products', 'المنتجات والوجبات', FiShoppingBag],
  ['categories', 'التصنيفات', FiGrid], ['boxes', 'الصناديق', FiBox],
  ['orders', 'الطلبات', FiClipboard], ['subscriptions', 'الاشتراكات', FiRefreshCw],
];
const grandmaLinks = [
  ['dashboard', 'الرئيسية', FiHome], ['products', 'منتجاتي ووجباتي', FiShoppingBag],
  ['boxes', 'صناديقي', FiBox], ['orders', 'الطلبات الواردة', FiClipboard],
  ['wallet', 'محفظتي', FiCreditCard], ['profile', 'بياناتي', FiUser],
];

export default function Sidebar({ user }) {
  const [open, setOpen] = useState(false);
  const admin = user.role === 'ADMIN';
  const base = admin ? 'admin' : 'grandma';

  return <div className="dashboard-layout">
    {open && <button className="nav-overlay" onClick={() => setOpen(false)} aria-label="إغلاق القائمة" />}
    <aside id="dashboard-navigation" className={open ? 'sidebar open' : 'sidebar'}>
      <div className="sidebar-brand">
        <img src={logo} alt="شعار مونة" />
        <button className="mobile-toggle icon-button" onClick={() => setOpen(false)} aria-label="إغلاق القائمة"><FiX /></button>
      </div>
      <nav aria-label="أقسام لوحة التحكم">
        {(admin ? adminLinks : grandmaLinks).map(([path, label, Icon]) =>
          <NavLink key={path} to={`/${base}/${path}`}><Icon aria-hidden="true" />{label}</NavLink>)}
      </nav>
      <button className="logout" onClick={() => { signOut().catch(() => {}); }}><FiLogOut /> تسجيل الخروج</button>
    </aside>
    <div className="dashboard-main">
      <header className="topbar">
        <button className="mobile-toggle icon-button" aria-expanded={open} aria-controls="dashboard-navigation" onClick={() => setOpen(true)} aria-label="فتح القائمة"><FiMenu /></button>
        <span>{admin ? 'لوحة الإدارة' : 'لوحة الجدة'}</span>
        <strong>{user.fullName}</strong>
      </header>
      <main className="page"><Outlet /></main>
    </div>
  </div>;
}
