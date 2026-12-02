/* =====================================================================
   Injanda Trading — back office (Seller Centre)
   Loaded AFTER app.js.  app.js already provides: DB, persist(), find(), tracked(),
   stockMove(), me(), isAdmin(), cfg(), esc(), baht(), uid(), sha(), findUser(),
   imgTag(), isKey(), toast(), renderChrome(), route(), CATEGORIES (data.js).
   It calls: enterAdmin(), exitAdmin(), adShow(section), AD.sec, STATUS.
   ===================================================================== */

const STATUS = { new: 'New', confirmed: 'Confirmed', shipped: 'Shipped', done: 'Completed', cancelled: 'Cancelled' };
const AD = { sec: 'dash', q: '', cat: 'all', f: '', ost: '' };
const SECS = [['dash', 'Dashboard'], ['products', 'Products'], ['orders', 'Orders'], ['customers', 'Customers'], ['banners', 'Banners'], ['vouchers', 'Vouchers'], ['settings', 'Settings']];
const AD_ICON = {
  dash: '<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
  products: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  orders: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  customers: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  banners: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 15 5-4 4 3 3-2 6 4"/>',
  vouchers: '<path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  exit: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l-5-5 5-5M5 12h12"/>',
};
const adIc = k => `<svg class="i" viewBox="0 0 24 24">${AD_ICON[k]}</svg>`;
const fmtDate = d => { try { return new Date(d).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch { return ''; } };
const opts = (list, val) => list.map(([v, n]) => `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(n)}</option>`).join('');
const catOpts = (val, all) => opts((all ? [['all', 'All categories']] : []).concat(CATEGORIES.slice(1).map(c => [c.id, c.name])), val);
const me_ = () => me() ? me().user || me().name : 'admin';

/* ---------- Enter / leave ---------- */
function enterAdmin() {
  if (!isAdmin()) return;
  const a = $('#admin'); a.hidden = false; a.style.display = ''; document.body.style.overflow = 'hidden'; adShow(AD.sec);
}
function exitAdmin() {
  const a = $('#admin'); a.hidden = true; a.style.display = 'none'; a.innerHTML = ''; document.body.style.overflow = '';
  $('#adlg').classList.remove('on'); route(true);
}

/* ---------- Shell ---------- */
function adShow(sec) {
  if (!isAdmin()) return;
  AD.sec = sec; const title = Object.fromEntries(SECS)[sec];
  $('#admin').innerHTML = `<nav class="ad-side"><div class="ad-logo"><i>IN</i><b>Admin</b></div>
    ${SECS.map(([k, n]) => `<button class="${k === sec ? 'on' : ''}" data-ad="go" data-id="${k}">${adIc(k)}<span>${n}</span></button>`).join('')}
    <button data-ad="exit" style="margin-top:auto">${adIc('exit')}<span>Shop</span></button></nav>
    <div class="ad-main"><div class="ad-top"><h2>${title}</h2><span class="who">${esc(me()?.name || '')} · <a href="#/" data-ad="exit">View shop</a> · <a href="#/" data-logout>Log out</a></span></div>
    <div class="ad-body" id="adBody">${VIEWS[sec]()}</div></div>`;
  (AFTER[sec] || (() => {}))();
}

/* ---------- Dialog helpers ---------- */
const dlg = html => { $('#adlgBox').innerHTML = html; $('#adlg').classList.add('on'); };
const closeDlg = () => $('#adlg').classList.remove('on');
const shell = (title, body, foot) => `<form id="dlgForm"><div class="dlg-h"><h3>${title}</h3><button type="button" class="x" data-ad="close" aria-label="Close">✕</button></div><div class="dlg-b">${body}</div><div class="dlg-f">${foot}</div></form>`;
const cancelBtn = '<button type="button" class="btn ghost" data-ad="close">Cancel</button>';

/* ===================================================================
   DASHBOARD
   =================================================================== */
function vDash() {
  const low = +cfg().lowStock || 10, ps = DB.products, tr = ps.filter(tracked);
  const lows = tr.filter(p => p.stock <= low).sort((a, b) => a.stock - b.stock);
  const os = DB.orders, rev = os.filter(o => o.status !== 'cancelled').reduce((a, o) => a + (+o.total || 0), 0), nw = os.filter(o => o.status === 'new').length;
  const cats = CATEGORIES.slice(1).map(c => [c.name, ps.filter(p => p.cat === c.id).length]), mx = Math.max(1, ...cats.map(c => c[1]));
  const recent = [...os].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 6);
  return `<div class="kpis">
    <div class="kpi"><span>Products</span><b>${ps.length}</b><small>${ps.filter(p => p.hidden).length} hidden</small></div>
    <div class="kpi"><span>Low / out of stock</span><b>${lows.length}</b><small>level ≤ ${low}</small></div>
    <div class="kpi"><span>New orders</span><b>${nw}</b><small>${os.length} in total</small></div>
    <div class="kpi"><span>Order value</span><b>${baht(rev)}</b><small>excl. cancelled</small></div>
    <div class="kpi"><span>Customers</span><b>${DB.users.filter(u => u.role !== 'admin').length}</b><small>registered</small></div></div>
  <div class="two-col">
    <div class="panel"><h4>Recent orders</h4>${recent.length ? recent.map(o => `<div class="lrow"><span><a data-ad="oview" data-id="${esc(o.ref)}" style="cursor:pointer"><b style="font-size:1rem">${esc(o.ref)}</b></a><br><small class="muted">${esc(o.customer?.name || '')} · ${fmtDate(o.date)}</small></span><span class="pill ${o.status}">${STATUS[o.status] || o.status}</span><b>${o.total ? baht(o.total) : 'Quote'}</b></div>`).join('') : '<p class="muted">No orders yet.</p>'}</div>
    <div class="panel"><h4>Low stock</h4>${lows.length ? lows.slice(0, 8).map(p => `<div class="lrow"><span>${esc(p.name)}<br><small class="muted">${esc(p.sku)}</small></span><b class="${p.stock <= 0 ? 'neg' : ''}">${p.stock}</b><button class="btn sm" data-ad="pstock" data-id="${esc(p.id)}">Add stock</button></div>`).join('') : '<p class="muted">All tracked items are above the low-stock level.</p>'}</div></div>
  <div class="panel"><h4>Products by category</h4>${cats.map(([n, c]) => `<div class="hbar"><span>${esc(n)}</span><div><i style="width:${c / mx * 100}%"></i></div><b>${c}</b></div>`).join('')}</div>`;
}

