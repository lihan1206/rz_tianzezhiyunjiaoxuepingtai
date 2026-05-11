import dayjs from 'dayjs';

export function formatMoney(value) {
  if (value === null || value === undefined || value === '') {
    return '0.00';
  }

  const normalized = typeof value === 'string' ? value.replace(/[^\d.-]/g, '') : value;
  const number = Number(normalized);

  if (!Number.isFinite(number)) {
    return '0.00';
  }

  return number.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatDate(value) {
  if (!value) return '-';
  return dayjs(value).format('YYYY-MM-DD');
}

export function formatDateTime(value) {
  if (!value) return '-';
  return dayjs(value).format('YYYY-MM-DD HH:mm');
}

export function statusColor(label) {
  const map = {
    上架: 'green',
    下架: 'default',
    待处理: 'gold',
    已出单: 'green',
    已失效: 'default',
    生效中: 'green',
    待生效: 'gold',
    已过期: 'default',
    已退保: 'red',
    待审核: 'gold',
    处理中: 'blue',
    已通过: 'green',
    已拒绝: 'red',
    已结案: 'default',
  };
  return map[label] || 'blue';
}

export function openInNewTab(url) {
  window.open(url, '_blank', 'noopener,noreferrer');
}
