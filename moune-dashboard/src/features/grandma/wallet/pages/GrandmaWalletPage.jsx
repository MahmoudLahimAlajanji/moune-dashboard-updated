import { PageHeader, QueryState, ResourceList } from '../../../../components/ui/Resource';
import { column, dateOf } from '../../../../components/ui/labels';
import { useRecord } from '../../../../hooks/useDashboardData';

const transactionTypes = new Map([
  ['DEPOSIT', 'إضافة رصيد'],
  ['WITHDRAWAL', 'سحب من الرصيد'],
  ['HOLD', 'حجز مبلغ مؤقتًا'],
  ['RELEASE', 'فكّ حجز مبلغ'],
  ['PAYMENT', 'دفعة'],
  ['REFUND', 'استرداد مبلغ'],
]);

function transactionType(row) {
  if (row.type === 'RELEASE' && row.orderId != null) return 'إتاحة مبلغ الطلب';
  return transactionTypes.get(row.type) ?? 'حركة أخرى';
}

const columns = [column('العملية', 'id'), column('النوع', transactionType), column('المبلغ', 'amount'),
  column('التاريخ', row => dateOf(row.createdAt))];

export default function GrandmaWalletPage() {
  const wallet = useRecord('/wallet');
  return <>
    <PageHeader title="محفظتي" />
    <QueryState query={wallet}>{data => <div className="card">
      <span>الرصيد</span><strong>{typeof data?.balance === 'number' || typeof data?.balance === 'string' ? data.balance : 'غير متاح في الاستجابة'}</strong>
    </div>}</QueryState>
    <h2>حركات المحفظة</h2>
    <ResourceList path="/wallet/transactions" columns={columns} />
  </>;
}
