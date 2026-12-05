import InputField from '../../../components/ui/InputField';

export default function ProfileFields({ user, showCaption = true }) {
  return <>
    <InputField label="الاسم الكامل" name="fullName" defaultValue={user.fullName} required maxLength={100} />
    <InputField label="الهاتف" name="phone" type="tel" dir="ltr" pattern="[+]?[0-9]{7,15}" defaultValue={user.phone} />
    {showCaption && <InputField label="عنوان المتجر" name="caption" defaultValue={user.profile?.caption} maxLength={100} />}
    <InputField label="نبذة" name="bio" as="textarea" defaultValue={user.profile?.bio} maxLength={2000} />
  </>;
}
