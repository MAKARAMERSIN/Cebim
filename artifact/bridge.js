// Sadece claude.ai onizleme surumu icin: veriyi hesaba kaydeder (cihazlar arasi) ve yedek indirmeyi calistirir.
(() => {
  const KEY = 'cebim2', TK = 'cebim2_t';
  let C = null;
  const claudeBekle = async () => { for (let i = 0; i < 100 && !(window.claude && window.claude.use); i++) await new Promise(r => setTimeout(r, 100)); return (window.claude && window.claude.use) ? window.claude : null; };
  let ls = null;
  try { ls = window.localStorage; } catch (e) {}
  const lget = k => { try { return ls ? ls.getItem(k) : null; } catch (e) { return null; } };
  const orig = Storage.prototype.setItem;
  const lset = (k, v) => { try { ls && orig.call(ls, k, v); } catch (e) {} };

  const t0 = Number(lget(TK)) || 0; // uygulama acilmadan onceki son kayit zamani
  let docRef = null, hazir = false, bekleyen = null, zam = null;
  async function gonder() {
    zam = null;
    if (!docRef || !hazir || bekleyen == null) return;
    const veri = bekleyen; bekleyen = null;
    try { await docRef.set({ t: Number(lget(TK)) || Date.now(), json: veri }); } catch (e) { console.log('Cebim bulut kaydi olmadi', e && e.code); }
  }
  // Uygulama her kaydettiginde zaman damgasi koy ve buluta gondermeyi planla
  Storage.prototype.setItem = function (k, v) {
    orig.call(this, k, v);
    if (k === KEY && this === ls) {
      if (!hazir) return; // bulut okunmadan once (acilistaki otomatik kayit) damga koyma
      orig.call(this, TK, String(Date.now()));
      bekleyen = v;
      clearTimeout(zam); zam = setTimeout(gonder, 1200);
    }
  };

  (async () => {
    C = await claudeBekle();
    if (!C) return;
    const [db, user] = await Promise.all([C.use('db'), C.use('user')]);
    if (!db || !user) return;
    let id;
    try { id = await user.id(); } catch (e) { return; }
    if (!id) return;
    docRef = db.collection('data/users/' + id).doc('cebim');
    try {
      let snap = await docRef.get();
      for (let i = 0; i < 3 && snap.metadata && snap.metadata.fromCache && !snap.exists; i++) { await new Promise(r => setTimeout(r, 2000)); snap = await docRef.get(); }
      const yerelT = t0;
      if (snap.exists) {
        const d = snap.data();
        if (d && typeof d.json === 'string' && Number(d.t) > yerelT) {
          let gecerli = false;
          try { const o = JSON.parse(d.json); gecerli = !!(o && Array.isArray(o.islemler)); } catch (e) {}
          if (gecerli && sessionStorage.getItem('cebimYuklendi') !== String(d.t)) {
            try { sessionStorage.setItem('cebimYuklendi', String(d.t)); } catch (e) {}
            lset(KEY, d.json); lset(TK, String(d.t));
            location.reload();
            return;
          }
        }
      }
      hazir = true;
      // Bulutta yoksa ya da yerel daha yeniyse yereli gonder
      const yerel = lget(KEY);
      if (yerel && yerelT && (!snap.exists || yerelT > Number(snap.data().t || 0))) { bekleyen = yerel; gonder(); }
      else if (yerel && !snap.exists) { lset(TK, String(Date.now())); bekleyen = yerel; gonder(); }
    } catch (e) { hazir = true; console.log('Cebim bulut okunamadi', e && e.code); }
  })();

  // Yedek al: <a download> claude.ai icinde calismaz, downloads ile kaydet
  const aClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (this.download && /^blob:/.test(this.href)) {
      const ad = this.download, href = this.href;
      (async () => {
        try {
          const cc = C || await claudeBekle();
          const dl = cc && await cc.use('downloads');
          if (!dl) throw { code: 'unavailable' };
          const blob = await (await fetch(href)).blob();
          await dl.save({ filename: ad, data: blob });
        } catch (e) {
          if (e && e.code === 'declined') return;
          console.log('Cebim yedek indirilemedi', e && e.code);
        }
      })();
      return;
    }
    return aClick.call(this);
  };
})();
