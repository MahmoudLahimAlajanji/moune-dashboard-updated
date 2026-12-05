import InputField from '../../../components/ui/InputField';
import { SaveModal } from '../../../components/ui/Resource';
import { useCreateGrandma } from '../../../hooks/useGrandmas';

export default function GrandmaForm({ onClose }) {
  const mutation = useCreateGrandma(form => {
      const { fullName, email, password, phone } = Object.fromEntries(form);
      if (fullName.trim().length < 2) throw new Error('أدخلي الاسم الكامل.');
      return {
        fullName: fullName.trim(), email: email.trim(), password, phone: phone.trim() || undefined,
      };
  });
  return <SaveModal title="إضافة حساب جدة" onClose={onClose} mutation={mutation}>
    <InputField label="الاسم الكامل" name="fullName" required minLength={2} maxLength={120} />
    <InputField label="البريد الإلكتروني" name="email" type="email" required maxLength={254} dir="ltr" />
    <InputField label="كلمة المرور الأولية" name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" />
    <InputField label="رقم الهاتف" name="phone" type="tel" dir="ltr" />
  </SaveModal>;
}
