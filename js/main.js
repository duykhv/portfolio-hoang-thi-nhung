(() => {
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const html = document.documentElement, giam = matchMedia('(prefers-reduced-motion:reduce)').matches, TINH = giam && !html.classList.contains('bat');
const ng = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => Math.min(b, Math.max(a, v));

/* màn mở đầu: tự hết bằng CSS, chạm hoặc bấm phím thì bỏ qua */
const moDau = $('#mo-dau'); if (html.classList.contains('mo')) { const boQua = () => { html.classList.remove('mo'); moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); }; ['pointerdown', 'keydown', 'wheel'].forEach(k => addEventListener(k, boQua, { passive: true })); moDau.addEventListener('animationend', e => { if (e.target === moDau) { moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); } }); }

/* hiệu ứng luôn chạy; máy đang tắt hoạt ảnh thì có thêm nút để tắt */
if (giam) { const n = $('#hieuUng'); n.hidden = false; n.textContent = TINH ? 'Bật hiệu ứng' : 'Tắt hiệu ứng';
  n.onclick = () => { try { localStorage.setItem('hieu-ung', TINH ? '1' : '0') } catch (e) {} const u = new URL(location.href); u.searchParams.delete('hieuung'); if (TINH) u.searchParams.set('hieuung', '1'); u.hash = ''; location.href = u.href; }; }

