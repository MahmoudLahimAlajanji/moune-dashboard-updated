import { useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import Button from '../../../components/ui/Button';
import Modal from '../../../components/ui/Modal';
import {
  ConfirmAction,
  Details,
  PageHeader,
  QueryState,
  ResourceList,
} from '../../../components/ui/Resource';
import { column } from '../../../components/ui/labels';
import { deleteProductApi } from '../../../api/productsApi';
import { mediaUrl } from '../../../api/axiosInstance';
import { useOptions } from '../../../hooks/useDashboardData';
import { useSession } from '../../../hooks/useAuth';
import ProductForm from '../components/ProductForm';

export default function ProductsPage({ mine = false }) {
  const { user } = useSession();
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);

  const categories = useOptions('/categories');
  const grandmas = useOptions('/grandmas', undefined, !mine);

  const filters = [
    {
      key: 'categoryId',
      label: 'التصنيف',
      options: categories.data?.map(category => [category.id, category.type]) ?? [],
    },
  ];

  if (!mine) {
    filters.push({
      key: 'grandMotherId',
      label: 'الجدة',
      options: grandmas.data?.map(grandma => [grandma.id, grandma.fullName]) ?? [],
    });
  }

  const columns = [
    column('العنصر', row => {
      const image = mediaUrl(row.image);

      return (
        <span className="record-name">
          {image && <img src={image} alt="" loading="lazy" />}
          {row.name}
        </span>
      );
    }),
    column('التصنيف', 'categoryName'),
    ...(!mine ? [column('الجدة', 'grandMotherName')] : []),
    column('السعر', 'price'),
    column('المخزون', 'stockQuantity'),
    column('الشحن الخارجي', row => {
      if (typeof row.isRechargeable !== 'boolean') return '—';
      return row.isRechargeable ? 'نعم' : 'لا';
    }),
    column('الإجراءات', row => (
      <div className="actions">
        <Button
          variant="secondary"
          onClick={() => setDialog({ kind: 'details', row })}
        >
          التفاصيل
        </Button>
        <Button
          variant="secondary"
          onClick={() => setDialog({ kind: 'edit', row })}
        >
          تعديل
        </Button>
        <Button
          variant="danger"
          onClick={() => setDialog({ kind: 'delete', row })}
        >
          حذف
        </Button>
      </div>
    )),
  ];

  return (
    <>
      <PageHeader title={mine ? 'منتجاتي ووجباتي' : 'المنتجات والوجبات'}>
        <Button onClick={() => setDialog({ kind: 'edit' })}>
          <FiPlus aria-hidden="true" /> إضافة منتج
        </Button>
      </PageHeader>

      {categories.isError && (
        <QueryState query={categories}>{() => null}</QueryState>
      )}

      {!mine && grandmas.isError && (
        <QueryState query={grandmas}>{() => null}</QueryState>
      )}

      <ResourceList
        path="/items"
        columns={columns}
        filters={filters}
        params={mine ? { grandMotherId: user.id } : undefined}
        filterRows={
          mine ? row => String(row.grandMotherId) === String(user.id) : undefined
        }
      />

      {dialog?.kind === 'details' && (
        <Modal title={dialog.row.name} onClose={close}>
          <Details
            rows={[
              ['الوصف', dialog.row.description],
              ['القصة', dialog.row.story],
              ['الوصفة', dialog.row.recipe],
            ]}
          />
        </Modal>
      )}

      {dialog?.kind === 'edit' && (
        categories.isSuccess && (mine || dialog.row || grandmas.isSuccess) ? (
          <ProductForm
            row={dialog.row}
            categories={categories.data}
            grandmas={mine ? undefined : grandmas.data}
            onClose={close}
          />
        ) : (
          <Modal title="بيانات النموذج" onClose={close}>
            <QueryState query={categories.isSuccess ? grandmas : categories}>
              {() => null}
            </QueryState>
          </Modal>
        )
      )}

      {dialog?.kind === 'delete' && (
        <ConfirmAction
          title={`حذف ${dialog.row.name}`}
          onClose={close}
          paths={['/items', '/admin/stats']}
          action={() => deleteProductApi(dialog.row.id)}
        />
      )}
    </>
  );
}