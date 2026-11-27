import { ORDER_STATUS_META } from '../utils/format';

export default function OrderStatusBadge({ status, customerView = false }) {
  const meta = ORDER_STATUS_META[status] || ORDER_STATUS_META.pending;
  return (
    <span className={`badge ${meta.badgeClass}`}>
      <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
        {meta.icon}
      </span>
      <span>{customerView ? meta.customerLabel : meta.label}</span>
    </span>
  );
}