/* ===================================================================
   PRODUCTS
   =================================================================== */
function prodRows() {
  const q = AD.q.trim().toLowerCase(), low = +cfg().lowStock || 10;
  const l = DB.products.filter(p => (AD.cat === 'all' || p.cat === AD.cat) && (!q || `${p.name} ${p.sku}`.toLowerCase().includes(q))
    && (!AD.f || (AD.f === 'low' && tracked(p) && p.stock > 0 && p.stock <= low) || (AD.f === 'out' && tracked(p) && p.stock <= 0) || (AD.f === 'hidden' && p.hidden) || (AD.f === 'untracked' && p.kind === 'part' && !tracked(p))));
  if (!l.length) return '<tr><td colspan="7" class="muted" style="text-align:center;padding:2rem">No products found. Click “+ Add product”.</td></tr>';
  return l.map(p => {
    const stock = p.kind === 'service' ? '<span class="muted">Service</span>' : tracked(p) ? `<b>${p.stock}</b>${p.stock <= 0 ? '<span class="lowtag out">Out</span>' : p.stock <= low ? '<span class="lowtag">Low</span>' : ''}` : '<span class="muted">Not tracked</span>';
    return `<tr><td class="th">${imgTag(p.img, p.name)}</td><td><b>${esc(p.name)}</b><small>${esc(p.sku)} · ${p.kind === 'service' ? 'Service' : 'Product'}</small></td><td>${esc(catName(p.cat))}</td>
      <td>${+p.price > 0 ? baht(p.price) + (p.old > p.price ? `<small><s>${baht(p.old)}</s></small>` : '') : '<span class="muted">Quote</span>'}</td><td>${stock}</td>
      <td><label class="sw"><input type="checkbox" data-vis="${esc(p.id)}" ${p.hidden ? '' : 'checked'}><i></i></label></td>
      <td class="acts">${p.kind === 'part' ? `<button class="btn sm" data-ad="pstock" data-id="${esc(p.id)}">Stock</button>` : ''}<button class="btn ghost sm" data-ad="pedit" data-id="${esc(p.id)}">Edit</button><button class="btn ghost sm red" data-ad="pdel" data-id="${esc(p.id)}">Delete</button></td></tr>`;
  }).join('');
}
function vProducts() {
  return `<div class="bar-row"><input class="in" id="adQ" placeholder="Search name or SKU" value="${esc(AD.q)}">
    <select class="in" id="adCat">${catOpts(AD.cat, true)}</select>
    <select class="in" id="adF">${opts([['', 'All stock levels'], ['low', 'Low stock'], ['out', 'Out of stock'], ['untracked', 'Stock not tracked'], ['hidden', 'Hidden']], AD.f)}</select>
    <span class="grow"></span><button class="btn" data-ad="padd">+ Add product</button><button class="btn ghost red" data-ad="pall">Delete all products</button></div>
  <div class="panel np"><table class="tbl prod"><thead><tr><th></th><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Shown</th><th></th></tr></thead><tbody id="adTb">${prodRows()}</tbody></table></div>`;
}

