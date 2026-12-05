import { createGrandmaOfMonthApi } from '../../../api/grandmasApi';
import { list } from '../../../api/dashboardApi';
import InputField from '../../../components/ui/InputField';
import { SaveModal } from '../../../components/ui/Resource';

export default function GrandmaOfMonthForm({ grandma, onClose }) {
  const format = new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: 'numeric', timeZone: 'Asia/Damascus',
  });
  const date = Object.fromEntries(
    format.formatToParts(new Date()).map(({ type, value }) => [type, value])
  );

  async function save(form) {
    const month = Number(form.get('month'));
    const year = Number(form.get('year'));
    const story = String(form.get('story') ?? '').trim();
    if (!story) throw new Error('أدخلي نبذة عن الجدة.');

    const { rows } = await list('/grandma-of-month', { page: 1, limit: 1, month, year });
    if (rows.length) throw new Error('سبق تعيين جدة لهذا الشهر والسنة.');

    return createGrandmaOfMonthApi({ grandmaId: Number(grandma.id), story, month, year });
  }

  return <SaveModal title="تعيين جدة الشهر" paths={['/grandma-of-month']} onSave={save} onClose={onClose}>
    <p>الجدة: <strong>{grandma.fullName}</strong></p>
    <InputField label="الشهر" name="month" type="number" min={1} max={12} step={1} defaultValue={date.month} required />
    <InputField label="السنة" name="year" type="number" min={1} max={9999} step={1} defaultValue={date.year} required />
    <InputField label="نبذة جدة الشهر" name="story" as="textarea" rows={4} maxLength={5000} required />
  </SaveModal>;
}
