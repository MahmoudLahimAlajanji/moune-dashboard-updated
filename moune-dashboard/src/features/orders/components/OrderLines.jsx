import DataTable from '../../../components/ui/DataTable';
import { column } from '../../../components/ui/labels';
import { useOptions } from '../../../hooks/useDashboardData';

const columns = [
  column('العنصر', line => line.item?.name ?? line.box?.name ?? line.name ??
    (line.itemId ? `عنصر ${line.itemId}` : line.boxId ? `صندوق ${line.boxId}` : undefined)),
  column('الكمية', 'quantity'),
];

export default function OrderLines({ lines, priceLabel = 'سعر الوحدة', lookupOwnBoxes = false }) {
  const needsBoxNames = lookupOwnBoxes && Array.isArray(lines) &&
    lines.some(line => line.boxId != null && !line.box?.name && !line.name);
  const boxes = useOptions('/boxes/mine', undefined, needsBoxNames);
  const boxNames = new Map((boxes.data ?? []).map(box => [String(box.id), box.name]));

  if (!Array.isArray(lines)) {
    return <p className="muted">استجابة الخادم لا تتضمن تفاصيل العناصر.</p>;
  }

  const rows = needsBoxNames ? lines.map(line => line.boxId != null && !line.box?.name && !line.name
    ? { ...line, name: boxNames.get(String(line.boxId)) }
    : line) : lines;
  const showPrice = !lookupOwnBoxes || rows.some(line => line.boxId == null);
  const tableColumns = showPrice ? [...columns, column(priceLabel, line =>
    lookupOwnBoxes && line.boxId != null ? undefined : line.unitPrice)] : columns;

  return <DataTable data={rows} columns={tableColumns} />;
}
