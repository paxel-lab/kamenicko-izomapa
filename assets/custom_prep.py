# Vlastní úpravy dat, terénu a doplňků pro konkrétní město (Kamenice).
# Spouští se automaticky z prep.py v jednotlivých fázích (HOOK), takže prep.py zůstává čistý.

if HOOK == 'props':
    # Názvy a typy dominant na kartě budovy: volitelná pole "nazev" a "typ" v assets/dominanty.json
    # přepíšou name a cls v binfo u budovy napárované na dominantu. Bez těch polí se nic nemění.
    # Mění se jen popisek karty (binfo -> overlay.py), scéna a render zůstávají stejné.
    #
    # Párování: dominanta se spec je v DOM_BY_ID (Overture id budovy -> dominanta; binfo['oid'] je totéž id).
    # Dominanty bez spec (celá Kamenice zatím) v DOM_BY_ID nejsou, ty se párují stejným pravidlem jako
    # match_doms v prep.py: bod uvnitř půdorysu, jinak největší budova (nad 60 m²) do 25 m.
    _dom_json = json.load(open('assets/dominanty.json', encoding='utf-8')) if os.path.exists('assets/dominanty.json') else []
    _prejmenovat = [d for d in _dom_json if d.get('nazev') or d.get('typ')]
    if _prejmenovat:
        _bg = list(bld.geom)
        _bt = shapely.STRtree(_bg)
        _binfo_by_oid = {}                                                       # budova může mít víc dílů (záznamů binfo)
        for b_ in binfo: _binfo_by_oid.setdefault(b_['oid'], []).append(b_)
        _zabrano = {}                                                            # id budovy -> název dominanty, která ji přepsala
        for d in _prejmenovat:
            oid_ = None
            for o_, dd in DOM_BY_ID.items():                                    # DOM_BY_ID podle názvu dominanty
                if dd['name'] == d['name']: oid_ = o_; break
            if oid_ is None:
                x_, y_ = to_local(d['lon'], d['lat']); pt_ = Point(float(x_), float(y_))
                hit_ = [k for k in _bt.query(pt_.buffer(25)) if _bg[k].area > 60]
                in_ = [k for k in hit_ if _bg[k].buffer(1.0).contains(pt_)]
                cand_ = in_ or sorted(hit_, key=lambda k: -_bg[k].area)
                if cand_: oid_ = bld.id.iloc[cand_[0]]
            bis_ = _binfo_by_oid.get(oid_)
            if not bis_: continue                                                # budova je v jiném čtverci, nebo žádná není
            if oid_ in _zabrano: print('POZOR: budovu', oid_, 'přepisují dvě dominanty:', _zabrano[oid_], '+', d['name'])
            _zabrano[oid_] = d['name']
            for bi_ in bis_:
                if d.get('nazev'): bi_['name'] = d['nazev']
                if d.get('typ'): bi_['cls'] = d['typ']
            print('dominanta', d['name'], '-> karta:', bis_[0]['name'], '/', bis_[0]['cls'], f'({len(bis_)}x)')

