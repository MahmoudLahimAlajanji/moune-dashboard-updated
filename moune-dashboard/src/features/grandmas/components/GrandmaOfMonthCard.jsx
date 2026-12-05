import { Link } from 'react-router-dom';
import { FiStar, FiUser } from 'react-icons/fi';
import { mediaUrl } from '../../../api/axiosInstance';
import { usePage, useRecord } from '../../../hooks/useDashboardData';
import { QueryState } from '../../../components/ui/Resource';
import Button from '../../../components/ui/Button';

function Winner({ entry, onDetails }) {
  const id = entry.grandmaId ?? entry.grandma?.id;
  const profile = useRecord(id ? `/grandmas/${id}` : null);
  const name = profile.data?.fullName ?? entry.grandma?.fullName ?? entry.grandmaName;
  const avatar = mediaUrl(entry.avatarUrl ?? profile.data?.profile?.avatarUrl);
  return <div className="flex flex-wrap items-center gap-3">
    <div className="grid size-14 place-items-center overflow-hidden rounded-full bg-white text-(--olive-dark)">
      {avatar ? <img className="size-full object-cover" src={avatar} alt="" /> : <FiUser aria-hidden="true" />}
    </div>
    <div className="min-w-0 flex-1">
      <strong>{name ?? (id && profile.isPending ? 'جارٍ تحميل الاسم…' : 'الملف المنشور لهذا الشهر')}</strong>
      {onDetails && entry.story && <p className="wrap-anywhere">{entry.story}</p>}
    </div>
    {onDetails && profile.data && <Button variant="secondary" onClick={() => onDetails({ ...profile.data, id })}>عرض تفاصيل الجدة</Button>}
  </div>;
}

export default function GrandmaOfMonthCard({ compact = false, onDetails }) {
  const now = new Date();
  const timeZone = 'Asia/Damascus';
  const date = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'numeric', timeZone });
  const parts = Object.fromEntries(date.formatToParts(now).map(({ type, value }) => [type, value]));
  const query = usePage('/grandma-of-month', { page: 1, limit: 1, month: Number(parts.month), year: Number(parts.year) });
  return <section className="panel bg-linear-to-br from-[#eef3e8] to-[#fff7eb]">
    <div className="section-head">
      <h2 className="flex items-center gap-2"><FiStar className="text-[#8b643b]" aria-hidden="true" /> جدة الشهر</h2>
      <span className="muted">{new Intl.DateTimeFormat('ar-SY', { year: 'numeric', month: 'long', timeZone }).format(now)}</span>
    </div>
    <QueryState query={query}>{({ rows }) => rows[0] ?
      <Winner entry={rows[0]} onDetails={onDetails} /> : <p className="muted">لم تُعلن جدة هذا الشهر بعد.</p>}</QueryState>
    {compact && <Link className="justify-self-start underline" to="/admin/grandmas">إدارة الجدات</Link>}
  </section>;
}
