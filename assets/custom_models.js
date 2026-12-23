// Vlastní 3D modely dominant pro Kamenici (načítá se automaticky z render.html).
// Použití: v assets/dominanty.json "spec": {"lm": "nazev_modelu", ...}

export const landmarks = {
  // Ringhofferova hrobka: oblouková zeď (exedra) z šedé žuly, nárožní pilíře, uprostřed podstavec s bronzovým
  // krucifixem, před ní schody. Osa x modelu míří k divákovi (k aleji, po které se přichází), u je doleva.
  hrobka_ringhoffera(b, { X, frameAt, pushBox }) {
    if (!b.tw || !b.tw.length) return false;
    const t = b.tw[0], g = b.g, b0 = b.b;
    const a = (t.az ?? 25) * Math.PI / 180;                        // směr k divákovi, 25° = k severovýchodu
    const stone = [0.74, 0.74, 0.72], stoneD = [0.64, 0.64, 0.63], bronze = [0.22, 0.32, 0.36], aw = [0, 1, 1, 0];
    const f0 = frameAt(t.x, t.y, 0, a), half = 6.8, depth = 6.0, N = 16;
    // schody a podesta
    pushBox(X, f0, -1.2, 5.5, -8.4, 8.4, b0, g + 0.35, stoneD, aw, stone);
    pushBox(X, f0, -1.2, 3.4, -8.0, 8.0, b0, g + 0.75, stoneD, aw, stone);
    pushBox(X, f0, -1.2, 1.4, -7.6, 7.6, b0, g + 1.1, stoneD, aw, stone);
    pushBox(X, f0, -depth - 0.5, 0, -half, half, b0, g + 1.1, stoneD, aw, stone);          // terasa uvnitř oblouku
    // oblouková zeď: hloubka 6 m, rozpětí 13,6 m, rozložená na úseky
    const pts = [];
    for (let i = 0; i <= N; i++) { const u = -half + 2 * half * i / N; pts.push([-depth * (1 - (u / half) ** 2), u]); }
    for (let i = 0; i < N; i++) {
      const [x0, u0] = pts[i], [x1, u1] = pts[i + 1];
      const mx = (x0 + x1) / 2, mu = (u0 + u1) / 2, L = Math.hypot(x1 - x0, u1 - u0), psi = Math.atan2(u1 - u0, x1 - x0);
      const f = frameAt(t.x + Math.cos(a) * mx - Math.sin(a) * mu, t.y + Math.sin(a) * mx + Math.cos(a) * mu, 0, a + psi);
      pushBox(X, f, -L / 2 - 0.08, L / 2 + 0.08, -0.35, 0.35, g + 1.1, g + 3.9, stone, aw, stoneD);
      pushBox(X, f, -L / 2 - 0.08, L / 2 + 0.08, -0.5, 0.5, g + 3.9, g + 4.2, stoneD, aw, stone);     // římsa
    }
    // nárožní pilíře
    for (const u of [-half - 0.2, half + 0.2]) {
      const f = frameAt(t.x - Math.sin(a) * u, t.y + Math.cos(a) * u, 0, a);
      pushBox(X, f, -0.9, 0.9, -0.9, 0.9, g + 1.1, g + 5.0, stone, aw, stoneD);
      pushBox(X, f, -1.05, 1.05, -1.05, 1.05, g + 5.0, g + 5.5, stoneD, aw, stone);
    }
    // střední podstavec a krucifix
    const fc = frameAt(t.x - Math.cos(a) * depth, t.y - Math.sin(a) * depth, 0, a);
    pushBox(X, fc, -1.4, 1.4, -1.4, 1.4, g + 1.1, g + 3.6, stone, aw, stoneD);
    pushBox(X, fc, -1.0, 1.0, -1.1, 1.1, g + 3.6, g + 5.8, stone, aw, stoneD);
    pushBox(X, fc, -1.2, 1.2, -1.3, 1.3, g + 5.8, g + 6.3, stoneD, aw, stone);
    pushBox(X, fc, -0.2, 0.2, -0.2, 0.2, g + 6.3, g + 11.0, bronze, aw);
    pushBox(X, fc, -0.2, 0.2, -1.4, 1.4, g + 9.4, g + 10.1, bronze, aw);
    return true;
  },
};
