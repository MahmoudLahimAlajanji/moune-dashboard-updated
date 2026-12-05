import GrandmaOfMonthForm from '../components/GrandmaOfMonthForm';
import GrandmaOfMonthCard from '../components/GrandmaOfMonthCard';
import Button from '../../../components/ui/Button';
import { useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import GrandmaForm from '../components/GrandmaForm';
import ProfileFields from '../components/ProfileFields';
import { profileValues } from '../profileValues';
import Modal from '../../../components/ui/Modal';
import InputField from '../../../components/ui/InputField';
import { ConfirmAction, Details, PageHeader, QueryState, ResourceList, SaveModal } from '../../../components/ui/Resource';
import { column, dateOf, labelOf, plans, statuses } from '../../../components/ui/labels';
import { updateAccountStatusApi, updateGrandmaApi, uploadGrandmaAvatarApi } from '../../../api/grandmasApi';
import { mediaUrl } from '../../../api/axiosInstance';
import { useRecord } from '../../../hooks/useDashboardData';

const userPaths = ['/users', '/grandmas', '/admin/stats'];

function AccountDetails({ row, grandma, onClose }) {
  const [section, setSection] = useState('profile');
  const profile = useRecord(grandma ? `/grandmas/${row.id}` : null);
  const sections = grandma ? [['profile', 'الحساب'], ['items', 'العناصر'], ['boxes', 'الصناديق']] :
    [['profile', 'الحساب'], ['orders', 'الطلبات'], ['subscriptions', 'الاشتراكات']];
  return <Modal title={row.fullName} onClose={onClose}>
    <div className="tabs">{sections.map(([key, title]) =>
      <button key={key} className={section === key ? 'button' : 'button secondary'} aria-pressed={section === key} onClick={() => setSection(key)}>{title}</button>)}</div>
    {section === 'profile' && <>
      <Details rows={[[ 'الاسم', row.fullName ], ['البريد الإلكتروني', row.email], ['الهاتف', row.phone],
        ['الحالة', row.isActive === true ? 'نشط' : row.isActive === false ? 'موقوف' : undefined], ['تاريخ التسجيل', dateOf(row.createdAt)]]} />
      {grandma && <QueryState query={profile}>{data => <>
        {mediaUrl(data.profile?.avatarUrl) && <img className="thumbnail" src={mediaUrl(data.profile.avatarUrl)} alt="صورة الجدة" />}
        <Details rows={[[ 'عنوان المتجر', data.profile?.caption ], ['النبذة', data.profile?.bio]]} />
      </>}</QueryState>}
    </>}
    {section === 'items' && <ResourceList path="/items" params={{ grandMotherId: row.id }} columns={[column('العنصر', 'name'), column('السعر', 'price')]} />}
    {section === 'boxes' && <ResourceList path="/boxes/all" params={{ grandMotherId: row.id }} columns={[column('الصندوق', 'name'), column('السعر', 'totalPrice')]} />}
    {section === 'orders' && <ResourceList path="/orders" params={{ userId: row.id }} emptyMessage="لا توجد طلبات لهذا الزبون." columns={[
      column('رقم الطلب', 'id'), column('الحالة', entry => labelOf(statuses, entry.status)),
      column('التاريخ', entry => dateOf(entry.createdAt)),
    ]} />}
    {section === 'subscriptions' && <ResourceList path="/admin/subscriptions" params={{ userId: row.id }} columns={[
      column('رقم الاشتراك', 'id'), column('الخطة', entry => labelOf(plans, entry.planType)), column('الحالة', entry => labelOf(statuses, entry.status)),
    ]} />}
  </Modal>;
}

function EditGrandma({ row, onClose }) {
  const profile = useRecord(`/grandmas/${row.id}`);
  if (!profile.isSuccess) return <Modal title="تعديل بيانات الجدة" onClose={onClose}><QueryState query={profile}>{() => null}</QueryState></Modal>;
  return <SaveModal title="تعديل بيانات الجدة" onClose={onClose} paths={userPaths}
    onSave={form => updateGrandmaApi(row.id, profileValues(form))}>
    <ProfileFields user={{ ...profile.data, ...row, profile: profile.data.profile }} />
  </SaveModal>;
}

export default function GrandmasPage({ customers = false }) {
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);
  const columns = [
    column('الاسم', 'fullName'), column('البريد الإلكتروني', row => <bdi>{row.email}</bdi>),
    column('الهاتف', row => <bdi>{row.phone}</bdi>),
    column('الحالة', row => typeof row.isActive === 'boolean' &&
      <span className={row.isActive ? 'badge' : 'badge inactive'}>{row.isActive ? 'نشط' : 'موقوف'}</span>),
    column('الإجراءات', row => <div className="actions">
      <Button variant="secondary" onClick={() => setDialog({ kind: 'details', row })}>التفاصيل</Button>
      {!customers && <>
        <Button variant="secondary" onClick={() => setDialog({ kind: 'edit', row })}>تعديل</Button>
        {row.isActive !== false && <Button variant="secondary" onClick={() => setDialog({ kind: 'month', row })}>تعيين جدة الشهر</Button>}
        <Button variant="secondary" onClick={() => setDialog({ kind: 'avatar', row })}>تحديث الصورة</Button>
      </>}
      {typeof row.isActive === 'boolean' && <button className={row.isActive ? 'button danger' : 'button secondary'}
        onClick={() => setDialog({ kind: 'status', row })}>{row.isActive ? 'تعطيل' : 'تفعيل'}</button>}
    </div>),
  ];

  return <>
    <PageHeader title={customers ? 'إدارة الزبائن' : 'إدارة الجدات'}>
      {!customers && <Button onClick={() => setDialog({ kind: 'add' })}><FiPlus /> إضافة جدة</Button>}
    </PageHeader>
    {!customers && <GrandmaOfMonthCard onDetails={row => setDialog({ kind: 'details', row })} />}
    <ResourceList path="/users"  params={{ role: customers ? 'CUSTOMER' : 'GRANDMA' }} columns={columns}
      filters={[{ key: 'isActive', label: 'حالة الحساب', options: [['true', 'نشط'], ['false', 'موقوف']] }]} />
    {dialog?.kind === 'month' && <GrandmaOfMonthForm grandma={dialog.row} onClose={close} />}
    {dialog?.kind === 'add' && <GrandmaForm onClose={close} />}
    {dialog?.kind === 'details' && <AccountDetails row={dialog.row} grandma={!customers} onClose={close} />}
    {dialog?.kind === 'edit' && <EditGrandma row={dialog.row} onClose={close} />}
    {dialog?.kind === 'avatar' && <SaveModal title="تحديث صورة الجدة" onClose={close} paths={userPaths}
      onSave={form => uploadGrandmaAvatarApi(dialog.row.id, form.get('file'))}>
      <InputField label="الصورة" name="file" type="file" accept="image/*" required />
    </SaveModal>}
    {dialog?.kind === 'status' && <ConfirmAction title={`${dialog.row.isActive ? 'تعطيل' : 'تفعيل'} الحساب`} onClose={close}
      paths={userPaths} action={() => updateAccountStatusApi(dialog.row)} />}
  </>;
}
