import { FiBox, FiClipboard, FiRefreshCw, FiShoppingBag, FiUser, FiUsers } from 'react-icons/fi';
import GrandmaOfMonthCard from '../../grandmas/components/GrandmaOfMonthCard';
import { Link } from 'react-router-dom';
import { usePage, useRecord } from '../../../hooks/useDashboardData';
import { useSession } from '../../../hooks/useAuth';
import StatCard from '../../../components/ui/StatCard';
import DataTable from '../../../components/ui/DataTable';
import { QueryState } from '../../../components/ui/Resource';
import { column, dateOf, labelOf, statuses } from '../../../components/ui/labels';

const adminCards = [
  ['الجدات', '/users', 'grandmas', { role: 'GRANDMA' }],
  ['الزبائن', '/users', 'customers', { role: 'CUSTOMER' }],
  ['المنتجات والوجبات', '/items', 'products'],
  ['الصناديق', '/boxes/all', 'boxes'],
  ['الطلبات', '/orders', 'orders'],
  ['الاشتراكات', '/admin/subscriptions', 'subscriptions'],
];
const icons = { grandmas: FiUsers, customers: FiUser, products: FiShoppingBag,
  boxes: FiBox, orders: FiClipboard, subscriptions: FiRefreshCw };

const columns = [column('رقم الطلب', 'id'), column('الحالة', row => labelOf(statuses, row.status)),
  column('التاريخ', row => dateOf(row.createdAt))];

function CountCard({ title, path, to, params, count, icon, tone }) {
  const query = usePage(path, path === '/boxes/mine' ? undefined : { limit: 1, page: 1, ...params });
  const value = Number.isInteger(count) ? count.toLocaleString('ar-SY') : query.isPending ? '…' : query.isError ? 'غير متاح' : query.data.total.toLocaleString('ar-SY');
  return <StatCard title={title} value={value} to={to} icon={icon} tone={tone} />;
}

function Sales({ query }) {
  const data = query.data;
  return <section className="panel">
    <h2>إيراد الطلبات المسلّمة</h2>
    <QueryState query={query}>{() => ['number', 'string'].includes(typeof data?.deliveredRevenue) ?
      <strong>{data.deliveredRevenue}</strong> : <p className="muted">استجابة الإحصائيات لا تتضمن إجمالي مبيعات معروفاً.</p>}</QueryState>
  </section>;
}

export default function DashboardPage({ mine = false }) {
  const { user } = useSession();
  const base = mine ? '/grandma' : '/admin';
  const orderPath = mine ? '/orders/incoming' : '/orders';
  const stats = useRecord(mine ? null : '/admin/stats');
  const recent = usePage(orderPath, { limit: 5, page: 1 });
  const cards = mine ? [
    ['منتجاتي ووجباتي', '/items', 'products', { grandMotherId: user.id }],
    ['صناديقي', '/boxes/mine', 'boxes'], ['طلباتي الواردة', orderPath, 'orders'],
  ] : adminCards;
  return <>
    <section className="hero">
      <h1>{mine ? 'نظرة عامة على متجري' : 'نظرة عامة'}</h1>
      {user.fullName && <p>أهلاً، {user.fullName}</p>}
    </section>
    <div className="cards metrics">
      {cards.map(([title, path, route, params], index) =>
        <CountCard key={route} title={title} path={path} to={`${base}/${route}`} params={params}
          count={path === '/users' ? stats.data?.users?.[params.role] : undefined}
          icon={icons[route]} tone={index % 2 ? 'sand' : 'olive'} />)}
    </div>
    {!mine && <div className="cards"><GrandmaOfMonthCard compact /><Sales query={stats} /></div>}
    <section className="panel">
      <h2>حالات آخر خمسة طلبات</h2>
      <QueryState query={recent}>{({ rows }) => {
        if (!rows.length) return <p className="muted">سيظهر توزيع الحالات عند وجود طلبات.</p>;
        const counts = new Map();
        for (const row of rows) {
          const status = row.status || 'غير محددة';
          counts.set(status, (counts.get(status) ?? 0) + 1);
        }
        return <ul className="grid gap-3">{Array.from(counts, ([status, count]) => <li key={status}>
          <div className="section-head"><span>{labelOf(statuses, status)}</span><strong>{count}</strong></div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#edf1e8]" aria-hidden="true">
            <div className="h-full rounded-full bg-[#648054]" style={{ width: `${count / rows.length * 100}%` }} />
          </div>
        </li>)}</ul>;
      }}</QueryState>
    </section>
    <section className="panel">
      <div className="section-head"><h2>الطلبات الأخيرة</h2><Link className="button secondary" to={`${base}/orders`}>عرض الطلبات</Link></div>
      <QueryState query={recent}>{({ rows }) => <DataTable data={rows} columns={columns} />}</QueryState>
    </section>
  </>;
}
