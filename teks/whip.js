Object.assign(techniques, {
  _whipMaxLength: 16,

  _whipStatic: () => {
    if (techniques._whipStaticTables) return techniques._whipStaticTables;
    const houseOf = new Uint8Array(81 * 3);
    const posOf = new Uint8Array(81 * 3);
    const houseCell = new Uint8Array(27 * 9);
    for (let id = 0; id < 81; id++) {
      const r = (id / 9) | 0;
      const c = id % 9;
      const b = ((r / 3) | 0) * 3 + ((c / 3) | 0);
      const p = (r % 3) * 3 + (c % 3);
      houseOf[id * 3] = r;
      houseOf[id * 3 + 1] = 9 + c;
      houseOf[id * 3 + 2] = 18 + b;
      posOf[id * 3] = c;
      posOf[id * 3 + 1] = r;
      posOf[id * 3 + 2] = p;
      houseCell[r * 9 + c] = id;
      houseCell[(9 + c) * 9 + r] = id;
      houseCell[(18 + b) * 9 + p] = id;
    }
    const sees = (a, b) =>
      a !== b &&
      (houseOf[a * 3] === houseOf[b * 3] ||
        houseOf[a * 3 + 1] === houseOf[b * 3 + 1] ||
        houseOf[a * 3 + 2] === houseOf[b * 3 + 2]);
    const peers = new Uint8Array(81 * 20);
    const leafHouse = new Uint8Array(81 * 20);
    const leafMask = new Uint16Array(81 * 20);
    for (let id = 0; id < 81; id++) {
      let n = 0;
      for (let k = 0; k < 3; k++) {
        const h = houseOf[id * 3 + k];
        for (let p = 0; p < 9; p++) {
          const other = houseCell[h * 9 + p];
          if (other === id) continue;
          if (
            k === 2 &&
            (houseOf[other * 3] === houseOf[id * 3] ||
              houseOf[other * 3 + 1] === houseOf[id * 3 + 1])
          )
            continue;
          peers[id * 20 + n++] = other;
        }
      }
      n = 0;
      for (let h = 0; h < 27; h++) {
        if (
          h === houseOf[id * 3] ||
          h === houseOf[id * 3 + 1] ||
          h === houseOf[id * 3 + 2]
        )
          continue;
        let seen = 0;
        for (let p = 0; p < 9; p++) {
          if (sees(id, houseCell[h * 9 + p])) seen |= 1 << p;
        }
        if (seen === 0) continue;
        leafHouse[id * 20 + n] = h;
        leafMask[id * 20 + n] = ~seen & 511;
        n++;
      }
    }
    const ctz = new Uint8Array(512);
    const count = new Uint8Array(512);
    for (let m = 1; m < 512; m++) {
      ctz[m] = m & 1 ? 0 : ctz[m >> 1] + 1;
      count[m] = count[m >> 1] + (m & 1);
    }
    techniques._whipStaticTables = {
      houseOf,
      posOf,
      houseCell,
      peers,
      leafHouse,
      leafMask,
      ctz,
      count,
    };
    return techniques._whipStaticTables;
  },

  _whipEngine: (board, pencils) => {
    const {
      houseOf,
      posOf,
      houseCell,
      peers,
      leafHouse,
      leafMask,
      ctz,
      count,
    } = techniques._whipStatic();
    const maxLen = techniques._whipMaxLength;

    const cand0 = new Uint16Array(81);
    const cellLeft = new Uint16Array(81);
    const houseLeft = new Uint16Array(243);
    for (let id = 0; id < 81; id++) {
      const r = (id / 9) | 0;
      const c = id % 9;
      if (board[r][c] !== 0) continue;
      let mask = 0;
      for (const d of pencils[r][c]) {
        if (d >= 1 && d <= 9) mask |= 1 << (d - 1);
      }
      cand0[id] = mask;
      cellLeft[id] = mask;
      while (mask) {
        const d = ctz[mask];
        mask &= mask - 1;
        for (let k = 0; k < 3; k++) {
          houseLeft[d * 27 + houseOf[id * 3 + k]] |= 1 << posOf[id * 3 + k];
        }
      }
    }
    const cellCount0 = new Uint8Array(81);
    const houseCount0 = new Uint8Array(243);
    for (let id = 0; id < 81; id++) cellCount0[id] = count[cand0[id]];
    for (let i = 0; i < 243; i++) houseCount0[i] = count[houseLeft[i]];
    const cell0 = cellLeft.slice();
    const house0 = houseLeft.slice();

    const wOff = new Int32Array(730);
    const wList = new Int16Array(729 * 28);
    const pCount = new Uint8Array(729);
    const pNode = new Int16Array(729 * 4);
    const pKind = new Uint8Array(729 * 4);
    let wn = 0;
    for (let id = 0; id < 81; id++) {
      for (let d = 0; d < 9; d++) {
        const n = id * 9 + d;
        wOff[n] = wn;
        if (!((cand0[id] >> d) & 1)) continue;
        for (let i = 0; i < 20; i++) {
          const other = peers[id * 20 + i];
          if ((cand0[other] >> d) & 1) wList[wn++] = other * 9 + d;
        }
        for (let e = 0; e < 9; e++) {
          if (e !== d && (cand0[id] >> e) & 1) wList[wn++] = id * 9 + e;
        }
        let pc = 0;
        for (let k = 0; k < 3; k++) {
          const h = houseOf[id * 3 + k];
          if (houseCount0[d * 27 + h] !== 2) continue;
          const rest = house0[d * 27 + h] ^ (1 << posOf[id * 3 + k]);
          const other = houseCell[h * 9 + ctz[rest]];
          if (
            k === 2 &&
            (houseOf[other * 3] === houseOf[id * 3] ||
              houseOf[other * 3 + 1] === houseOf[id * 3 + 1])
          )
            continue;
          pNode[n * 4 + pc] = other * 9 + d;
          pKind[n * 4 + pc] = k + 1;
          pc++;
        }
        if (cellCount0[id] === 2) {
          pNode[n * 4 + pc] = id * 9 + ctz[cand0[id] ^ (1 << d)];
          pKind[n * 4 + pc] = 0;
          pc++;
        }
        pCount[n] = pc;
      }
    }
    wOff[729] = wn;

    const onSpine = new Uint8Array(729);
    const stRight = new Int16Array(maxLen + 1);
    const stLeft = new Int16Array(maxLen + 1);
    const stKind = new Uint8Array(maxLen + 1);
    const childCount = new Uint8Array(maxLen + 1);
    const childNext = new Uint8Array(maxLen + 1);
    const childLeft = new Int16Array((maxLen + 1) * 128);
    const childRight = new Int16Array((maxLen + 1) * 128);
    const childKind = new Uint8Array((maxLen + 1) * 128);
    const undoCount = new Uint8Array(maxLen + 2);
    const undoList = new Int16Array((maxLen + 2) * 32);
    const propCount = new Uint8Array(4);
    const propLeft = new Int16Array(4 * 32);
    const propRight = new Int16Array(4 * 32);
    const seenRight = new Int32Array(729);
    let stamp = 0;

    const found = { depth: 0, kind: 0, index: 0, digit: 0, left: 0 };

    const restore = (k) => {
      const base = k * 32;
      for (let i = undoCount[k] - 1; i >= 0; i--) {
        const a = undoList[base + i];
        const c = (a / 9) | 0;
        const d = a - c * 9;
        cellLeft[c] |= 1 << d;
        const hb = d * 27;
        houseLeft[hb + houseOf[c * 3]] |= 1 << posOf[c * 3];
        houseLeft[hb + houseOf[c * 3 + 1]] |= 1 << posOf[c * 3 + 1];
        houseLeft[hb + houseOf[c * 3 + 2]] |= 1 << posOf[c * 3 + 2];
      }
      undoCount[k] = 0;
    };

    const expand = (k, leaf) => {
      const r = stRight[k];
      const from = wOff[r];
      const to = wOff[r + 1];
      propCount[0] = propCount[1] = propCount[2] = propCount[3] = 0;
      if (!leaf) {
        for (let i = from; i < to; i++) {
          const a = wList[i];
          if (onSpine[a] !== 0) continue;
          const pc = pCount[a];
          for (let j = 0; j < pc; j++) {
            const b = pNode[a * 4 + j];
            if (b === r || onSpine[b] !== 0) continue;
            const kind = pKind[a * 4 + j];
            const at = kind * 32 + propCount[kind]++;
            propLeft[at] = a;
            propRight[at] = b;
          }
        }
      }
      const base = k * 32;
      let undone = 0;
      for (let i = from; i < to; i++) {
        const a = wList[i];
        if (onSpine[a] !== 0) continue;
        const c = (a / 9) | 0;
        const d = a - c * 9;
        const bit = 1 << d;
        const had = cellLeft[c] & bit;
        if (had !== 0) {
          cellLeft[c] ^= bit;
          undoList[base + undone++] = a;
          undoCount[k] = undone;
        }
        let m = cellLeft[c];
        if (m === 0) {
          found.depth = k;
          found.kind = 0;
          found.index = c;
          found.digit = 0;
          found.left = a;
          return true;
        }
        if (!leaf && cellCount0[c] >= 3 && (m & (m - 1)) === 0) {
          const b = c * 9 + ctz[m];
          if (onSpine[b] === 0) {
            const at = propCount[0]++;
            propLeft[at] = a;
            propRight[at] = b;
          }
        }
        let first = -1;
        let second = -1;
        for (let hk = 2; hk >= 0; hk--) {
          const h = houseOf[c * 3 + hk];
          const hi = d * 27 + h;
          if (had !== 0) houseLeft[hi] &= ~(1 << posOf[c * 3 + hk]);
          m = houseLeft[hi];
          if (m === 0) {
            found.depth = k;
            found.kind = hk + 1;
            found.index = h - hk * 9;
            found.digit = d + 1;
            found.left = a;
            return true;
          }
          if (leaf || houseCount0[hi] < 3 || (m & (m - 1)) !== 0) continue;
          const b = houseCell[h * 9 + ctz[m]] * 9 + d;
          if (onSpine[b] !== 0 || b === first || b === second) continue;
          let paired = false;
          for (let j = pCount[a] - 1; j >= 0; j--) {
            if (pNode[a * 4 + j] === b) paired = true;
          }
          if (paired) continue;
          if (first < 0) first = b;
          else second = b;
          const at = (hk + 1) * 32 + propCount[hk + 1]++;
          propLeft[at] = a;
          propRight[at] = b;
        }
      }
      if (leaf) return false;
      stamp++;
      const cb = k * 128;
      let n = 0;
      for (let kind = 0; kind < 4; kind++) {
        const pn = propCount[kind];
        for (let i = 0; i < pn; i++) {
          const b = propRight[kind * 32 + i];
          if (seenRight[b] === stamp) continue;
          seenRight[b] = stamp;
          childLeft[cb + n] = propLeft[kind * 32 + i];
          childRight[cb + n] = b;
          childKind[cb + n] = kind;
          n++;
        }
      }
      childCount[k] = n;
      childNext[k] = 0;
      return false;
    };

    const contradicts = (b) => {
      const c = (b / 9) | 0;
      const d = b - c * 9;
      const bit = 1 << d;
      let m = cellLeft[c] & ~bit;
      if (m !== 0) {
        const h0 = houseOf[c * 3];
        const h1 = houseOf[c * 3 + 1];
        const h2 = houseOf[c * 3 + 2];
        const p0 = 1 << posOf[c * 3];
        const p1 = 1 << posOf[c * 3 + 1];
        const p2 = 1 << posOf[c * 3 + 2];
        while (m !== 0) {
          const eb = ctz[m] * 27;
          m &= m - 1;
          if (
            houseLeft[eb + h0] === p0 ||
            houseLeft[eb + h1] === p1 ||
            houseLeft[eb + h2] === p2
          ) {
            return true;
          }
        }
      }
      const pb = c * 20;
      const hb = d * 27;
      for (let i = 0; i < 20; i++) {
        if (cellLeft[peers[pb + i]] === bit) return true;
        const hm = houseLeft[hb + leafHouse[pb + i]];
        if (hm !== 0 && (hm & leafMask[pb + i]) === 0) return true;
      }
      return false;
    };

    const unwind = (k) => {
      for (let j = k; j >= 0; j--) {
        restore(j);
        onSpine[stRight[j]] = 0;
        if (j > 0) onSpine[stLeft[j]] = 0;
      }
    };

    const search = (target, length) => {
      stRight[0] = target;
      if (length === 1) {
        if (!contradicts(target)) return 0;
        onSpine[target] = 1;
        const hit = expand(0, true);
        unwind(0);
        return hit ? 1 : 0;
      }
      onSpine[target] = 1;
      if (expand(0, false)) {
        unwind(0);
        return 1;
      }
      const leafDepth = length - 1;
      let reached = false;
      let k = 0;
      for (;;) {
        if (childNext[k] < childCount[k]) {
          const ci = k * 128 + childNext[k]++;
          const a = childLeft[ci];
          const b = childRight[ci];
          if (k + 1 === leafDepth) {
            reached = true;
            if (!contradicts(b)) continue;
            k++;
            stLeft[k] = a;
            stRight[k] = b;
            stKind[k] = childKind[ci];
            onSpine[a] = 1;
            onSpine[b] = 1;
            if (expand(k, true)) {
              unwind(k);
              return 1;
            }
            restore(k);
            onSpine[a] = 0;
            onSpine[b] = 0;
            k--;
            continue;
          }
          onSpine[a] = 1;
          onSpine[b] = 1;
          k++;
          stLeft[k] = a;
          stRight[k] = b;
          stKind[k] = childKind[ci];
          if (expand(k, false)) {
            unwind(k);
            return 1;
          }
        } else {
          restore(k);
          onSpine[stRight[k]] = 0;
          if (k === 0) break;
          onSpine[stLeft[k]] = 0;
          k--;
        }
      }
      return reached ? 0 : 2;
    };

    const record = () => {
      const kinds = ["cell", "row", "col", "box"];
      const chain = [];
      for (let j = 1; j <= found.depth; j++) {
        const right = stRight[j];
        const cell = (right / 9) | 0;
        const kind = stKind[j];
        chain.push({
          var:
            kind === 0
              ? { kind: "cell", cell }
              : {
                  kind: kinds[kind],
                  index: houseOf[cell * 3 + kind - 1] - (kind - 1) * 9,
                  digit: (right % 9) + 1,
                },
          left: stLeft[j],
          right: [right],
        });
      }
      chain.push({
        var:
          found.kind === 0
            ? { kind: "cell", cell: found.index }
            : { kind: kinds[found.kind], index: found.index, digit: found.digit },
        left: found.left,
        right: [],
      });
      return {
        kind: "whip",
        grouped: false,
        target: stRight[0],
        length: chain.length,
        chain,
        elims: [stRight[0]],
      };
    };

    const targets = () => {
      const list = [];
      const cells = new Uint16Array(81);
      const houses = new Uint16Array(243);
      const queue = new Int16Array(729);
      const queued = new Int32Array(729);
      let round = 0;
      const refuted = (target) => {
        cells.set(cell0);
        houses.set(house0);
        round++;
        let size = 0;
        queue[size++] = target;
        queued[target] = round;
        for (let qi = 0; qi < size; qi++) {
          const r = queue[qi];
          for (let i = wOff[r]; i < wOff[r + 1]; i++) {
            const a = wList[i];
            const c = (a / 9) | 0;
            const d = a - c * 9;
            if (!((cells[c] >> d) & 1)) continue;
            cells[c] ^= 1 << d;
            let m = cells[c];
            if (m === 0) return true;
            if ((m & (m - 1)) === 0) {
              const b = c * 9 + ctz[m];
              if (queued[b] !== round) {
                queued[b] = round;
                queue[size++] = b;
              }
            }
            for (let hk = 0; hk < 3; hk++) {
              const h = houseOf[c * 3 + hk];
              houses[d * 27 + h] &= ~(1 << posOf[c * 3 + hk]);
              m = houses[d * 27 + h];
              if (m === 0) return true;
              if ((m & (m - 1)) === 0) {
                const b = houseCell[h * 9 + ctz[m]] * 9 + d;
                if (queued[b] !== round) {
                  queued[b] = round;
                  queue[size++] = b;
                }
              }
            }
          }
        }
        return false;
      };
      for (let n = 0; n < 729; n++) {
        if ((cand0[(n / 9) | 0] >> n % 9) & 1 && refuted(n)) list.push(n);
      }
      return list;
    };

    return { cand0, search, record, targets };
  },

  _whipHint: (cand0, meta) => {
    const cellOf = (cand) => (cand / 9) | 0;
    const digitOf = (cand) => (cand % 9) + 1;
    const rc = (cand) => [(cellOf(cand) / 9) | 0, cellOf(cand) % 9];
    const loc = (cand) => techniques._formatCellsRC([rc(cand)]);
    const unitIds = (v) => {
      const ids = [];
      for (let id = 0; id < 81; id++) {
        const r = (id / 9) | 0;
        const c = id % 9;
        const index =
          v.kind === "row"
            ? r
            : v.kind === "col"
              ? c
              : ((r / 3) | 0) * 3 + ((c / 3) | 0);
        if (index === v.index) ids.push(id);
      }
      return ids;
    };
    const members = (v) => {
      const out = [];
      if (v.kind === "cell") {
        for (let d = 1; d <= 9; d++) {
          if ((cand0[v.cell] >> (d - 1)) & 1) out.push(v.cell * 9 + d - 1);
        }
        return out;
      }
      for (const id of unitIds(v)) {
        if ((cand0[id] >> (v.digit - 1)) & 1) out.push(id * 9 + v.digit - 1);
      }
      return out;
    };
    const setsOf = (cand) => {
      const id = cellOf(cand);
      const r = (id / 9) | 0;
      const c = id % 9;
      const digit = digitOf(cand);
      return [
        { kind: "cell", cell: id },
        { kind: "row", index: r, digit },
        { kind: "col", index: c, digit },
        { kind: "box", index: ((r / 3) | 0) * 3 + ((c / 3) | 0), digit },
      ];
    };
    const setKey = techniques._tlgSetKey;
    const setHas = (set, cand) =>
      techniques._tlgSetHas(set, [cellOf(cand), digitOf(cand)]);

    const { target, chain } = meta;
    const last = chain[chain.length - 1];
    const [tr, tc] = rc(target);
    const removals = [{ r: tr, c: tc, num: digitOf(target) }];

    const assumed = `(${digitOf(target)})${loc(target)}`;
    let detail = assumed;
    let lastDigit = digitOf(target);
    for (const item of chain) {
      const dl = digitOf(item.left);
      if (item.right.length === 0) {
        detail += `-(${dl})${loc(item.left)}`;
      } else if (item.var.kind === "cell") {
        lastDigit = digitOf(item.right[0]);
        detail += `-(${dl}=${lastDigit})${loc(item.left)}`;
      } else {
        const prefix = lastDigit === dl ? "" : `(${dl})`;
        detail += `-${prefix}${loc(item.left)}=${loc(item.right[0])}`;
        lastDigit = dl;
      }
    }

    const mainInfo =
      last.var.kind === "cell"
        ? t("teks_whip_cell_empty", assumed, loc(last.var.cell * 9))
        : t(
            "teks_whip_house_empty",
            assumed,
            last.var.digit,
            t(
              "teks_unit_with_index",
              t("teks_unit_" + last.var.kind),
              last.var.index + 1,
            ),
          );

    const candidateColors = [];
    const candidateMarks = [
      { r: tr, c: tc, num: digitOf(target), marker: "slash", color: 0 },
    ];
    const colored = new Set([target]);
    const paint = (cand, color, marker) => {
      if (colored.has(cand)) return;
      colored.add(cand);
      const [r, c] = rc(cand);
      candidateColors.push({ r, c, num: digitOf(cand), color });
      candidateMarks.push({ r, c, num: digitOf(cand), marker, color });
    };
    const links = [];
    const line = (from, to, style) => {
      const [r1, c1] = rc(from);
      const [r2, c2] = rc(to);
      links.push({
        r1,
        c1,
        n1: digitOf(from),
        r2,
        c2,
        n2: digitOf(to),
        color: 0,
        style,
      });
    };
    for (const item of chain) {
      for (const right of item.right) paint(right, 4, "circle");
    }
    let previous = target;
    for (const item of chain) {
      paint(item.left, 5, "slash");
      line(previous, item.left, "dash");
      if (item.right.length > 0) {
        line(item.left, item.right[0], "solid");
        previous = item.right[0];
      }
    }
    for (const item of chain) {
      for (const cand of members(item.var)) paint(cand, 7, "slash");
    }
    const emptied =
      last.var.kind === "cell"
        ? [last.var.cell]
        : members(last.var).map(cellOf);
    const cellColors = emptied.map((id) => ({
      r: (id / 9) | 0,
      c: id % 9,
      color: 1,
      mode: "add",
    }));

    const logic = techniques._tlgBuilder(removals);
    const truthKeys = new Set();
    for (const item of chain) {
      logic.truth(item.var);
      truthKeys.add(setKey(item.var));
    }
    const pool = new Map();
    const pending = new Set();
    const trues = [target];
    for (const item of chain) {
      for (const dead of members(item.var)) {
        if (item.right.includes(dead) || pending.has(dead)) continue;
        pending.add(dead);
        for (const killer of trues) {
          for (const set of setsOf(killer)) {
            const key = setKey(set);
            if (truthKeys.has(key) || !setHas(set, dead)) continue;
            if (!pool.has(key)) pool.set(key, { set, covers: [] });
            pool.get(key).covers.push(dead);
          }
        }
      }
      if (item.right.length > 0) trues.push(item.right[0]);
    }
    while (pending.size > 0) {
      let best = null;
      let bestCount = 0;
      for (const option of pool.values()) {
        let n = 0;
        for (const dead of option.covers) if (pending.has(dead)) n++;
        if (n > bestCount) {
          best = option;
          bestCount = n;
        }
      }
      if (!best) break;
      logic.linkSet(best.set);
      for (const dead of best.covers) pending.delete(dead);
    }

    return {
      change: true,
      type: "remove",
      cells: removals,
      hint: {
        name: t("teks_whip"),
        mainInfo,
        detail: `[${chain.length}] ${detail}`,
      },
      visualPlan: {
        highlight: { digit: null, state: 0 },
        cellColors,
        candidateColors,
        candidateMarks,
        links,
      },
      tlg: logic.logic(),
      meta,
    };
  },

  whip: (board, pencils, findAll = false) => {
    const engine = techniques._whipEngine(board, pencils);
    const maxLen = techniques._whipMaxLength;
    const targets = engine.targets();
    if (findAll) {
      const results = [];
      for (const target of targets) {
        for (let length = 1; length <= maxLen; length++) {
          const outcome = engine.search(target, length);
          if (outcome === 1) {
            results.push(techniques._whipHint(engine.cand0, engine.record()));
          }
          if (outcome !== 0) break;
        }
      }
      return results;
    }
    let live = targets;
    for (let length = 1; length <= maxLen && live.length > 0; length++) {
      const kept = [];
      for (const target of live) {
        const outcome = engine.search(target, length);
        if (outcome === 1) {
          return techniques._whipHint(engine.cand0, engine.record());
        }
        if (outcome === 0) kept.push(target);
      }
      live = kept;
    }
    return { change: false };
  },
});
