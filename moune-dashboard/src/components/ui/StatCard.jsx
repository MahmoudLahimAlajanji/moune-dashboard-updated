import { Link } from 'react-router-dom';

export default function StatCard({ title, value, to, icon: Icon, tone }) {
  const content = <>{Icon && <Icon aria-hidden="true" className="mb-2 size-5 text-[#526345]" />}<span>{title}</span><strong>{value}</strong></>;
  return to ? <Link className={`card metric-${tone ?? 'plain'}`} to={to}>{content}</Link> : <div className="card">{content}</div>;
}
