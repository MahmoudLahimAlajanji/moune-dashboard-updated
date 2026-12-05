import Button from '../../../components/ui/Button';
import { useState } from 'react';
import InputField from '../../../components/ui/InputField';
import { QueryState, SaveModal } from '../../../components/ui/Resource';
import { seasons } from '../../../components/ui/labels';
import { useSaveBox } from '../../../hooks/useBoxes';
import { useOptions, usePage } from '../../../hooks/useDashboardData';

import { boxOwner, voiceOwner } from '../ownership';

function BoxContents({ items, lines, setLines }) {
  const selected = new Set(lines.map(line => Number(line.itemId)));
  function update(index, field, value) {
    setLines(lines.map((line, position) => position === index ? { ...line, [field]: value } : line));
  }
  return <div className="form-stack">
    <h3>محتويات الصندوق</h3>
    {lines.map(({ key, itemId, quantity }, index) => <div className="line-item" key={key}>
      <InputField label="العنصر" as="select" value={itemId} onChange={event => update(index, 'itemId', event.target.value)} required>
        <option value="">اختاري عنصراً</option>
        {items.filter(item => item.id === Number(itemId) || !selected.has(item.id)).map(item =>
          <option value={item.id} key={item.id}>{item.name}</option>)}
      </InputField>
      <InputField label="الكمية" type="number" min="1" max="2000000000" step="1" value={quantity}
        onChange={event => update(index, 'quantity', event.target.value)} required />
      <Button variant="danger" type="button" aria-label={`إزالة العنصر ${index + 1}`}
        onClick={() => setLines(lines.filter(line => line.key !== key))}>إزالة</Button>
    </div>)}
    <Button variant="secondary" type="button" disabled={lines.length >= Math.min(100, items.length)}
      onClick={() => setLines([...lines, { key: crypto.randomUUID(), itemId: '', quantity: 1 }])}>إضافة عنصر للصندوق</Button>
  </div>;
}

export default function BoxForm({ row, admin, userId, grandmas, onClose }) {
  const initialOwner = row ? boxOwner(row) : undefined;
  const [ownerId, setOwnerId] = useState(initialOwner ?? (admin ? '' : userId));
  const contents = Array.isArray(row?.boxItems) ? row.boxItems : row?.items;
  const [lines, setLines] = useState(() => Array.isArray(contents) ?
    contents.map((line, index) => ({ key: index, itemId: line.itemId ?? line.item?.id ?? '', quantity: line.quantity })) : []);
  const canEditContents = !row || Array.isArray(contents);
  const items = useOptions('/items', { grandMotherId: ownerId }, Boolean(ownerId) && canEditContents);
  const voices = usePage('/voice-messages', undefined, Boolean(ownerId));
  const options = items.data?.filter(item => item.grandMotherId === Number(ownerId)) ?? [];
  const voiceOptions = voices.data?.rows.filter(message => Number.isInteger(message.id) &&
    (admin ? voiceOwner(message) === Number(ownerId) : voiceOwner(message) == null || voiceOwner(message) === userId)) ?? [];
  const currentVoice = row?.voiceMessageId ?? row?.voiceMessage?.id;

  function save(form) {
    const values = Object.fromEntries(form);
    const name = values.name.trim();
    const description = values.description.trim();
    if (!name || !description) throw new Error('أدخلي اسم الصندوق ووصفه.');
    const data = { name, description, totalPrice: values.totalPrice, season: values.season };
    if (values.availability) data.isAvailable = values.availability === 'available';
    if (canEditContents) {
      if (!lines.length || !items.isSuccess) throw new Error('اختاري محتويات الصندوق من عناصر الجدة.');
      data.items = lines.map(line => ({ itemId: Number(line.itemId), quantity: Number(line.quantity) }));
      const availableIds = new Set(options.map(item => item.id));
      if (new Set(data.items.map(item => item.itemId)).size !== data.items.length ||
          data.items.some(line => !availableIds.has(line.itemId) || !Number.isInteger(line.quantity) || line.quantity < 1)) {
        throw new Error('اختاري عناصر مختلفة تعود للجدة نفسها وأدخلي الكميات.');
      }
    }
    if (values.voiceMessageId) {
      const voiceId = Number(values.voiceMessageId);
      if (voiceId !== currentVoice && !voiceOptions.some(message => message.id === voiceId)) {
        throw new Error('اختاري رسالة صوتية تعود للجدة المحددة.');
      }
      if (!row || voiceId !== currentVoice) data.voiceMessageId = voiceId;
    }
    if (!row && !data.voiceMessageId) throw new Error('اختاري رسالة صوتية أو ارفعيها من تبويب الرسائل الصوتية.');
    if (!row && !values.file?.size) throw new Error('اختاري صورة للصندوق.');
    return { id: row?.id, fields: data, file: values.file };
  }

  const mutation = useSaveBox(save);
  return <SaveModal title={row ? 'تعديل الصندوق' : 'إضافة صندوق'} onClose={onClose} mutation={mutation}>
    {admin && <InputField label="الجدة المالكة" as="select" value={ownerId} disabled={Boolean(initialOwner)}
      required={!row || canEditContents} onChange={event => {
        setOwnerId(event.target.value);
        if (!row) setLines([]);
      }}>
      <option value="">اختاري الجدة</option>
      {grandmas.map(grandma => <option key={grandma.id} value={grandma.id}>{grandma.fullName}</option>)}
      {initialOwner && !grandmas.some(grandma => grandma.id === initialOwner) && <option value={initialOwner}>الحساب {initialOwner}</option>}
    </InputField>}
    <InputField label="اسم الصندوق" name="name" defaultValue={row?.name} required maxLength={120} />
    <InputField label="الوصف" as="textarea" name="description" defaultValue={row?.description} required maxLength={4000} />
    <div className="form-grid">
      <InputField label="السعر" name="totalPrice" inputMode="decimal" pattern="[0-9]+([.][0-9]{1,2})?" defaultValue={row?.totalPrice} required />
      <InputField label="الموسم" as="select" name="season" defaultValue={row?.season ?? 'ALL_YEAR'}>
        {seasons.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </InputField>
    </div>
    <InputField label="حالة التوفر" as="select" name="availability"
      defaultValue={row ? row.isAvailable === true ? 'available' : row.isAvailable === false ? 'unavailable' : '' : 'available'}>
      {row && <option value="">الإبقاء على الحالة الحالية</option>}
      <option value="available">متوفر للطلب</option>
      <option value="unavailable">غير متوفر</option>
    </InputField>
    <InputField label={row ? 'استبدال الصورة' : 'صورة الصندوق'} name="file" type="file" accept="image/*" required={!row} />
    {ownerId && <QueryState query={voices}>{() => <InputField key={ownerId} label="الرسالة الصوتية" name="voiceMessageId" as="select"
      defaultValue={currentVoice ?? ''} required={!row}>
      <option value="">{row ? 'الإبقاء على الرسالة الحالية' : 'اختاري رسالة صوتية'}</option>
      {voiceOptions.map(message => <option value={message.id} key={message.id}>{message.title ?? message.id}</option>)}
      {currentVoice && !voiceOptions.some(message => message.id === currentVoice) && <option value={currentVoice}>الرسالة الحالية</option>}
    </InputField>}</QueryState>}
    {!canEditContents && <p className="notice">استجابة تفاصيل الصندوق لم تتضمن المحتويات. يمكنك تعديل بيانات الصندوق المتاحة.</p>}
    {ownerId && canEditContents && <QueryState query={items}>{() =>
      <BoxContents items={options} lines={lines} setLines={setLines} />}</QueryState>}
  </SaveModal>;
}
