// Doplněk „Průvodce“: tlačítko „Kdo tu žije?“ a seznam všeho, co v mapě ožívá, se stavem a tlačítkem Ukázat. Položku přidá doplněk sám, když se
// ohlásí knihovně postavicky (nahlas), a stav se ptá téže podmínky (jeTu), podle které se postava kreslí. Texty jsou v assets/doplnky/pruvodce.json.
// ?pruvodce=1 seznam rovnou otevře. Nic se neukládá, texty jdou do stránky jen přes textContent.
(() => {
  const ID = 'pruvodce', Izo = window.Izomapa;
  if (!Izo) return;
  const $ = (id) => document.getElementById(id), BUBLINA = 10000;
  // adresa, se kterou návštěvník přišel: mapa si do ní po chvíli sama zapisuje polohu, proto ne location
  const prisel = () => { try { return new URL(performance.getEntriesByType('navigation')[0].name); } catch { return new URL(location.href); } };
  // odkaz na konkrétní místo, budovu nebo ukázku: návštěvník ví, kam jde, bublina by překážela
  const naMisto = (u, ukazky) => ukazky > 0 || /@-?\d/.test(u.hash) || ['b', 'santa', 'silvestr', 'rybari', 'ptaci', ID].some((k) => u.searchParams.has(k));

  Izo.registerPlugin(ID, {
    onInit(api) {
      const P = api.getLib('postavicky'), D = api.getPluginData(ID);
      if (!P || !D) return;
      const prvek = (tag, trida, text) => { const e = document.createElement(tag); if (trida) e.className = trida; if (text) e.textContent = text; return e; };
      const tlacitko = (trida, text, klik) => { const b = prvek('button', trida, text); b.type = 'button'; b.addEventListener('click', klik); return b; };
      const obrazek = (o, n) => {                                          // kresba doplňku zmenšená do čtverce n × n
        const c = prvek('canvas'), g = c.getContext('2d'), z = o?.kresba?.(); c.width = c.height = n; c.setAttribute('aria-hidden', 'true'); g.imageSmoothingEnabled = false;
        if (z) { const m = Math.min(n / z.width, n / z.height, 2), w = Math.round(z.width * m), h = Math.round(z.height * m); g.imageSmoothingEnabled = m < 1; g.drawImage(z, Math.round((n - w) / 2), n - h, w, h); }
        else for (const [x, y, w, h, f] of [[21, 38, 6, 8, '#6a4a2c'], [10, 28, 28, 10, '#2f7a3c'], [14, 18, 20, 10, '#3a8a48'], [18, 8, 12, 10, '#2f7a3c'], [21, 3, 6, 6, '#ffd23a']]) { g.fillStyle = f; g.fillRect(x * n / 48, y * n / 48, w * n / 48, h * n / 48); }   // stromeček
        return c;
      };

      // ---------- položky ----------
      const idecka = (p) => [].concat(p.id), nahlaseni = (p) => idecka(p).map((i) => P.OBYVATELE.get(i)).filter(Boolean);
      // co s položkou právě teď: { je, text, o: koho ukázat, env: co přepnout }, bez o se ukázat nedá
      function stav(p, v = P.pohled()) {
        const L = nahlaseni(p), tu = L.find((o) => o.jeTu(v));
        if (tu) return { je: true, text: tu.je?.(v) || (p.mnozne ? 'Právě jsou v mapě' : 'Právě je v mapě'), o: tu, env: null };
        for (const o of L) { const env = o.env(v); if (env && o.jeTu(P.pohled(env))) return { je: false, text: o.stav(v) || '', o, env }; }
        return { je: false, text: L.map((o) => o.stav(v)).find(Boolean) || p.mimo || 'Teď tu není', o: null, env: null };
      }
      function oddily() {                                                  // jen zapnuté doplňky; co se ohlásilo a v souboru není, jde do posledního oddílu
        const S = D.oddily.map((o) => ({ nazev: o.nazev, polozky: o.polozky.filter((p) => nahlaseni(p).length || (p.mimo && idecka(p).some((i) => api.getPluginData(i) !== null))) }));
        const znam = new Set(D.oddily.flatMap((o) => o.polozky.flatMap(idecka)));
        for (const o of P.OBYVATELE.values()) if (!znam.has(o.id) && o.nazev) S[S.length - 1].polozky.push({ id: o.id, nazev: o.nazev, veta: o.veta || '' });
        return S.filter((o) => o.polozky.length);
      }

      // ---------- přepnutí času a návrat ----------
      let puvodni = null;
      function prepni(env) { puvodni ||= api.getEnvironment(); api.setEnvironment(env); zpet.hidden = false; }
      function vrat() {
        if (!puvodni) return;
        const { season, weather, night, realWeather, realTime } = puvodni; puvodni = null; zpet.hidden = true;
        api.setEnvironment({ season, weather, night }); api.setEnvironment({ realWeather, realTime }); obnov();
      }
      async function ukaz(r) {
        const s = stav(r.p); if (!s.o) return;
        if (s.env) prepni(s.env);
        zavri(); if ($('card') && !$('card').hidden) $('cardClose')?.click();
        if (!await P.ukazNa(s.o)) { otevri(); r.rada.textContent = 'Teď se nepodařilo najít místo, zkuste to za chvíli.'; r.rada.hidden = false; }
      }

      // ---------- tlačítko, bublina a seznam ----------
      const lista = prvek('div', 'prv-lista'), hlavni = tlacitko('px-btn prv-hlavni', '', () => (panel.hidden ? otevri() : zavri(true))), zpet = tlacitko('px-btn prv-zpet', 'Zpět na skutečný čas', vrat);
      const panel = prvek('section', 'prv-panel'), krizek = tlacitko('px-btn', '×', () => zavri(true)), telo = prvek('div'), hlava = prvek('div', 'prv-hlava'), nadpis = prvek('h2', '', D.tlacitko);
      let ikona = obrazek(P.OBYVATELE.get('opicka'), 32), radky = [], casovac = null, bublina = null;
      hlavni.append(ikona, prvek('span', '', D.tlacitko)); hlavni.setAttribute('aria-expanded', 'false'); hlavni.setAttribute('aria-controls', 'prvPanel'); zpet.hidden = true; lista.append(hlavni, zpet);
      panel.id = 'prvPanel'; panel.hidden = true; panel.setAttribute('role', 'dialog'); nadpis.id = 'prvNadpis'; panel.setAttribute('aria-labelledby', 'prvNadpis'); krizek.setAttribute('aria-label', 'Zavřít seznam');
      hlava.append(nadpis, krizek); panel.append(hlava, telo, prvek('p', 'prv-pata', D.pata)); document.body.append(lista, panel);

      function sestav() {
        radky = []; const casti = [];
        for (const o of oddily()) {
          const ul = prvek('ul');
          for (const p of o.polozky) {
            const li = prvek('li'), text = prvek('div'), st = prvek('p', 'prv-stav'), rada = prvek('p', 'prv-rada'), r = { p, st, rada, li, krok: 0 };
            r.napovedy = nahlaseni(p)[0]?.napovedy?.() || []; rada.hidden = true; rada.setAttribute('role', 'status');
            r.b = tlacitko('px-btn', '', () => {
              if (r.krok < r.napovedy.length) { rada.textContent = r.napovedy.slice(0, ++r.krok).join(' '); rada.hidden = false; obnov(); return; }
              r.krok = 0; rada.hidden = true; ukaz(r);
            });
            text.append(prvek('h4', '', p.nazev), prvek('p', '', p.veta), st, rada, r.b); li.append(obrazek(nahlaseni(p).find((q) => q.kresba), 48), text); ul.append(li); radky.push(r);
          }
          casti.push(prvek('h3', '', o.nazev), ul);
        }
        telo.replaceChildren(...casti); obnov();
      }
      function obnov() {                                                   // jen texty, takže se neztratí zaměření ani posun seznamu
        if (panel.hidden) return;
        const v = P.pohled();
        for (const r of radky) {
          const s = stav(r.p, v), popis = r.krok < r.napovedy.length ? 'Napovědět' : s.env ? 'Přepnout a ukázat' : 'Ukázat';
          if (r.st.textContent !== s.text) r.st.textContent = s.text;
          r.st.className = `prv-stav${s.je ? ' je' : ''}`; r.b.hidden = !s.o;
          if (r.b.textContent !== popis) { r.b.textContent = popis; r.b.setAttribute('aria-label', `${popis}: ${r.p.nazev}`); }
        }
      }
      function otevri() {
        pryc(); if (!panel.hidden) return;
        P.zavri(); panel.hidden = false; hlavni.setAttribute('aria-expanded', 'true'); sestav(); krizek.focus(); casovac = setInterval(obnov, 2000);
      }
      function zavri(vratit = false) { if (panel.hidden) return; panel.hidden = true; hlavni.setAttribute('aria-expanded', 'false'); clearInterval(casovac); if (vratit) hlavni.focus(); }
      function pryc() { if (bublina) { bublina.remove(); bublina = null; } }
      function ukazBublinu() {
        bublina = prvek('div', 'prv-bublina', D.bublina); bublina.setAttribute('role', 'status');
        const x = tlacitko('', '×', pryc); x.setAttribute('aria-label', 'Zavřít upozornění'); bublina.append(x); lista.append(bublina);
        setTimeout(pryc, BUBLINA); $('map')?.addEventListener('pointerdown', pryc, { once: true });
      }
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); zavri(true); } });
      P.priNahlaseni((o) => { if (o.id === 'opicka') { const n = obrazek(o, 32); ikona.replaceWith(n); ikona = n; } if (!panel.hidden) sestav(); });

      // ---------- totéž v nápovědě, hned za popisem mapy ----------
      const popis = [...($('helpDlg')?.querySelectorAll('p') || [])].find((p) => !p.querySelector('button'));
      if (popis) popis.after(prvek('h3', '', 'Kdo tu žije'), prvek('p', '', D.napoveda), tlacitko('px-btn', D.tlacitko, () => { $('helpClose')?.click(); otevri(); }));

      if (P.ukazka(ID) !== null) otevri(); else if (!naMisto(prisel(), P.UKAZKY.size)) ukazBublinu();
      window.IzoPruvodce = { stav, oddily, prepni, vrat, otevri, zavri, naMisto, get radky() { return radky; }, get puvodni() { return puvodni; } };
    },
  });
})();