if HOOK == 'cemetery':
    # Výhled na stavby: vyjmenované stromy, které stavbu v pohledu mapy zakrývají, se jen skryjí (druh 2, pořadí ostatních se nemění).
    def _skryj(ks):
        for k_ in ks: trees[k_] = trees[k_][:5] + [2] + trees[k_][6:]
        return len(ks)

    def _pred_stavbou(x, y, okoli=9, sirka=13, dosah=80):
        """stromy těsně u stavby a ty, které stojí před ní a korunou na ni na obrazovce dosáhnou; za ní a po stranách zůstávají"""
        hv = geo.view(x, y, float(ground(np.array([x]), np.array([y]))[0])); out = []
        for k_, t_ in enumerate(trees):
            d_ = math.hypot(t_[0] - x, t_[1] - y)
            if d_ > dosah or t_[5] == 2: continue
            a_, b_ = geo.view(t_[0], t_[1], t_[2]), geo.view(t_[0], t_[1], t_[2] + t_[3])       # pata a vršek stromu na obrazovce
            if d_ < okoli or (abs(a_[0] - hv[0]) < sirka and a_[1] < hv[1] and b_[1] > hv[1] - 4): out.append(k_)
        return out

    def _na_mistech(x, y, mista, tol=1.0):
        """stromy na daných místech (metry od bodu x, y na východ a sever), každé místo nejbližší strom do tol"""
        out = set()
        for dx_, dy_ in mista:
            d_, k_ = min(((math.hypot(t_[0] - x - dx_, t_[1] - y - dy_), k_) for k_, t_ in enumerate(trees)), default=(99, 0))
            if d_ <= tol and trees[k_][5] != 2: out.add(k_)
        return sorted(out)

    _VYHLEDY = [   # stavba, bod v místních metrech čtverce, místa stromů (None = všechny před stavbou)
        ('Ringhofferova hrobka', to_local(14.5721686, 49.8982096), None),
        ('Skautská klubovna', to_local(14.580174, 49.898681), [(-7.0, -5.5), (-2.6, -5.5), (3.2, -5.5), (-16.0, -5.8), (-10.8, -12.4), (-16.0, -14.6), (-18.8, -19.1), (-10.2, -19.6)]),
        ('Opičárna', (264.53 - CX, 849.27 - CY), [(-15.0, -6.9), (-15.0, -14.9), (-23.4, -34.2), (-29.6, -28.4), (-23.2, -29.8), (-22.3, -31.1), (-34.2, -25.9), (-28.2, -23.0),
                                                  (-20.7, -22.6), (-32.6, -17.8), (-30.7, -17.9), (-20.8, -16.5), (-23.5, -12.9), (-19.5, -3.9), (-14.9, -1.9)]),
        # louka před rozhlednou podle ortofota + les, který ji v pohledu mapy zakrýval (na přání autora mapy)
        ('Rozhledna Vlková', (1673.86 - CX, -681.48 - CY), [(-20.3, -8.2), (-11.3, -27.7), (-26.5, -22.5), (-6.8, -23.2), (-36.3, -20.3), (-31.9, -21.4), (-19.7, -19.5), (-34.2, -15.3), (-28.8, -16.9), (-14.7, -15.1), (-30.9, -11.0),
                                                            (-26.9, -12.8), (-23.9, -10.0), (-19.4, -12.5), (-23.1, -6.4), (-19.4, -5.9), (-15.5, -7.9), (-19.3, -3.7), (-15.2, -4.7), (-15.9, 0.5), (-11.7, -0.6), (-10.5, 3.4)]),
        # průhled ke kostelu v parku a k mlýnu v Olešovicích (na přání autora mapy)
        ('Kostel sv. Františka', (225.84 - CX, 816.36 - CY), [(-9.5, -26.8), (-8.9, -25.0), (-27.6, -22.2), (-24.2, -23.7), (-20.0, -21.2), (-14.5, -22.1), (-11.0, -21.5), (-4.1, -23.5), (1.8, -21.7), (-39.3, -19.2), (-33.1, -17.3), (-25.0, -20.1), (-20.8, -17.0), (-17.6, -16.8),
            (-10.8, -17.6), (-2.3, -18.9), (5.0, -18.2), (-32.5, -15.3), (-24.0, -14.6), (-16.1, -14.9), (-12.5, -14.3), (-5.7, -13.5), (-1.9, -15.8), (6.3, -15.6), (10.6, -12.3), (-23.0, -8.4), (-16.0, -11.7), (-11.5, -9.3),
            (-7.0, -9.9), (-2.3, -11.6), (-19.5, -6.1), (-16.3, -6.4), (-12.0, -7.5), (-15.4, 2.4), (-13.3, 3.7), (-12.9, 7.8), (-7.8, 5.3), (-8.8, 10.2), (-7.0, -20.1)]),
        ('Mlýn Olešovice', (1096.17 - CX, 1222.87 - CY), [(-21.8, 15.9), (-16.4, 14.6), (-11.4, 8.5), (-17.2, 7.9), (-22.0, 6.2), (-12.0, 0.3), (-18.3, -0.5), (-21.4, -8.4), (-13.8, -7.9), (-15.2, -15.5), (-8.6, -17.7), (-0.3, -18.7), (-15.2, -26.2), (4.8, -35.4),
            (-7.6, -37.5), (-2.6, -44.5), (-18.6, -52.4), (-10.6, -52.4)]),
    ]
    for _n, _b, _m in _VYHLEDY:
        _x, _y = (float(v) for v in _b); _p = _skryj(_pred_stavbou(_x, _y) if _m is None else _na_mistech(_x, _y, _m))
        if _p: print('výhled:', _n, '- skrytých stromů', _p, *([f'z {len(_m)}'] if _m else []))