/* đọc báo cáo ngay trong trang */
const hop = $('#hop'), kho = $('#hopTrang'); let nho = null, quaVT = false;
const tenTep = TEN.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/ /g, '-');
const moBai = (n, tr = 1) => { const [, ten, so] = BAI[n - 1]; $('#hopTen').textContent = `Bài ${n}. ${ten}`; const p = $('#hopPdf'); p.href = `assets/pdf/bai-${n}.pdf`; p.setAttribute('download', `${tenTep}-Bai-${n}.pdf`);
  $$('.hop-bai button').forEach(b => { const d = +b.dataset.bai === n; b.classList.toggle('dang', d); b.setAttribute('aria-pressed', d); });
  kho.replaceChildren(...Array.from({ length: so }, (_, i) => { const m = new Image(1240, 1754); m.loading = Math.abs(i + 1 - tr) < 2 ? 'eager' : 'lazy'; m.src = `assets/trang/b${n}-${i + 1}.webp`; m.alt = `Bài ${n}, trang ${i + 1} trên ${so}`; return m; }));
  if (!hop.open) { hop.showModal(); html.style.overflow = 'hidden'; if (!TINH && !quaVT) hop.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  kho.scrollTop = tr > 1 ? kho.children[tr - 1].offsetTop - kho.offsetTop - 6 : 0; };
document.addEventListener('click', e => { const b = e.target.closest('[data-bai]'); if (!b) return; if (!hop.contains(b)) nho = b; const mo = () => moBai(+b.dataset.bai, +(b.dataset.trang || 1));
  if (TINH || hop.open || !document.startViewTransition) return mo();
  /* trang nhỏ lớn dần thành báo cáo */
  const o = b.closest('.bai'), tu = b.matches('.nho') ? b : o && $('.nho', o); if (!tu) return mo(); quaVT = true; tu.style.viewTransitionName = 'bao-cao';
  const t = document.startViewTransition(() => { tu.style.viewTransitionName = ''; hop.style.viewTransitionName = 'bao-cao'; mo(); }); t.finished.finally(() => { hop.style.viewTransitionName = tu.style.viewTransitionName = ''; quaVT = false; }); });
$('#hopDong').onclick = () => hop.close(); hop.addEventListener('close', () => { html.style.overflow = ''; kho.replaceChildren(); nho && nho.focus({ preventScroll: true }); });
hop.addEventListener('click', e => { if (e.target === hop) hop.close(); });
const xem = $('#xem'); $$('[data-anh]').forEach(b => b.onclick = () => { const m = $('img', xem); m.src = b.dataset.anh; m.alt = $('img', b).alt; xem.showModal(); }); $('#xemDong').onclick = () => xem.close(); xem.addEventListener('click', e => { if (e.target === xem) xem.close(); });

/* mục đang xem */
const muc = $$('#nav nav a'), phan = muc.map(a => $(a.hash)), ket = $('#ket'); let DO = null, cho = false, cuV = -2;
const doc = () => { cho = false; if (!DO) DO = [...phan, ket].map(e => e.getBoundingClientRect().top + scrollY); const g = scrollY + innerHeight * .5, v = g > DO[3] ? -1 : g > DO[2] ? 2 : g > DO[1] ? 1 : g > DO[0] ? 0 : -1; html.classList.toggle('da-cuon', scrollY > 40);
  if (v !== cuV) { cuV = v; muc.forEach((a, k) => a.classList.toggle('dang', k === v)); } };
const goi = () => { if (!cho) { cho = true; requestAnimationFrame(doc); } }; addEventListener('scroll', goi, { passive: true }); new ResizeObserver(() => { DO = null; goi(); }).observe(document.body); addEventListener('resize', () => { DO = null; goi(); }); doc();
$$('[data-tre] > *').forEach(e => e.style.setProperty('--i', [...e.parentNode.children].indexOf(e)));
/* máy ảnh cuối trang: bấm thì chớp đèn, nhả ra một tấm ảnh */
const chong = $('#chong'), bam = $('#bam'), loeMan = document.createElement('i'); loeMan.className = 'loe-man'; document.body.append(loeMan); let dem = 0;
const loe = (e, m) => { if (TINH) return; $('.den-loe', e).animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(6)' }], { duration: 620, easing: 'ease-out' }); loeMan.animate([{ opacity: m }, { opacity: 0 }], { duration: 420, easing: 'ease-out' }); };
bam.addEventListener('click', () => { loe(bam, .8); const n = [1, 3, 4, 6, 2, 5][dem++ % 6], t = document.createElement('span'); t.className = 'pol tam'; t.append($(`#bai-${n} .canh`).cloneNode(true)); const h = document.createElement('i'); h.className = 'trang-hien'; t.append(h); const phia = dem % 2 ? 1 : -1, x = phia * ng(70, 190), g = ng(-20, 20); t.style.setProperty('--x', x + '%'); t.style.setProperty('--g', g + 'deg'); chong.append(t); if (chong.children.length > 8) chong.firstElementChild.remove();
  if (!TINH) { t.animate([{ transform: 'translateY(40%)' }, { transform: 'translateY(-62%)', offset: .45, easing: 'cubic-bezier(.4,0,.3,1)' }, { transform: `translate(${x}%,${ng(-24, 4)}%) rotate(${g}deg)` }], { duration: 1500, easing: 'ease-out' }).onfinish = () => {}; h.animate([{ opacity: 1 }, { opacity: 1, offset: .3 }, { opacity: 0 }], { duration: 3400 }); } });

if (TINH) return;

/* chuyển động chỉ chạy ở phần đang trên màn hình */
html.classList.add('cd');
const xemVung = new IntersectionObserver(ds => ds.forEach(d => { d.target.classList.toggle('song', d.isIntersecting); if (d.intersectionRatio > .2 || d.intersectionRect.height > innerHeight * .34) d.target.classList.add('da'); }), { threshold: [0, .1, .21, .35] });
const vung = $$('.vung'); vung.forEach(e => xemVung.observe(e));
/* chuột: --mx --my của phần đang xem, từ -1 tới 1 */
let choC = false, mx = 0, my = 0; const theoChuot = []; addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!choC && theoChuot.length) { choC = true; requestAnimationFrame(() => { choC = false; theoChuot.forEach(f => f(mx, my)); }); } }, { passive: true });
/* nghiêng theo chuột: đặt --rx --ry --px --py */
const nghieng = (e, q, k) => { e.addEventListener('pointermove', v => { if (v.pointerType === 'touch') return; const r = e.getBoundingClientRect(), x = (v.clientX - r.left) / r.width * 2 - 1, y = (v.clientY - r.top) / r.height * 2 - 1, s = q.style; s.setProperty('--ry', (x * k).toFixed(2) + 'deg'); s.setProperty('--rx', (-y * k).toFixed(2) + 'deg'); s.setProperty('--px', x.toFixed(3)); s.setProperty('--py', y.toFixed(3)); }); e.addEventListener('pointerleave', () => ['--rx', '--ry', '--px', '--py'].forEach(n => q.style.removeProperty(n))); };
/* cắt dán ở đầu trang lệch lớp theo chuột, bấm máy ảnh thì chớp đèn */
const dau = $('#dau'), cd = $('#catDan'); theoChuot.push((x, y) => { if (!dau.classList.contains('song')) return; cd.style.setProperty('--px', (x / innerWidth * 2 - 1).toFixed(3)); cd.style.setProperty('--py', (y / innerHeight * 2 - 1).toFixed(3)); });
const mayDau = $('.may-nut', dau); mayDau.addEventListener('click', () => { loe(mayDau, .75); $('.trang-hien', cd).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 2600, easing: 'ease-out' }); });
$$('.tranh').forEach(t => nghieng(t, t, 7));
/* khung ngắm đi theo chuột, mở rộng khi gặp chỗ bấm được */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) { const n = document.createElement('i'); n.className = 'ngam'; n.style.opacity = 0; document.body.append(n); let nx = 0, ny = 0, x = 0, y = 0, c = 1, cc = 1, ch = false; const di = () => { x += (nx - x) * .2; y += (ny - y) * .2; c += (cc - c) * .16; n.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${c.toFixed(3)})`; if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(cc - c) * 40 > .3) requestAnimationFrame(di); else ch = false; };
  addEventListener('pointermove', e => { if (hop.open) { n.style.opacity = 0; return; } if (n.style.opacity === '0') { x = e.clientX; y = e.clientY; } n.style.opacity = 1; nx = e.clientX; ny = e.clientY; cc = e.target.closest?.('a,button') ? 1.7 : 1; if (!ch) { ch = true; requestAnimationFrame(di); } }, { passive: true }); document.addEventListener('pointerleave', () => n.style.opacity = 0); }

})();