/* ---------- Image picker (paste / drop / choose file / URL) ---------- */
const PK = { val: '', blob: null };
function pkHTML(v) {
  PK.val = v || ''; PK.blob = null;
  return `<div class="pk" id="pk" tabindex="0"><div class="pk-prev" id="pkPrev">${v ? imgTag(v, '', false) : ''}<span class="pk-hint">Paste (Ctrl+V) · drop · or choose a file</span></div>
    <div class="pk-in"><div class="pk-btns"><button type="button" class="btn ghost sm" data-ad="pkfile">Choose file…</button><button type="button" class="btn ghost sm red" data-ad="pkclear">Remove photo</button></div>
    <input class="pk-url" id="pkUrl" placeholder="…or paste an image link (https://…)" value="${esc(v && !isKey(v) ? v : '')}"><input type="file" id="pkFile" accept="image/*" hidden>
    <small class="muted">Photos are resized to max 1200 px and uploaded to Supabase Storage.</small></div></div>`;
}
const pkPrev = h => { $('#pkPrev').innerHTML = (h || '') + '<span class="pk-hint">Paste (Ctrl+V) · drop · or choose a file</span>'; };
async function pkLoad(file) {
  if (!file || !/^image\//.test(file.type)) return toast('Please choose an image file');
  try {
    const bmp = await createImageBitmap(file), s = Math.min(1, 1200 / Math.max(bmp.width, bmp.height)), w = Math.round(bmp.width * s), h = Math.round(bmp.height * s);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; x.drawImage(bmp, 0, 0, w, h);
    PK.blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.88)); PK.val = '';
    if ($('#pkUrl')) $('#pkUrl').value = ''; pkPrev(`<img src="${URL.createObjectURL(PK.blob)}" alt="">`);
  } catch (e) { toast('Could not read that image'); }
}
const blobToData = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
async function pkResolve() {
  if (!PK.blob) return PK.val;
  const name = `${uid('img')}.jpg`;
  try {
    const { error } = await supabase.storage.from('product-images').upload(name, PK.blob, { contentType: 'image/jpeg', upsert: false });
    if (error) throw error;
    return supabase.storage.from('product-images').getPublicUrl(name).data.publicUrl;
  } catch (e) { console.warn('Storage upload failed, keeping the photo inside the record', e); toast('Storage upload failed — photo saved inside the record instead'); return blobToData(PK.blob); }
}

