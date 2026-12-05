import Button from '../../../components/ui/Button';
import { useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import BoxForm from '../components/BoxForm';
import { boxOwner, voiceOwner } from '../ownership';
import VoiceMessageForm from '../../grandma/boxes/components/VoiceMessageForm';
import { useOptions, useRecord } from '../../../hooks/useDashboardData';
import { useSession } from '../../../hooks/useAuth';
import { ConfirmAction, Details, PageHeader, QueryState, ResourceList } from '../../../components/ui/Resource';
import { column, labelOf, seasons } from '../../../components/ui/labels';
import Modal from '../../../components/ui/Modal';
import DataTable from '../../../components/ui/DataTable';
import { deleteBoxApi } from '../../../api/boxesApi';
import { mediaUrl } from '../../../api/axiosInstance';

function boxGrandmaName(box, grandmas) {
  const findName = id => id == null ? undefined : grandmas.find(grandma => String(grandma.id) === String(id))?.fullName;
  const explicitName = box.grandMotherName || box.grandMother?.fullName || findName(boxOwner(box));
  if (explicitName) return explicitName;

  const items = (box.boxItems ?? box.items ?? []).map(line => line.item ?? line);
  const ids = new Set(items.map(item => String(item.grandMotherId ?? '')));
  if (ids.size !== 1 || ids.has('')) return undefined;

  return items.find(item => item.grandMotherName)?.grandMotherName || findName(items[0].grandMotherId);
}

function BoxDetails({ box, onClose, edit, mine, userId, grandmas }) {
  const query = useRecord(`/boxes/${box.id}`);
  const data = query.data;
  if (mine && data && boxOwner(data) != null && boxOwner(data) !== userId) {
    return <Modal title="تفاصيل الصندوق" onClose={onClose}><p className="error">تعذّر التحقق من ملكية الصندوق.</p></Modal>;
  }
  if (edit && data) return <BoxForm row={{ ...box, ...data }} admin={!mine} userId={userId} grandmas={grandmas} onClose={onClose} />;
  return <Modal title={edit ? 'تحميل نموذج الصندوق' : box.name} onClose={onClose}>
    <QueryState query={query}>{row => {
      const contents = Array.isArray(row.boxItems) ? row.boxItems : row.items;
      return <>
      <Details rows={[[ 'الوصف', row.description ], ['السعر', row.totalPrice], ['الموسم', labelOf(seasons, row.season)],
        ['التوفر', typeof row.isAvailable === 'boolean' ? row.isAvailable ? 'متوفر' : 'غير متوفر' : undefined]]} />
      {mediaUrl(row.imageUrl) && <img className="thumbnail" src={mediaUrl(row.imageUrl)} alt="صورة الصندوق" />}
      {Array.isArray(contents) && <DataTable data={contents} columns={[
        column('العنصر', line => line.item?.name ?? line.itemId), column('الكمية', 'quantity'),
      ]} />}
    </>;
    }}</QueryState>
  </Modal>;
}

export default function BoxesPage({ mine = false }) {
  const { user } = useSession();
  const [tab, setTab] = useState('boxes');
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);
  const grandmaQuery = useOptions('/grandmas', undefined, !mine);
  const grandmas = grandmaQuery.data ?? [];
  const path = mine ? '/boxes/mine' : '/boxes/all';
  const columns = [
    column('الصندوق', row => <span className="record-name">{mediaUrl(row.imageUrl) &&
      <img src={mediaUrl(row.imageUrl)} alt="" loading="lazy" />}{row.name}</span>),
    ...(!mine ? [column('الجدة', row => boxGrandmaName(row, grandmas))] : []),
    column('السعر', 'totalPrice'), column('الموسم', row => labelOf(seasons, row.season)),
    column('التوفر', row => typeof row.isAvailable === 'boolean' ? row.isAvailable ? 'متوفر' : 'غير متوفر' : undefined),
    column('الإجراءات', row => <div className="actions">
      <Button variant="secondary" onClick={() => setDialog({ kind: 'details', row })}>التفاصيل</Button>
      <Button variant="secondary" onClick={() => setDialog({ kind: 'edit', row })}>تعديل</Button>
      <Button variant="danger" onClick={() => setDialog({ kind: 'delete', row })}>حذف</Button>
    </div>),
  ];
  const voiceColumns = [
    column('العنوان', 'title'),
    column('الاستماع', row => {
      const url = mediaUrl(row.audioUrl ?? row.fileUrl ?? row.url);
      return url ? <audio controls preload="none" src={url} /> : undefined;
    }),
  ];

  return <>
    <PageHeader title={mine ? 'صناديقي' : 'الصناديق'}>
      <Button onClick={() => setDialog({ kind: tab === 'boxes' ? 'add' : 'voice' })}>
        <FiPlus />{tab === 'boxes' ? 'إضافة صندوق' : 'رفع رسالة صوتية'}
      </Button>
    </PageHeader>
    <div className="tabs">
      <button className={tab === 'boxes' ? 'button' : 'button secondary'} aria-pressed={tab === 'boxes'} onClick={() => setTab('boxes')}>الصناديق</button>
      <button className={tab === 'voice' ? 'button' : 'button secondary'} aria-pressed={tab === 'voice'} onClick={() => setTab('voice')}>الرسائل الصوتية</button>
    </div>
    {tab === 'boxes' ? <ResourceList key={path} path={path} columns={columns} search={!mine} paginate={!mine}
      filters={mine ? [] : [{ key: 'season', label: 'الموسم', options: seasons },
        { key: 'grandMotherId', label: 'الجدة', options: grandmas.map(grandma => [grandma.id, grandma.fullName]) }]}
      filterRows={mine ? row => boxOwner(row) == null || boxOwner(row) === user.id : undefined} /> :
      <ResourceList key="voice" path="/voice-messages" columns={voiceColumns} search={false} paginate={false}
        filterRows={mine ? row => voiceOwner(row) == null || voiceOwner(row) === user.id : undefined} />}
    {dialog && ['add', 'voice', 'edit'].includes(dialog.kind) && !mine && !grandmaQuery.isSuccess &&
      <Modal title="قائمة الجدات" onClose={close}><QueryState query={grandmaQuery}>{() => null}</QueryState></Modal>}
    {dialog?.kind === 'add' && (mine || grandmaQuery.isSuccess) &&
      <BoxForm admin={!mine} userId={user.id} grandmas={grandmas} onClose={close} />}
    {dialog?.kind === 'voice' && (mine || grandmaQuery.isSuccess) &&
      <VoiceMessageForm admin={!mine} grandmas={grandmas} onClose={close} />}
    {(dialog?.kind === 'details' || (dialog?.kind === 'edit' && (mine || grandmaQuery.isSuccess))) &&
      <BoxDetails box={dialog.row} onClose={close} edit={dialog.kind === 'edit'} mine={mine} userId={user.id} grandmas={grandmas} />}
    {dialog?.kind === 'delete' && <ConfirmAction title={`حذف ${dialog.row.name}`} onClose={close} paths={['/boxes', '/admin/stats']}
      action={() => deleteBoxApi(dialog.row.id)} />}
  </>;
}
