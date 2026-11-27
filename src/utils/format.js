export function formatCurrency(amount) {
  const num = Number(amount || 0);
  const formatted = Number.isInteger(num) ? num.toString() : num.toFixed(2);
  return `${formatted} ETB`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

export const ORDER_STATUS_META = {
  pending: {
    label: 'Pending Call',
    customerLabel: 'Pending Confirmation',
    badgeClass: 'badge-primary',
    icon: 'call',
    description: 'Order received — we will call you shortly to confirm.'
  },
  confirmed: {
    label: 'Confirmed',
    customerLabel: 'Confirmed',
    badgeClass: 'badge-kraft',
    icon: 'verified',
    description: 'Confirmed by phone and queued for crafting.'
  },
  preparing: {
    label: 'Being Prepared',
    customerLabel: 'Being Prepared',
    badgeClass: 'badge-warning',
    icon: 'content_cut',
    description: 'Your paper piece is currently being folded by hand.'
  },
  out_for_delivery: {
    label: 'Out for Delivery',
    customerLabel: 'Out for Delivery',
    badgeClass: 'badge-sage',
    icon: 'local_shipping',
    description: 'On the way to your dorm! Expect our second call shortly.'
  },
  delivered: {
    label: 'Delivered',
    customerLabel: 'Delivered',
    badgeClass: 'badge-sage',
    icon: 'check_circle',
    description: 'Delivered to your campus address.'
  },
  cancelled: {
    label: 'Cancelled',
    customerLabel: 'Cancelled',
    badgeClass: 'badge-error',
    icon: 'cancel',
    description: 'This order was cancelled.'
  }
};
