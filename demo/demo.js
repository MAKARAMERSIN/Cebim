// Sadece App Review ekran kaydi icin simulatorde kullanilir; magazaya giden surume eklenmez.
(() => {
  try {
    if (!localStorage.getItem('cebim2')) {
      localStorage.setItem('cebim2', JSON.stringify({v:3,butce:0,katSinir:{},islemler:[],odenen:{},hesaplar:[],kartlar:[],pin:null,notlar:[],hatirlaticilar:[],hedefler:[],sabitler:[],ozelKat:[],tema:'acik',bildirim:{acik:false,saat:'09:00',soruldu:true},bio:false,sonYedek:''}));
    }
  } catch (e) {}

  const sl = ms => new Promise(r => setTimeout(r, ms));
  const q = s => typeof s === 'string' ? document.querySelector(s) : s;
  let dot;
  function mkDot() {
    dot = document.createElement('div');
    dot.style.cssText = 'position:fixed;left:50%;top:85%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(90,90,90,.35);border:2px solid rgba(255,255,255,.9);box-shadow:0 0 0 1px rgba(0,0,0,.25);z-index:2147483647;pointer-events:none;opacity:0;transition:left .55s ease,top .55s ease,transform .12s,opacity .3s';
    document.body.appendChild(dot);
  }
  async function bekle(s, ms = 6000) { const t = Date.now(); while (!q(s) && Date.now() - t < ms) await sl(100); return q(s); }
  async function tap(s) {
    const el = await bekle(s);
    if (!el) { console.log('DEMO bulunamadi', s); return; }
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    await sl(450);
    const r = el.getBoundingClientRect();
    dot.style.opacity = '1';
    dot.style.left = (r.left + r.width / 2) + 'px';
    dot.style.top = (r.top + r.height / 2) + 'px';
    await sl(650);
    dot.style.transform = 'scale(.7)';
    await sl(140);
    el.click();
    dot.style.transform = 'scale(1)';
    await sl(750);
  }
  async function yaz(s, txt) {
    await tap(s);
    const el = q(s);
    el.focus();
    el.value = '';
    for (const ch of txt) { el.value += ch; el.dispatchEvent(new Event('input', { bubbles: true })); await sl(130); }
    await sl(400);
  }
  async function kaydir(sel, px, adim = 6) {
    const el = sel ? q(sel) : null;
    for (let i = 0; i < adim; i++) { el ? el.scrollBy({ top: px / adim, behavior: 'smooth' }) : window.scrollBy({ top: px / adim, behavior: 'smooth' }); await sl(260); }
  }
  async function islem({ gelir, tutar, kat, not }) {
    await tap('[data-a="ekle"]');
    await sl(500);
    if (gelir) await tap('[data-a="set"][data-k="tip"][data-v="gelir"]');
    await yaz('#f_tutar', tutar);
    await tap(`[data-a="set"][data-k="kat"][data-v="${kat}"]`);
    if (not) await yaz('#f_not', not);
    await tap('[data-a="formKaydet"]');
    await sl(1200);
  }
  async function sekme(k, px = 500) {
    await tap(`[data-a="sek"][data-v="${k}"]`);
    window.scrollTo({ top: 0 });
    await sl(1600);
    await kaydir(null, px);
    await sl(900);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    await sl(900);
  }

  async function demo() {
    mkDot();
    await sl(3500);                       // acilis: bos ozet ekrani
    await islem({ gelir: true, tutar: '42000', kat: 'maas', not: 'Maaş' });
    await islem({ tutar: '1850', kat: 'market', not: 'Haftalık market' });
    await islem({ tutar: '320', kat: 'yeme', not: 'Öğle yemeği' });
    await islem({ tutar: '12500', kat: 'kira', not: 'Ev kirası' });
    await kaydir(null, 700); await sl(1000); window.scrollTo({ top: 0, behavior: 'smooth' }); await sl(1200);
    await sekme('islemler', 300);
    await sekme('analiz', 700);
    await sekme('odemeler', 400);
    await sekme('hedefler', 300);
    await sekme('hesaplar', 300);
    await tap('[data-a="sek"][data-v="ozet"]');
    await sl(1200);
    await tap('.top [data-a="ayarlar"]');
    await sl(1200);
    await kaydir('#panel', 900, 8);
    await sl(1500);
    await kaydir('#panel', -900, 4);
    await sl(800);
    await tap('#panel .xbtn');
    dot.style.opacity = '0';
    await sl(3000);
    console.log('DEMO bitti');
    document.title = 'DEMO_BITTI';
  }
  window.addEventListener('load', () => demo().catch(e => console.log('DEMO hata', e)));
})();