/* ---------- Add / edit product ---------- */
function prodDialog(id) {
  const p = id ? find(id) : null;
  const d = p || { cat: CATEGORIES[1].id, kind: 'part', name: '', sku: '', price: 0, old: 0, stock: null, unit: '', desc: '', spec: {}, img: '', hidden: false };
  dlg(shell(p ? 'Edit product' : 'Add product', `<div class="fgrid">
    <label class="full">Name<input class="in" name="name" required value="${esc(d.name)}"></label>
    <label>SKU<input class="in" name="sku" value="${esc(p ? d.sku : '')}" placeholder="Auto"></label>
    <label>Category<select class="in" name="cat">${catOpts(d.cat)}</select></label>
    <label>Type<select class="in" name="kind">${opts([['part', 'Product / part'], ['service', 'Service']], d.kind)}</select></label>
    <label>Stock <small class="muted">blank = not tracked</small><input class="in" name="stock" type="number" min="0" step="1" value="${tracked(d) ? d.stock : ''}" placeholder="Not tracked"></label>
    <label>Price ฿ <small class="muted">0 = request a quote</small><input class="in" name="price" type="number" min="0" step="any" value="${+d.price || 0}"></label>
    <label>Old price ฿ <small class="muted">shows a discount</small><input class="in" name="old" type="number" min="0" step="any" value="${+d.old || 0}"></label>
    <label>Unit label<input class="in" name="unit" value="${esc(d.unit)}" placeholder="e.g. per piece"></label>
    <label class="full">Description<textarea class="in" name="desc" rows="4">${esc(d.desc)}</textarea></label>
    <label class="full">Specifications <small class="muted">one per line — Name: value</small><textarea class="in" name="spec" rows="4">${esc(Object.entries(d.spec || {}).map(([k, v]) => `${k}: ${v}`).join('\n'))}</textarea></label>
    <div class="full"><b style="font-size:.8125rem">Photo</b>${pkHTML(d.img)}</div>
    <label class="full" style="display:flex;gap:.6rem;align-items:center"><input type="checkbox" name="hidden" style="width:auto;min-height:0" ${d.hidden ? 'checked' : ''}> Hide from the shop</label></div><p class="err" id="dErr"></p>`,
    `${cancelBtn}<button class="btn" id="dSave">Save</button>`));
  $('#dlgForm').onsubmit = async e => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)), btn = $('#dSave'); btn.disabled = true; btn.textContent = 'Saving…'; $('#dErr').textContent = '';
    try {
      const img = await pkResolve(), spec = {};
      f.spec.split('\n').forEach(l => { const i = l.indexOf(':'); if (i > 0 && l.slice(i + 1).trim()) spec[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
      const raw = String(f.stock).trim(), ns = f.kind === 'part' && raw !== '' ? Math.max(0, Math.floor(+raw || 0)) : null;
      const o = p || { id: uid('p'), log: [], v: 2 };
      Object.assign(o, { name: f.name.trim(), cat: f.cat, kind: f.kind, price: Math.max(0, +f.price || 0), old: Math.max(0, +f.old || 0), unit: f.unit.trim(), desc: f.desc.trim(), spec, img, hidden: !!f.hidden, v: 2 });
      o.sku = (f.sku || '').trim() || String(o.id).toUpperCase();
      const prev = p && tracked(p) ? +p.stock : null;
      if (ns === null) o.stock = null;
      else if (prev === null) { o.stock = 0; if (ns > 0) stockMove(o, ns, p ? 'Stock tracking started' : 'Opening stock', me_()); }
      else if (ns !== prev) stockMove(o, ns - prev, 'Edited in product form', me_());
      if (!p) DB.products.unshift(o);
      persist(); closeDlg(); toast(p ? 'Product saved' : 'Product added'); adShow('products');
    } catch (x) { $('#dErr').textContent = x.message || 'Could not save'; btn.disabled = false; btn.textContent = 'Save'; }
  };
}

/* ---------- Stock dialog ---------- */
function stockDialog(id) {
  const p = find(id); if (!p) return;
  const hist = (p.log || []).map(l => `<li><span>${fmtDate(l.t)}${l.n ? ' · ' + esc(l.n) : ''}${l.by ? ' · ' + esc(l.by) : ''}</span><b class="${l.d >= 0 ? 'pos' : 'neg'}">${l.d > 0 ? '+' : ''}${l.d} → ${l.to}</b></li>`).join('');
  dlg(shell('Stock · ' + esc(p.name), `<div class="kv"><span>Current stock</span><b>${tracked(p) ? p.stock : 'Not tracked yet'}</b><span>Low-stock level</span><b>${+cfg().lowStock || 10}</b></div>
    <div class="fgrid"><label>Action<select class="in" name="mode"><option value="add">Receive stock (add)</option><option value="sub">Remove stock</option><option value="set">Set exact count</option></select></label>
    <label>Quantity<input class="in" name="qty" type="number" min="0" step="1" required value="1"></label>
    <label class="full">Note<input class="in" name="note" placeholder="e.g. Supplier delivery, damaged, stock count"></label></div>
    <div class="chips" style="margin-top:.75rem">${[1, 5, 10, 50, 100].map(n => `<button type="button" data-ad="chip" data-id="${n}">+${n}</button>`).join('')}</div><p class="err" id="dErr"></p>
    <h4 style="margin-top:1rem;font-family:var(--fd);text-transform:uppercase">History</h4><ul class="hist">${hist || '<li class="muted">No movements yet.</li>'}</ul>`,
    `${cancelBtn}<button class="btn">Apply</button>`));
  $('#dlgForm').onsubmit = e => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)), n = Math.max(0, Math.floor(+f.qty || 0)), cur = tracked(p) ? +p.stock : 0;
    const d = f.mode === 'add' ? n : f.mode === 'sub' ? -n : n - cur;
    if (!d && tracked(p)) return ($('#dErr').textContent = 'Nothing to change.');
    if (f.mode === 'sub' && n > cur) return ($('#dErr').textContent = `Only ${cur} in stock.`);
    if (!tracked(p)) p.stock = 0;
    stockMove(p, d, f.note.trim() || { add: 'Stock received', sub: 'Stock removed', set: 'Stock count' }[f.mode], me_());
    persist(); closeDlg(); toast(`Stock updated: ${p.stock} in stock`); adShow(AD.sec);
  };
}

/* ===================================================================
   ORDERS
   =================================================================== */
