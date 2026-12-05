import Button from '../../../components/ui/Button';
import { useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import InputField from '../../../components/ui/InputField';
import { ConfirmAction, PageHeader, ResourceList, SaveModal } from '../../../components/ui/Resource';
import { column } from '../../../components/ui/labels';
import { deleteCategoryApi, saveCategoryApi } from '../../../api/categoriesApi';

export default function CategoriesPage() {
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);
  const columns = [
    column('التصنيف', 'type'),
    column('الإجراءات', row => <div className="actions">
      <Button variant="secondary" onClick={() => setDialog({ row })}>تعديل</Button>
      <Button variant="danger" onClick={() => setDialog({ row, remove: true })}>حذف</Button>
    </div>),
  ];
  return <>
    <PageHeader title="التصنيفات"><Button onClick={() => setDialog({})}><FiPlus /> إضافة تصنيف</Button></PageHeader>
    <ResourceList path="/categories" columns={columns} />
    {dialog?.remove && <ConfirmAction title={`حذف ${dialog.row.type}`} onClose={close} paths={['/categories', '/items']}
      action={() => deleteCategoryApi(dialog.row.id)} />}
    {dialog && !dialog.remove && <SaveModal title={dialog.row ? 'تعديل التصنيف' : 'إضافة تصنيف'} onClose={close} paths={['/categories', '/items']}
      onSave={form => {
        const type = form.get('type').trim();
        if (!type) throw new Error('أدخلي اسم التصنيف.');
        return saveCategoryApi({ id: dialog.row?.id, type });
      }}>
      <InputField label="اسم التصنيف" name="type" defaultValue={dialog.row?.type} required maxLength={80} />
    </SaveModal>}
  </>;
}
