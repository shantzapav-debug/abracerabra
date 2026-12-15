import { track } from '@vercel/analytics';

const FUNNEL = new Set([
  'view_home',
  'view_catalog',
  'view_product',
  'view_manufacturing',
  'view_live',
  'view_rfq',
  'add_to_quote',
  'rfq_submit',
  'rfq_submit_failed',
]);

export function trackFunnel(name, props = {}) {
  if (!FUNNEL.has(name)) return;
  const path = String(props.path || (typeof location !== 'undefined' ? location.pathname : '')).slice(0, 180);
  const product = props.product ? String(props.product).slice(0, 80) : '';
  const items = Number.isFinite(Number(props.items)) ? Number(props.items) : undefined;
  const detail = { path };
  if (product) detail.product = product;
  if (items !== undefined) detail.items = items;

  try {
    track(name, detail);
  } catch {
    /* analytics is optional */
  }

  const body = JSON.stringify({ name, ...detail });
  if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
    const blob = new Blob([body], { type: 'application/json' });
    if (navigator.sendBeacon('/api/track', blob)) return;
  }
  fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {});
}

export function funnelEventForPath(pathname) {
  if (pathname === '/') return 'view_home';
  if (pathname === '/catalog' || pathname.startsWith('/category/')) return 'view_catalog';
  if (pathname.startsWith('/product/')) return 'view_product';
  if (pathname.startsWith('/manufacturing')) return 'view_manufacturing';
  if (pathname.startsWith('/live')) return 'view_live';
  if (pathname.startsWith('/rfq-cart')) return 'view_rfq';
  return '';
}
