import InputField from '../../../components/ui/InputField';
import { SaveModal } from '../../../components/ui/Resource';
import { useSaveProduct } from '../../../hooks/useProducts';

export default function ProductForm({ row, categories, grandmas, onClose }) {
  function prepareProduct(form) {
    const values = Object.fromEntries(form);
    const file = values.file;
    const name = values.name.trim();
    const description = values.description.trim();

    if (!name || !description) {
      throw new Error('أدخلي اسم المنتج ووصفه.');
    }

    if (!row && !file?.size) {
      throw new Error('اختاري صورة للمنتج.');
    }

    const payload = {
      name,
      description,
      price: values.price,
      ...(!row ? { size: 'MEDIUM' } : {}),
      categoryId: Number(values.categoryId),
      stockQuantity: Number(values.stockQuantity),
      story: values.story.trim() || undefined,
      recipe: values.recipe.trim() || undefined,
    };

    if (values.grandMotherId) {
      payload.grandMotherId = values.grandMotherId;
    }

    if (values.isRechargeable !== '') {
      payload.isRechargeable = values.isRechargeable === 'true';
    }

    const fields = Object.fromEntries(
      Object.entries(payload).filter(([key, value]) => (
        value !== undefined && (!row || String(value) !== String(row[key]))
      )),
    );

    if (row && !file?.size && Object.keys(fields).length === 0) {
      throw new Error('عدّلي أحد الحقول أو اختاري صورة جديدة.');
    }

    return { id: row?.id, fields, file };
  }

  const mutation = useSaveProduct(prepareProduct);

  return (
    <SaveModal
      title={row ? 'تعديل عنصر' : 'إضافة عنصر'}
      onClose={onClose}
      mutation={mutation}
    >
      {!row && grandmas && (
        <InputField
          as="select"
          label="الجدة المالكة"
          name="grandMotherId"
          defaultValue=""
          required
        >
          <option value="">اختاري الجدة</option>
          {grandmas.map(grandma => (
            <option key={grandma.id} value={grandma.id}>
              {grandma.fullName}
            </option>
          ))}
        </InputField>
      )}

      <InputField
        label="الاسم"
        name="name"
        defaultValue={row?.name}
        required
        maxLength={120}
      />

      <InputField
        label="الوصف"
        as="textarea"
        name="description"
        defaultValue={row?.description}
        required
        maxLength={4000}
      />

      <div className="form-grid">
        <InputField
          label="التصنيف"
          name="categoryId"
          as="select"
          defaultValue={row?.categoryId ?? ''}
          required
        >
          <option value="">اختاري تصنيفاً</option>
          {categories.map(category => (
            <option key={category.id} value={category.id}>
              {category.type}
            </option>
          ))}
        </InputField>


        <InputField
          label="السعر"
          name="price"
          inputMode="decimal"
          pattern="[0-9]+([.][0-9]{1,2})?"
          defaultValue={row?.price}
          required
        />

        <InputField
          label="المخزون"
          name="stockQuantity"
          type="number"
          min="0"
          max="2000000"
          step="1"
          defaultValue={row?.stockQuantity ?? 0}
          required
        />
      </div>

      <InputField
        label={row?.image ? 'استبدال الصورة' : 'صورة العنصر'}
        name="file"
        type="file"
        accept="image/*"
        required={!row}
      />

      <InputField
        as="select"
        label="قابل للشحن الخارجي"
        name="isRechargeable"
        defaultValue={
          typeof row?.isRechargeable === 'boolean'
            ? String(row.isRechargeable)
            : row ? '' : 'false'
        }
      >
        {row && <option value="">الإبقاء على القيمة الحالية</option>}
        <option value="false">لا</option>
        <option value="true">نعم</option>
      </InputField>

      <InputField
        label="القصة"
        as="textarea"
        name="story"
        defaultValue={row?.story}
        maxLength={5000}
      />

      <InputField
        label="الوصفة"
        as="textarea"
        name="recipe"
        defaultValue={row?.recipe}
        maxLength={5000}
      />
    </SaveModal>
  );
}