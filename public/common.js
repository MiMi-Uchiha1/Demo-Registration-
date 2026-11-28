const fmtSlot = (s) => {
  const a = new Date(s.starts_at.replace(' ', 'T')), b = new Date(s.ends_at.replace(' ', 'T'));
  const t = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return `${a.toLocaleDateString('en-US')}, ${t(a)} – ${t(b)}`;
};
const api = async (url, opts) => {
  const res = await fetch(url, opts);
  return { status: res.status, data: await res.json().catch(() => ({})) };
};