function setStatus(o, st) {
  if (o.status === st) return;
  const was = o.status === 'cancelled', now = st === 'cancelled';
  if (was !== now) (o.items || []).forEach(i => { const p = find(i.id); if (p && tracked(p)) stockMove(p, now ? +i.qty : -i.qty, (now ? 'Cancelled ' : 'Reinstated ') + o.ref, me_()); });
  o.status = st; persist();
}
function vOrders() {
  const l = DB.orders.filter(o => !AD.ost || o.status === AD.ost).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return `<div class="bar-row"><select class="in" id="oSt">${opts([['', 'All statuses']].concat(Object.entries(STATUS)), AD.ost)}</select><span class="muted">${l.length} order(s)</span></div>
  <div class="panel np"><table class="tbl"><thead><tr><th>Ref</th><th>Date</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>
  ${l.length ? l.map(o => `<tr><td><a data-ad="oview" data-id="${esc(o.ref)}">${esc(o.ref)}</a><small>${o.type === 'quote' ? 'Quote request' : 'Order'}</small></td><td>${fmtDate(o.date)}</td><td>${esc(o.customer?.name || '')}<small>${esc(o.customer?.phone || '')}</small></td>
    <td>${(o.items || []).reduce((a, i) => a + (+i.qty || 0), 0)}</td><td>${o.total ? baht(o.total) : '<span class="muted">Quote</span>'}</td>
    <td><select class="in sm st-${o.status}" data-ostat="${esc(o.ref)}">${opts(Object.entries(STATUS), o.status)}</select></td>
    <td class="acts"><button class="btn ghost sm" data-ad="oview" data-id="${esc(o.ref)}">View</button><button class="btn ghost sm red" data-ad="odel" data-id="${esc(o.ref)}">Delete</button></td></tr>`).join('') : '<tr><td colspan="7" class="muted" style="text-align:center;padding:2rem">No orders yet.</td></tr>'}</tbody></table></div>`;
}
function orderDialog(ref) {
  const o = DB.orders.find(x => x.ref === ref); if (!o) return; const c = o.customer || {};
  dlg(shell('Order ' + esc(o.ref), `<div class="kv"><span>Date</span><b>${fmtDate(o.date)}</b><span>Customer</span><b>${esc(c.name)}${c.company ? ' · ' + esc(c.company) : ''}</b><span>Phone</span><b>${esc(c.phone)}</b><span>Email</span><b>${esc(c.email)}</b><span>Address</span><b>${esc(c.addr || '—')}</b><span>Note</span><b>${esc(c.note || '—')}</b></div>
    <table class="tbl"><thead><tr><th>Item</th><th>Qty</th><th>Price</th></tr></thead><tbody>${(o.items || []).map(i => `<tr><td>${esc(i.name)}<small>${esc(i.sku || '')}</small></td><td>${i.qty}</td><td>${+i.price ? baht(i.price * i.qty) : 'Quote'}</td></tr>`).join('') || '<tr><td colspan="3" class="muted">Quote request — no items</td></tr>'}</tbody></table>
    <div class="kv tot"><span>Subtotal</span><b>${baht(o.sub)}</b>${o.disc ? `<span>Voucher ${esc(o.code)}</span><b>−${baht(o.disc)}</b>` : ''}<span>Shipping</span><b>${baht(o.ship)}</b><span>Total</span><b>${baht(o.total)}</b></div>
    <label class="fgrid one">Status<select class="in" name="st">${opts(Object.entries(STATUS), o.status)}</select></label>`, `${cancelBtn}<button class="btn">Save status</button>`));
  $('#dlgForm').onsubmit = e => { e.preventDefault(); setStatus(o, new FormData(e.target).get('st')); closeDlg(); toast('Order updated'); adShow(AD.sec); };
}

/* ===================================================================
   CUSTOMERS
   =================================================================== */
function vCustomers() {
  const l = DB.users.filter(u => u.role !== 'admin');
  return `<div class="panel np"><table class="tbl"><thead><tr><th>Name</th><th>Username</th><th>Contact</th><th>Orders</th><th>Spent</th><th>Joined</th><th></th></tr></thead><tbody>
  ${l.length ? l.map(u => { const os = DB.orders.filter(o => o.uid === u.id && o.status !== 'cancelled'); return `<tr><td><b>${esc(u.name)}</b></td><td>${esc(u.user)}</td><td>${esc(u.email)}<small>${esc(u.phone)}</small></td><td>${os.length}</td><td>${baht(os.reduce((a, o) => a + (+o.total || 0), 0))}</td><td>${u.at ? fmtDate(u.at) : ''}</td><td class="acts"><button class="btn ghost sm red" data-ad="cdel" data-id="${esc(u.id)}">Delete</button></td></tr>`; }).join('') : '<tr><td colspan="7" class="muted" style="text-align:center;padding:2rem">No customers yet.</td></tr>'}</tbody></table></div>`;
}

