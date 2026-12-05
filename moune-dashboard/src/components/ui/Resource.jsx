import { createContext, useContext, useId, useState } from 'react';
import { errorMessage } from '../../api/dashboardApi';
import { useOptions, usePage, useSave } from '../../hooks/useDashboardData';
import Button from './Button';
import DataTable from './DataTable';
import Modal from './Modal';

const FeedbackContext = createContext(() => {});

export function PageFeedback({ children }) {
  const [message, setMessage] = useState('');
  return <FeedbackContext.Provider value={setMessage}>
    {message && <p className="success" role="status">{message}</p>}
    {children}
  </FeedbackContext.Provider>;
}

export function PageHeader({ title, children }) {
  return <div className="page-header"><h1>{title}</h1>{children}</div>;
}

export function StatusNotice({ children }) {
  return <p className="notice">{children}</p>;
}

export function QueryState({ query, children }) {
  if (query.isPending) return <p className="panel empty" role="status">جارٍ التحميل…</p>;
  if (query.isError) return <div className="panel">
    <p className="error" role="alert">{errorMessage(query.error)}</p>
    <button className="button secondary" onClick={() => query.refetch()}>إعادة المحاولة</button>
  </div>;
  return children(query.data);
}

export function SaveFeedback({ mutation }) {
  if (mutation.isError) return <p className="error" role="alert">{errorMessage(mutation.error)}</p>;
  if (mutation.isSuccess) return <p className="success" role="status">تم حفظ التغيير.</p>;
  return null;
}

function DefaultSaveModal({ paths, onSave, ...props }) {
  const mutation = useSave(paths, onSave);
  return <MutationModal {...props} mutation={mutation} />;
}

export function SaveModal({ mutation, ...props }) {
  return mutation ? <MutationModal {...props} mutation={mutation} /> : <DefaultSaveModal {...props} />;
}

function MutationModal({ title, onClose, mutation, children, label = 'حفظ' }) {
  const notify = useContext(FeedbackContext);
  function submit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    notify('');
    mutation.mutate(values, { onSuccess: () => { notify('تم حفظ التغيير.'); onClose(); } });
  }
  return <Modal title={title} onClose={onClose} busy={mutation.isPending}>
    <form className="form-stack" onSubmit={submit}>
      <fieldset disabled={mutation.isPending}>{children}</fieldset>
      <SaveFeedback mutation={mutation} />
      <div className="actions">
        <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'جارٍ الحفظ…' : label}</Button>
        <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>إلغاء</Button>
      </div>
    </form>
  </Modal>;
}

export function ConfirmAction({ title, onClose, paths, action }) {
  return <SaveModal title={title} onClose={onClose} paths={paths} onSave={action} label="تأكيد">
    <p>هل تريدين متابعة العملية؟</p>
  </SaveModal>;
}

export function ResourceList({ path, params, columns, search = true, filters = [], filterRows, localFilter, partitionRows, emptyMessage, paginate = true, enabled = true }) {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [values, setValues] = useState({});
  const filterId = useId();
  const limit = 10;
  const serverParams = { ...params, ...values, search: searchTerm || undefined };
  const filterLocally = Boolean(localFilter && values[localFilter.key]);
  if (localFilter) delete serverParams[localFilter.key];
  const paginateLocally = filterLocally || Boolean(partitionRows);
  const paged = usePage(path, { ...serverParams, page: paginate ? page : undefined, limit: paginate ? limit : undefined }, enabled && !paginateLocally);
  const all = useOptions(path, serverParams, enabled && paginateLocally);
  const query = paginateLocally ? all : paged;

  if (!enabled) return null;
  return <>
    {(search || filters.length > 0) && <div className="toolbar">
      {search && <form className="search" role="search" onSubmit={event => {
        event.preventDefault();
        setSearchTerm(searchInput.trim());
        setPage(1);
      }}>
        <input aria-label="عبارة البحث" placeholder="ابحثي في القائمة" maxLength={100} value={searchInput} onChange={event => setSearchInput(event.target.value)} />
        <button className="button secondary">بحث</button>
        {searchTerm && <button className="button secondary" type="button" onClick={() => {
          setSearchInput(''); setSearchTerm(''); setPage(1);
        }}>مسح</button>}
      </form>}
      {[...filters, ...(localFilter ? [localFilter] : [])].map(({ key, label, options }) => <div key={key} className="filter">
        <label htmlFor={filterId + key}>{label}</label><select id={filterId + key} value={values[key] ?? ''} onChange={event => {
          const value = event.target.value || undefined;
          setValues(previous => ({ ...previous, [key]: value }));
          setPage(1);
        }}><option value="">الكل</option>{options.map(([value, name]) =>
          <option key={value} value={value}>{name}</option>)}</select>
      </div>)}
    </div>}
    <QueryState query={query}>{data => {
      const filtered = paginateLocally ? data.filter(row =>
        (!partitionRows || partitionRows(row)) &&
        (!filterLocally || row[localFilter.key] === values[localFilter.key])) : null;
      const { rows, total, singlePage } = filtered ? {
        rows: filtered.slice((page - 1) * limit, page * limit), total: filtered.length,
      } : data;
      return <>
      <DataTable columns={columns} emptyMessage={emptyMessage} data={filterRows ? rows.filter(filterRows) : rows} />
      {paginate && !singlePage && (total > limit || page > 1) && <div className="pagination">
        <button className="button secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>السابق</button>
        <span>صفحة {page} من {Math.max(1, Math.ceil(total / limit))}</span>
        <button className="button secondary" disabled={page * limit >= total} onClick={() => setPage(page + 1)}>التالي</button>
      </div>}
    </>;
    }}</QueryState>
  </>;
}

export function Details({ rows }) {
  return <dl className="details">{rows.map(([label, value, key = label]) => <div key={key}>
    <dt>{label}</dt><dd>{value ?? '—'}</dd>
  </div>)}</dl>;
}
