import { axiosInstance } from './axiosInstance';

const errorTranslations = new Map(Object.entries({
  'box contents cannot change while orders containing it are open': 'لا يمكن تعديل محتويات الصندوق ما دامت هناك طلبات مفتوحة تتضمّنه.',
  'the order cannot move to that status': 'لا يمكن نقل الطلب إلى الحالة المحددة من حالته الحالية.',
  'the requested record was not found': 'السجل المطلوب غير موجود.',
  'invalid credentials': 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
  'insufficient wallet balance': 'رصيد المحفظة غير كافٍ.',
  'file too large': 'حجم الملف يتجاوز الحد المسموح به.',
  'unexpected field': 'أُرسل حقل غير متوقع عند رفع الملف.',
}));

const fieldLabels = {
  addressId: 'العنوان',
  categoryId: 'التصنيف',
  email: 'البريد الإلكتروني',
  fullName: 'الاسم الكامل',
  grandMotherId: 'الجدة',
  name: 'الاسم',
  password: 'كلمة المرور',
  phone: 'رقم الهاتف',
  price: 'السعر',
  status: 'الحالة',
  stockQuantity: 'كمية المخزون',
  unitPrice: 'سعر الوحدة',
};

function translateMessage(message) {
  if (typeof message !== 'string' || !message.trim()) return undefined;
  const value = message.trim();
  if (/[\p{Script=Arabic}]/u.test(value)) return value;

  const known = errorTranslations.get(value.toLowerCase().replace(/[.!]+$/, ''));
  if (known) return known;

  const validation = /^([\w.]+) (should not be empty|must be an integer number|must be an email|must be a string|must not be less than \d+|must not be greater than \d+)\.?$/i.exec(value);
  if (!validation) return undefined;

  const field = fieldLabels[validation[1].split('.').at(-1)] ?? 'أحد الحقول';
  const rule = validation[2].toLowerCase();
  if (rule === 'should not be empty') return `الحقل «${field}» مطلوب.`;
  if (rule === 'must be an integer number') return `أدخل عددًا صحيحًا في حقل «${field}».`;
  if (rule === 'must be an email') return `أدخل بريدًا إلكترونيًا صالحًا في حقل «${field}».`;
  if (rule === 'must be a string') return `أدخل نصًا في حقل «${field}».`;
  const limit = rule.split(' ').at(-1);
  return rule.includes('less')
    ? `الحد الأدنى لحقل «${field}» هو ${limit}.`
    : `الحد الأقصى لحقل «${field}» هو ${limit}.`;
}

export function errorMessage(error) {
  const status = error?.response?.status;
  if (status === 401) return 'تعذّر تسجيل الدخول أو انتهت الجلسة.';
  if (status === 403) return 'هذه العملية تحتاج إلى صلاحية إضافية.';
  if (error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT') return 'انتهت مهلة الاتصال بالخادم.';
  if (error?.code === 'ERR_NETWORK') return 'تعذّر الاتصال بالخادم.';

  const raw = error?.response?.data?.message ?? error?.message;
  const messages = Array.isArray(raw) ? raw : [raw];
  const translated = messages.map(translateMessage);
  if (translated.every(Boolean) && translated.length) return [...new Set(translated)].join(' ');
  if (translated.some(Boolean)) return [...new Set(translated.filter(Boolean))].join(' ') + ' راجع بقية البيانات.';
  if (status === 404) return 'المسار أو السجل المطلوب غير متاح.';
  if (status === 400 || status === 422) return 'تعذّر قبول البيانات. راجع الحقول وحاول مجددًا.';
  if (status === 409) return 'تعذّر تنفيذ العملية بالحالة الحالية. حدّث الصفحة وراجع البيانات.';
  if (status === 413) return 'حجم الملف يتجاوز الحد المسموح به.';
  if (status >= 500) return 'حدث خطأ في الخادم. حاول مجددًا لاحقًا.';
  return 'تعذّر إكمال العملية. حاول مجددًا.';
}

export async function get(path, params, signal) {
  const { data } = await axiosInstance.get(path, { params, signal });
  return data;
}

export async function list(path, params, signal) {
  const result = await get(path, params, signal);
  if (Array.isArray(result)) return { rows: result, total: result.length, singlePage: true };
  const total = result?.total ?? result?.meta?.total;
  if (Array.isArray(result?.data) && Number.isInteger(total)) {
    return { rows: result.data, total };
  }
  throw new Error('تعذر قراءة القائمة. صيغة استجابة الخادم تحتاج إلى مراجعة.');
}

export async function allPages(path, params, signal) {
  const limit = 50;
  const first = await list(path, { ...params, page: 1, limit }, signal);
  if (first.singlePage || first.rows.length >= first.total) return first.rows;
  if (!first.rows.length) throw new Error('استجابة ترقيم الصفحات غير متسقة.');
  const rows = [...first.rows];
  const pages = Math.ceil(first.total / first.rows.length);
  for (let page = 2; page <= pages; page += 1) {
    const next = await list(path, { ...params, page, limit }, signal);
    rows.push(...next.rows);
  }
  return rows;
}

export async function send(method, path, data) {
  return (await axiosInstance.request({ method, url: path, data })).data;
}

export function upload(path, file, fields = {}) {
  const form = new FormData();
  form.set('file', file);
  Object.entries(fields).forEach(([name, value]) => form.set(name, value));
  return send('post', path, form);
}