/* ===================================================================
   BANNERS
   =================================================================== */
function vBanners() {
  const card = b => `<div class="panel bcard"><div class="slide ${b.slot === 'side' ? 'sd' : ''} on" style="--bg:${esc(b.bg)};position:relative;min-height:9rem;border-radius:var(--rs);overflow:hidden"><div class="st"><em>${esc(b.tag)}</em><h2 style="font-size:1.2rem">${esc(b.title)}</h2><p>${esc(b.sub)}</p></div>${imgTag(b.img, '', false)}</div>
    <div class="bhead"><span class="pill">${b.slot === 'main' ? 'Main slider' : 'Side tile'} · ${esc(catName(b.cat) || 'All')}</span><span><button class="btn ghost sm" data-ad="bedit" data-id="${esc(b.id)}">Edit</button> <button class="btn ghost sm red" data-ad="bdel" data-id="${esc(b.id)}">Delete</button></span></div></div>`;
  return `<div class="bar-row"><span class="muted">Main slider: any number · Side tiles: first 3 are shown</span><span class="grow"></span><button class="btn" data-ad="badd">+ Add banner</button></div>
  <div class="bgrid">${DB.banners.map(card).join('') || '<div class="empty">No banners.</div>'}</div>`;
}
function bannerDialog(id) {
  const b = id ? DB.banners.find(x => x.id === id) : null, d = b || { slot: 'main', tag: '', title: '', sub: '', bg: '#0f1b2d', cat: 'all', img: '' };
  dlg(shell(b ? 'Edit banner' : 'Add banner', `<div class="fgrid"><label>Position<select class="in" name="slot">${opts([['main', 'Main slider'], ['side', 'Side tile']], d.slot)}</select></label>
    <label>Links to category<select class="in" name="cat">${catOpts(d.cat, true)}</select></label>
    <label>Small tag<input class="in" name="tag" value="${esc(d.tag)}"></label><label>Background colour<input class="in" name="bg" type="color" value="${esc(d.bg)}"></label>
    <label class="full">Title<input class="in" name="title" required value="${esc(d.title)}"></label><label class="full">Sub-title<input class="in" name="sub" value="${esc(d.sub)}"></label>
    <div class="full"><b style="font-size:.8125rem">Image</b>${pkHTML(d.img)}</div></div><p class="err" id="dErr"></p>`, `${cancelBtn}<button class="btn" id="dSave">Save</button>`));
  $('#dlgForm').onsubmit = async e => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)), btn = $('#dSave'); btn.disabled = true;
    try { const img = await pkResolve(), o = b || { id: uid('b') }; Object.assign(o, { slot: f.slot, cat: f.cat, tag: f.tag.trim(), title: f.title.trim(), sub: f.sub.trim(), bg: f.bg, img }); if (!b) DB.banners.push(o); persist(); closeDlg(); toast('Banner saved'); adShow('banners'); }
    catch (x) { $('#dErr').textContent = x.message || 'Could not save'; btn.disabled = false; }
  };
}

/* ===================================================================
   VOUCHERS
   =================================================================== */
function vVouchers() {
  return `<div class="panel"><h4>New voucher</h4><form id="vForm" class="vform"><input class="in" name="code" placeholder="CODE" required style="text-transform:uppercase">
    <select class="in" name="type"><option value="pct">Percent %</option><option value="fix">Fixed ฿</option></select><input class="in" name="val" type="number" min="1" step="any" placeholder="Value" required><input class="in" name="min" type="number" min="0" step="any" placeholder="Min spend ฿"><button class="btn">Add</button></form><p class="err" id="vErr"></p></div>
  <div class="panel np"><table class="tbl"><thead><tr><th>Code</th><th>Discount</th><th>Min spend</th><th>Active</th><th></th></tr></thead><tbody>${DB.vouchers.length ? DB.vouchers.map((v, i) => `<tr><td><b>${esc(v.code)}</b></td><td>${v.pct ? v.pct + '%' : baht(v.fix)}</td><td>${v.min ? baht(v.min) : '—'}</td><td><label class="sw"><input type="checkbox" data-von="${i}" ${v.on ? 'checked' : ''}><i></i></label></td><td class="acts"><button class="btn ghost sm red" data-ad="vdel" data-id="${i}">Delete</button></td></tr>`).join('') : '<tr><td colspan="5" class="muted" style="text-align:center;padding:2rem">No vouchers yet.</td></tr>'}</tbody></table></div>`;
}

