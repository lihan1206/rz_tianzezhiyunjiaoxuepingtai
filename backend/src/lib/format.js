import dayjs from 'dayjs';

export function formatDate(date) {
  return date ? dayjs(date).format('YYYY-MM-DD') : '-';
}

export function formatDateTime(date) {
  return date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-';
}

export function statusLabel(type, value) {
  const maps = {
    product: { ACTIVE: '上架', INACTIVE: '下架' },
    quote: { PENDING: '待处理', ORDERED: '已出单', EXPIRED: '已失效' },
    policy: { ACTIVE: '生效中', PENDING: '待生效', EXPIRED: '已过期', SURRENDERED: '已退保' },
    claim: {
      PENDING: '待审核',
      PROCESSING: '处理中',
      APPROVED: '已通过',
      REJECTED: '已拒绝',
      CLOSED: '已结案',
    },
  };

  return maps[type]?.[value] || value || '-';
}

export function toCurrency(value) {
  const number = Number(value ?? 0);
  return number.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function generatePolicyNo() {
  return `POL${dayjs().format('YYYYMMDDHHmmss')}${Math.floor(Math.random() * 90 + 10)}`;
}

export function generateClaimNo() {
  return `CLM${dayjs().format('YYYYMMDDHHmmss')}${Math.floor(Math.random() * 90 + 10)}`;
}

