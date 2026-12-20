export function formatIDR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rp ${safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

export function formatShortDateID(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
  ];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDateTimeWIB(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const wib = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
  ];
  const hh = String(wib.getUTCHours()).padStart(2, '0');
  const mm = String(wib.getUTCMinutes()).padStart(2, '0');
  return `${wib.getUTCDate()} ${months[wib.getUTCMonth()]} ${wib.getUTCFullYear()}, ${hh}:${mm} WIB`;
}

export function getPaymentBadgeClasses(status: string): string {
  switch (status) {
    case 'Paid':
      return 'bg-success-container text-on-success-container';
    case 'Pending':
      return 'bg-warning-container text-on-warning-container';
    case 'Expired':
      return 'bg-light-error-container text-light-on-error-container';
    case 'Failed':
    case 'Cancelled':
    case 'Refunded':
      return 'bg-light-error-container text-light-on-error-container';
    default:
      return 'bg-light-surface-container text-light-on-surface-variant';
  }
}

export function getOrderStatusTextClass(status: string): string {
  switch (status) {
    case 'Processing':
      return 'text-light-primary';
    case 'Shipped':
    case 'Completed':
      return 'text-success';
    case 'Cancelled':
      return 'text-light-on-surface-variant';
    case 'New':
    default:
      return 'text-light-on-surface';
  }
}

export function getStockBadge(stock: number): { label: string; className: string } {
  if (stock <= 0) {
    return {
      label: 'Stok Habis',
      className: 'bg-light-error-container text-light-on-error-container',
    };
  }
  if (stock <= 3) {
    return {
      label: `Sisa ${stock} Unit`,
      className: 'bg-warning-container text-on-warning-container',
    };
  }
  return {
    label: `Stok Tersedia (${stock})`,
    className: 'bg-success-container text-on-success-container',
  };
}