/* ===================================================================
   SETTINGS
   =================================================================== */
function vSettings() {
  const c = cfg(), u = me() || {};
  return `<div class="two-col"><div class="panel"><h4>Store</h4><form id="sForm" class="fgrid one">
    <label>Store name<input class="in" name="storeName" value="${esc(c.storeName)}"></label><label>Logo sub-title<input class="in" name="logoSub" value="${esc(c.logoSub)}"></label>
    <label>Tagline (footer)<input class="in" name="tagline" value="${esc(c.tagline)}"></label><label>Announcement bar<input class="in" name="announce" value="${esc(c.announce)}"></label>
    <label>Phone<input class="in" name="phone" value="${esc(c.phone)}"></label><label>Email<input class="in" name="email" value="${esc(c.email)}"></label><label>Address<input class="in" name="address" value="${esc(c.address)}"></label>
    <label>Free shipping from ฿<input class="in" name="freeShip" type="number" min="0" value="${+c.freeShip || 0}"></label><label>Shipping fee ฿<input class="in" name="shipFee" type="number" min="0" value="${+c.shipFee || 0}"></label>
    <label>Low-stock alert level<input class="in" name="lowStock" type="number" min="0" value="${+c.lowStock || 0}"></label><button class="btn">Save settings</button></form></div>
  <div class="panel"><h4>Administrator login</h4><form id="aForm" class="fgrid one"><label>Username<input class="in" name="user" required value="${esc(u.user)}"></label><label>Display name<input class="in" name="name" required value="${esc(u.name)}"></label>
    <label>New password<input class="in" name="pass" type="password" placeholder="Leave blank to keep" minlength="4"></label><p class="err" id="aErr"></p><button class="btn">Save login</button></form>
    <p class="muted" style="margin-top:1rem;font-size:.8rem">Change the default <b>123 / 123</b> login now.</p></div></div>`;
}

/* ---------- Section wiring ---------- */
const VIEWS = { dash: vDash, products: vProducts, orders: vOrders, customers: vCustomers, banners: vBanners, vouchers: vVouchers, settings: vSettings };
const AFTER = {
  vouchers() {
    $('#vForm').onsubmit = e => {
      e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)), code = f.code.trim().toUpperCase();
      if (DB.vouchers.some(v => v.code === code)) return ($('#vErr').textContent = 'That code already exists.');
      const v = { code, on: true, min: +f.min || 0 }; f.type === 'pct' ? (v.pct = Math.min(100, +f.val)) : (v.fix = +f.val); DB.vouchers.push(v); persist(); toast('Voucher added'); adShow('vouchers');
    };
  },
  settings() {
    $('#sForm').onsubmit = e => {
      e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
      ['freeShip', 'shipFee', 'lowStock'].forEach(k => f[k] = Math.max(0, +f[k] || 0)); DB.settings = { ...DB.settings, ...f };
      persist(); renderChrome(); toast('Settings saved');
    };
    $('#aForm').onsubmit = async e => {
      e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)), u = me(), err = $('#aErr'); err.textContent = '';
      try {
        const nu = f.user.trim(); if (nu !== u.user) { const ex = await findUser(nu); if (ex && ex.id !== u.id) throw new Error('That username is already taken.'); }
        u.user = nu; u.name = f.name.trim(); if (f.pass) u.pass = await sha(f.pass); persist(); renderChrome(); toast('Login saved');
      } catch (x) { err.textContent = x.message || 'Could not save'; }
    };
  },
};

