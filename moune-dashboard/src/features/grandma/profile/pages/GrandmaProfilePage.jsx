import Button from '../../../../components/ui/Button';
import { useState } from 'react';
import { updateProfileApi, uploadProfileAvatarApi } from '../../../../api/profileApi';
import { mediaUrl } from '../../../../api/axiosInstance';
import { useRecord } from '../../../../hooks/useDashboardData';
import { FiBookOpen, FiCamera, FiEdit2, FiMail, FiPhone, FiUser } from 'react-icons/fi';
import ProfileFields from '../../../grandmas/components/ProfileFields';
import InputField from '../../../../components/ui/InputField';
import { Details, PageHeader, QueryState, SaveModal } from '../../../../components/ui/Resource';
import { profileValues } from '../../../grandmas/profileValues';

const profilePath = '/users/me';

export default function GrandmaProfilePage() {
  const profile = useRecord(profilePath);
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);

  return <>
    <PageHeader title="بياناتي" />
    <QueryState query={profile}>{user => {
      const avatar = mediaUrl(user.profile?.avatarUrl);
      return <div dir="rtl" className="mx-auto grid w-full max-w-5xl gap-5">
        <section className="flex flex-col items-center gap-4 rounded-2xl border border-[#dfe4d5] bg-linear-to-br from-[#e8eee1] to-[#f8efe2] px-5 py-8 text-center">
          <div className="grid size-24 place-items-center overflow-hidden rounded-full border-4 border-white bg-[#dce5d2] text-[#4b5e3a] sm:size-28">
            {avatar ? <img src={avatar} alt="" className="size-full object-cover" /> : <FiUser aria-hidden="true" className="size-8" />}
          </div>
          <h2 className="text-2xl wrap-anywhere sm:text-3xl">{user.fullName}</h2>
          <div className="actions justify-center">
            <Button onClick={() => setDialog({ kind: 'profile' })}><FiEdit2 aria-hidden="true" /> تعديل البيانات</Button>
            <Button variant="secondary" onClick={() => setDialog({ kind: 'avatar' })}><FiCamera aria-hidden="true" /> تغيير الصورة</Button>
          </div>
        </section>
        <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <section className="panel min-w-0">
            <h2>معلومات التواصل</h2>
            <Details rows={[
              [<span key="email" className="flex items-center gap-2"><FiMail aria-hidden="true" /> البريد الإلكتروني</span>, <bdi>{user.email}</bdi>, 'email'],
              [<span key="phone" className="flex items-center gap-2"><FiPhone aria-hidden="true" /> الهاتف</span>, <bdi>{user.phone || 'غير مضاف'}</bdi>, 'phone'],
            ]} />
          </section>
          <section className="panel min-w-0">
            <h2 className="flex items-center gap-2"><FiBookOpen aria-hidden="true" /> نبذة</h2>
            {user.profile?.bio?.trim() ? <p className="border-s-4 border-[#aebfa3] ps-3 wrap-anywhere whitespace-pre-wrap">{user.profile.bio}</p> :
              <Button variant="secondary" onClick={() => setDialog({ kind: 'profile' })}>أضيفي نبذة</Button>}
          </section>
        </div>
      </div>;
    }}</QueryState>
    {dialog?.kind === 'profile' && <SaveModal title="تعديل الحساب" paths={[profilePath]} onClose={close}
      onSave={form => updateProfileApi(profileValues(form))}>
      <ProfileFields user={profile.data} showCaption={false} />
    </SaveModal>}
    {dialog?.kind === 'avatar' && <SaveModal title="تحديث الصورة الشخصية"
      paths={[profilePath]} onClose={close} onSave={form => uploadProfileAvatarApi(form.get('file'))}>
      <InputField label="الصورة" name="file" type="file" accept="image/*" required />
    </SaveModal>}
  </>;
}
