import InputField from '../../../../components/ui/InputField';
import { SaveModal } from '../../../../components/ui/Resource';
import { uploadVoiceMessageApi } from '../../../../api/voiceMessagesApi';

export default function VoiceMessageForm({ admin, grandmas, onClose }) {
  return <SaveModal title="رفع رسالة صوتية" paths={['/voice-messages']} onClose={onClose}
    onSave={async form => {
      const file = form.get('file');
      const title = form.get('title').trim();
      if (!title) throw new Error('أدخلي عنوان الرسالة.');
      if (!file?.size || file.size > 10 * 1024 * 1024) throw new Error('اختاري ملفاً صوتياً حجمه لا يتجاوز 10 ميغابايت.');
      const fields = { title };
      if (admin) fields.grandmaId = form.get('grandmaId');
      return uploadVoiceMessageApi(file, fields);
    }}>
    <InputField label="عنوان الرسالة" name="title" required maxLength={120} />
    {admin && <InputField label="الجدة" name="grandmaId" as="select" required>
      <option value="">اختاري جدة</option>
      {grandmas.map(grandma => <option key={grandma.id} value={grandma.id}>{grandma.fullName}</option>)}
    </InputField>}
    <InputField label="الملف الصوتي" name="file" type="file" accept=".mp3,.mpeg,.wav,.ogg,.mp4,.m4a" required />
  </SaveModal>;
}