/* ---------- Events ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-ad]'), inAdmin = e.target.closest('#admin') || e.target.closest('#adlg');
  if (e.target.id === 'adlg') return closeDlg();
  if (!el || !inAdmin) return;
  const a = el.dataset.ad, id = el.dataset.id;
  if (a === 'go') return adShow(id);
  if (a === 'exit') { e.preventDefault(); return exitAdmin(); }
  if (a === 'close') return closeDlg();
  if (a === 'padd') return prodDialog();
  if (a === 'pedit') return prodDialog(id);
  if (a === 'pstock') return stockDialog(id);
  if (a === 'pdel') { const p = find(id); if (p && confirm(`Delete “${p.name}”? This cannot be undone.`)) { DB.products = DB.products.filter(x => String(x.id) !== String(id)); persist(); toast('Product deleted'); adShow(AD.sec); } return; }
  if (a === 'pall') { if (DB.products.length && confirm(`Delete ALL ${DB.products.length} products? This cannot be undone.`)) { DB.products = []; persist(); toast('All products deleted'); adShow('products'); } return; }
  if (a === 'chip') { const f = $('#dlgForm'); if (f) { f.elements.qty.value = id; f.elements.mode.value = 'add'; } return; }
  if (a === 'oview') return orderDialog(id);
  if (a === 'odel') { if (confirm(`Delete order ${id}?`)) { DB.orders = DB.orders.filter(o => o.ref !== id); persist(); toast('Order deleted'); adShow('orders'); } return; }
  if (a === 'cdel') { const u = DB.users.find(x => x.id === id); if (u && u.role !== 'admin' && confirm(`Delete customer “${u.name}”?`)) { DB.users = DB.users.filter(x => x.id !== id); persist(); toast('Customer deleted'); adShow('customers'); } return; }
  if (a === 'badd') return bannerDialog();
  if (a === 'bedit') return bannerDialog(id);
  if (a === 'bdel') { if (confirm('Delete this banner?')) { DB.banners = DB.banners.filter(b => b.id !== id); persist(); adShow('banners'); } return; }
  if (a === 'vdel') { if (confirm('Delete this voucher?')) { DB.vouchers.splice(+id, 1); persist(); adShow('vouchers'); } return; }
  if (a === 'pkfile') return $('#pkFile').click();
  if (a === 'pkclear') { PK.val = ''; PK.blob = null; if ($('#pkUrl')) $('#pkUrl').value = ''; return pkPrev(''); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'adQ') { AD.q = t.value; $('#adTb').innerHTML = prodRows(); }
  if (t.id === 'pkUrl') { PK.val = t.value.trim(); PK.blob = null; pkPrev(PK.val ? imgTag(PK.val, '', false) : ''); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'adCat') { AD.cat = t.value; $('#adTb').innerHTML = prodRows(); }
  if (t.id === 'adF') { AD.f = t.value; $('#adTb').innerHTML = prodRows(); }
  if (t.id === 'oSt') { AD.ost = t.value; adShow('orders'); }
  if (t.id === 'pkFile') pkLoad(t.files[0]);
  if (t.dataset.vis) { const p = find(t.dataset.vis); if (p) { p.hidden = !t.checked; persist(); toast(p.hidden ? 'Hidden from shop' : 'Visible in shop'); } }
  if (t.dataset.von !== undefined) { const v = DB.vouchers[+t.dataset.von]; if (v) { v.on = t.checked; persist(); } }
  if (t.dataset.ostat) { const o = DB.orders.find(x => x.ref === t.dataset.ostat); if (o) { setStatus(o, t.value); t.className = `in sm st-${o.status}`; toast('Status updated'); } }
});
/* paste / drop an image into the picker */
document.addEventListener('paste', e => {
  if (!$('#adlg').classList.contains('on') || !$('#pk')) return;
  const f = [...(e.clipboardData?.files || [])].find(x => /^image\//.test(x.type)); if (f) { e.preventDefault(); pkLoad(f); }
});
document.addEventListener('dragover', e => { if ($('#pk') && e.target.closest('#pk')) { e.preventDefault(); $('#pkPrev')?.classList.add('drag'); } });
document.addEventListener('dragleave', () => $('#pkPrev')?.classList.remove('drag'));
document.addEventListener('drop', e => { if ($('#pk') && e.target.closest('#pk')) { e.preventDefault(); $('#pkPrev')?.classList.remove('drag'); pkLoad(e.dataTransfer.files[0]); } });

/* ---------- Visible "Admin" button in the header (only for administrators) ---------- */
function ensureAdminBtn() {
  const box = $('.actions'); if (!box) return;
  let b = $('#adminBtn');
  if (!isAdmin()) { if (b) b.remove(); return; }
  if (!b) {
    b = document.createElement('button'); b.id = 'adminBtn'; b.className = 'act'; b.type = 'button';
    b.innerHTML = `<svg class="i" viewBox="0 0 24 24">${AD_ICON.settings}</svg><span>Admin</span>`;
    b.onclick = enterAdmin; box.insertBefore(b, box.firstChild);
  }
}
/* One login for everybody: an administrator who logs in (or reloads the page while logged in)
   is taken straight to the back office; customers stay in the shop. "View shop" leaves it. */
let adAuto = false;
{
  const _chrome = renderChrome;
  renderChrome = function () {
    _chrome(); ensureAdminBtn();
    if (!adAuto && isAdmin()) { adAuto = true; if (['', 'login', 'register', 'account'].includes(location.hash.replace(/^#\/?/, '').split('?')[0])) enterAdmin(); }
  };
}
window.addEventListener('load', () => setTimeout(ensureAdminBtn, 600));

/* keep the (empty) panel hidden until an administrator opens it */
{ const a = $('#admin'); if (a && a.hidden) a.style.display = 'none'; }
