let _memoComplexFish = {
  franken: new Set(),
  mutant: new Set(),
};

window.resetComplexFishMemo = function () {
  _memoComplexFish.franken = new Set();
  _memoComplexFish.mutant = new Set();
};

const CELL_PART = new Uint8Array(81);
const CELL_BIT = new Int32Array(81);
for (let id = 0; id < 81; id++) {
  CELL_PART[id] = (id / 27) | 0;
  CELL_BIT[id] = 1 << (id % 27);
}

const PEER = new Int32Array(81 * 3);
for (let id = 0; id < 81; id++) {
  for (let part = 0; part < 3; part++)
    PEER[id * 3 + part] = PEER_BITSETS[id][part];
}

const UNIT_POS = new Int32Array(27 * 3);
for (let u = 0; u < 27; u++) {
  for (let part = 0; part < 3; part++)
    UNIT_POS[u * 3 + part] = UNIT_BITSETS[u][part];
}

const UNIT_IDS = [];
for (let u = 0; u < 27; u++) {
  const ids = [];
  for (let part = 0; part < 3; part++) {
    let m = UNIT_POS[u * 3 + part];
    while (m) {
      ids.push(part * 27 + (31 - Math.clz32(m & -m)));
      m &= m - 1;
    }
  }
  UNIT_IDS.push(ids);
}

const UNIT_CELLS = UNIT_IDS.map((ids) =>
  ids.map((id) => [(id / 9) | 0, id % 9]),
);
const UNIT_OFFSET = { row: 0, col: 9, box: 18 };

const lowest = (m) => 31 - Math.clz32(m & -m);

const pop = (m) => {
  let n = 0;
  while (m) {
    m &= m - 1;
    n++;
  }
  return n;
};

const bits9 = (m) => {
  const out = [];
  while (m) {
    out.push(lowest(m));
    m &= m - 1;
  }
  return out;
};

const boxOf = (r, c) => ((r / 3) | 0) * 3 + ((c / 3) | 0);
const pointOf = (r, c) => (r % 3) * 3 + (c % 3);

const HOUSE_OF = {
  row: (id) => (id / 9) | 0,
  col: (id) => id % 9,
  box: (id) => boxOf((id / 9) | 0, id % 9),
};

const buildGrid = (pencils) => {
  const cand = new Uint16Array(81);
  const row = new Uint16Array(81);
  const col = new Uint16Array(81);
  const box = new Uint16Array(81);
  const pos = new Int32Array(27);

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const set = pencils[r][c];
      if (!set || set.size === 0) continue;
      const id = r * 9 + c;
      const b = boxOf(r, c);
      const p = pointOf(r, c);
      const part = CELL_PART[id];
      const bit = CELL_BIT[id];
      let cm = 0;
      for (const d of set) {
        const k = d - 1;
        cm |= 1 << k;
        row[k * 9 + r] |= 1 << c;
        col[k * 9 + c] |= 1 << r;
        box[k * 9 + b] |= 1 << p;
        pos[k * 3 + part] |= bit;
      }
      cand[id] = cm;
    }
  }
  return { cand, row, col, box, pos };
};

const commonPeers = (g, id1, id2, k) => {
  const out = [];
  for (let part = 0; part < 3; part++) {
    let m = PEER[id1 * 3 + part] & PEER[id2 * 3 + part] & g.pos[k * 3 + part];
    const base = part * 27;
    while (m) {
      const b = lowest(m);
      out.push(base + b);
      m &= m - 1;
    }
  }
  return out;
};

const seesId = (id1, id2) =>
  (PEER[id1 * 3 + CELL_PART[id2]] & CELL_BIT[id2]) !== 0;

const SEES_MATRIX = new Uint8Array(81 * 81);
for (let id1 = 0; id1 < 81; id1++) {
  for (let id2 = 0; id2 < 81; id2++) {
    if ((PEER[id1 * 3 + CELL_PART[id2]] & CELL_BIT[id2]) !== 0) {
      SEES_MATRIX[id1 * 81 + id2] = 1;
    }
  }
}

const _getUniqueRemovals = (arr) => {
  const seen = new Uint8Array(4096);
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    const el = arr[i];
    const key = (el.r << 8) | (el.c << 4) | el.num;
    if (seen[key] === 0) {
      seen[key] = 1;
      result.push(el);
    }
  }
  return result;
};

class AICNode {
  /**
   * @param {number[]} cells - Array of cell IDs (0-80). For basic nodes, length is 1.
   * @param {number[]} digits - Array of digits (1-9). For basic nodes, length is 1.
   */
  constructor(cells, digits) {
    this.cells = cells;
    this.digits = digits;

    this.isSingleDigit = this.digits.length === 1;
    this.isSingleCell = this.cells.length === 1;

    // Initialize 9 bitsets, each consisting of three 27-bit parts
    this.NodeBitset = Array.from({ length: 9 }, () => [0, 0, 0]);
    this.NandBitset = Array.from({ length: 9 }, () => [0, 0, 0]);

    // --- 1. Populate NodeBitset ---
    // Only enable the bit for the specific cell(s) and digit(s) this node represents
    for (const d of this.digits) {
      for (const id of this.cells) {
        const part = Math.floor(id / 27);
        const bit = id % 27;
        this.NodeBitset[d - 1][part] |= 1 << bit;
      }
    }

    // --- 2. Populate NandBitset (Weak Links) ---

    // Process A: Single Digit (e.g., standard nodes or grouped line/box nodes)
    if (this.isSingleDigit) {
      const d = this.digits[0];

      // Calculate common peers: Intersection (AND) of peers for all cells in the node
      let commonPeers = null;
      for (const id of this.cells) {
        if (commonPeers === null) {
          // Copy the 3 parts from the first cell to initialize
          commonPeers = [...PEER_BITSETS[id]];
        } else {
          // Bitwise AND intersection for each of the 3 parts
          commonPeers[0] &= PEER_BITSETS[id][0];
          commonPeers[1] &= PEER_BITSETS[id][1];
          commonPeers[2] &= PEER_BITSETS[id][2];
        }
      }

      if (commonPeers !== null) {
        // Apply the resolved common peers directly into the NandBitset
        this.NandBitset[d - 1][0] |= commonPeers[0];
        this.NandBitset[d - 1][1] |= commonPeers[1];
        this.NandBitset[d - 1][2] |= commonPeers[2];
      }
    }

    // Process B: Single Cell (e.g., standard nodes or intra-cell bivalue nodes)
    if (this.isSingleCell) {
      const id = this.cells[0];
      const part = Math.floor(id / 27);
      const bit = id % 27;

      // Enable the bits of this cell for all OTHER digits (mutually exclusive)
      for (let d = 1; d <= 9; d++) {
        if (!this.digits.includes(d)) {
          this.NandBitset[d - 1][part] |= 1 << bit;
        }
      }
    }

    // Note: Because we used two separate `if` statements above,
    // a basic node (which is BOTH single cell and single digit) will process both natively!
  }
}

const techniques = {};

Object.assign(techniques, {
  // Lab option: hints in Eureka notation, Sue de Coq as Truths and Links.
  _advancedDetail: false,

  _templatingCache: null,

  _getBoxIndex: (r, c) => boxOf(r, c),
  _getPointIndex: (r, c) => pointOf(r, c),

  _cellToId: (r, c) => r * 9 + c,
  _idToCell: (id) => [Math.floor(id / 9), id % 9],

  _sees: (cell1, cell2) => {
    const id1 = cell1[0] * 9 + cell1[1];
    const id2 = cell2[0] * 9 + cell2[1];
    return SEES_MATRIX[id1 * 81 + id2] === 1;
  },

  _commonVisibleCells: (cell1, cell2) => {
    const id1 = cell1[0] * 9 + cell1[1];
    const id2 = cell2[0] * 9 + cell2[1];

    const common = [];
    for (let part = 0; part < 3; part++) {
      let m = PEER[id1 * 3 + part] & PEER[id2 * 3 + part];
      const base = part * 27;
      while (m) {
        const b = 31 - Math.clz32(m & -m);
        common.push(techniques._idToCell(base + b));
        m &= m - 1;
      }
    }
    return common;
  },
  _getCommonUnits: (cells) => {
    // Determine which units (row, col, box) contain ALL the provided cells
    if (!cells || cells.length === 0) return [];

    const rSet = new Set(cells.map(([r, _]) => r));
    const cSet = new Set(cells.map(([_, c]) => c));
    const bSet = new Set(cells.map(([r, c]) => techniques._getBoxIndex(r, c)));

    const units = [];
    // If all cells share the same row index, get that row's cells
    if (rSet.size === 1)
      units.push({
        type: "row",
        idx: rSet.values().next().value,
        cells: techniques._getUnitCells("row", rSet.values().next().value),
      });

    // If all cells share the same col index, get that col's cells
    if (cSet.size === 1)
      units.push({
        type: "col",
        idx: cSet.values().next().value,
        cells: techniques._getUnitCells("col", cSet.values().next().value),
      });

    // If all cells share the same box index, get that box's cells
    if (bSet.size === 1)
      units.push({
        type: "box",
        idx: bSet.values().next().value,
        cells: techniques._getUnitCells("box", bSet.values().next().value),
      });

    return units;
  },

  _commonPeerIds: (ids) => {
    const peers = [];
    for (let part = 0; part < 3; part++) {
      let m = 0x7ffffff;
      for (const id of ids) m &= PEER[id * 3 + part];
      const base = part * 27;
      while (m) {
        peers.push(base + lowest(m));
        m &= m - 1;
      }
    }
    return peers;
  },

  _housesOf: (id) => {
    const r = Math.floor(id / 9);
    const c = id % 9;
    return [r, 9 + c, 18 + boxOf(r, c)];
  },

  _sharedHouses: (ids) => {
    const houses = [];
    if (ids.length === 0) return houses;
    const r0 = Math.floor(ids[0] / 9);
    const c0 = ids[0] % 9;
    const b0 = boxOf(r0, c0);
    let sameRow = true;
    let sameCol = true;
    let sameBox = true;
    for (let i = 1; i < ids.length; i++) {
      const r = Math.floor(ids[i] / 9);
      const c = ids[i] % 9;
      if (r !== r0) sameRow = false;
      if (c !== c0) sameCol = false;
      if (boxOf(r, c) !== b0) sameBox = false;
    }
    if (sameRow) houses.push(r0);
    if (sameCol) houses.push(9 + c0);
    if (sameBox) houses.push(18 + b0);
    return houses;
  },

  _unitTypes: () => [
    { name: "box", label: t("teks_unit_box") },
    { name: "row", label: t("teks_unit_row") },
    { name: "col", label: t("teks_unit_col") },
  ],

  _rowThenCol: (search, findAll) => {
    if (findAll) return [...search(true), ...search(false)];
    const rowResult = search(true);
    return rowResult.change ? rowResult : search(false);
  },

  combinations: function* (arr, size) {
    if (size > arr.length) return;
    const indices = Array.from({ length: size }, (_, i) => i);
    const result = new Array(size); // Pre-allocate
    while (true) {
      for (let k = 0; k < size; k++) result[k] = arr[indices[k]];
      yield result.slice();
      let i = size - 1;
      while (i >= 0 && indices[i] === i + arr.length - size) {
        i--;
      }
      if (i < 0) return;
      indices[i]++;
      for (let j = i + 1; j < size; j++) {
        indices[j] = indices[j - 1] + 1;
      }
    }
  },

  _getUnitCells: (unitType, idx) => UNIT_CELLS[UNIT_OFFSET[unitType] + idx],

  // --- UNIT CACHING ---
  _getUnitCellsCached: (unitIndex) => UNIT_CELLS[unitIndex],

  // Accepts {r,c} objects, [r,c] pairs, or 0..80 cell ids.
  _normalizeCells: (cells) =>
    cells.map((cell) =>
      typeof cell === "number"
        ? [Math.floor(cell / 9), cell % 9]
        : [
            cell.r !== undefined ? cell.r : cell[0],
            cell.c !== undefined ? cell.c : cell[1],
          ],
    ),

  // Compresses a cell list into the shortest readable notation
  _formatCellsRC: (cells) => {
    if (!cells || cells.length === 0) return "";
    const ids = [
      ...new Set(techniques._normalizeCells(cells).map(([r, c]) => r * 9 + c)),
    ].sort((a, b) => a - b);
    if (ids.length === 1) {
      return `r${Math.floor(ids[0] / 9) + 1}c${(ids[0] % 9) + 1}`;
    }
    const rowCount = new Set(ids.map((id) => Math.floor(id / 9))).size;
    const colCount = new Set(ids.map((id) => id % 9)).size;
    if (rowCount > 1 && colCount > 1 && ids.length === rowCount * colCount) {
      return techniques._formatRectangleBounds(ids);
    }

    const lineToken = (isRow, line, members) => {
      const digits = members.map((n) => n + 1).join("");
      return isRow ? `r${line + 1}c${digits}` : `r${digits}c${line + 1}`;
    };

    const greedy = () => {
      const remaining = new Set(ids);
      const tokens = [];
      while (remaining.size > 0) {
        const byRow = new Map();
        const byCol = new Map();
        for (const id of remaining) {
          const r = Math.floor(id / 9);
          const c = id % 9;
          if (!byRow.has(r)) byRow.set(r, []);
          byRow.get(r).push(c);
          if (!byCol.has(c)) byCol.set(c, []);
          byCol.get(c).push(r);
        }
        let best = null;
        for (const [r, cols] of byRow) {
          if (!best || cols.length > best.members.length) {
            best = { isRow: true, line: r, members: cols };
          }
        }
        for (const [c, rows] of byCol) {
          if (rows.length > best.members.length) {
            best = { isRow: false, line: c, members: rows };
          }
        }
        const members = best.members;
        if (best.isRow) {
          tokens.push({
            r: best.line,
            c: members[0],
            text: lineToken(true, best.line, members),
          });
          for (const c of members) remaining.delete(best.line * 9 + c);
        } else {
          tokens.push({
            r: members[0],
            c: best.line,
            text: lineToken(false, best.line, members),
          });
          for (const r of members) remaining.delete(r * 9 + best.line);
        }
      }
      tokens.sort((a, b) => a.r - b.r || a.c - b.c);
      return tokens.map((token) => token.text).join(",");
    };

    const byLine = (isRow) => {
      const groups = new Map();
      for (const id of ids) {
        const line = isRow ? Math.floor(id / 9) : id % 9;
        if (!groups.has(line)) groups.set(line, []);
        groups.get(line).push(isRow ? id % 9 : Math.floor(id / 9));
      }
      return [...groups.keys()]
        .sort((a, b) => a - b)
        .map((line) => lineToken(isRow, line, groups.get(line)))
        .join(",");
    };

    let shortest = greedy();
    for (const text of [byLine(true), byLine(false)]) {
      if (text.length < shortest.length) shortest = text;
    }
    return shortest;
  },

  _formatBoxPoints: (cells, boxIndex) => {
    if (!cells || cells.length === 0) return "";
    const points = techniques
      ._normalizeCells(cells)
      .map(([r, c]) => (r % 3) * 3 + (c % 3) + 1)
      .sort((a, b) => a - b)
      .join("");
    return `b${boxIndex + 1}p${points}`;
  },

  _formatRectangleBounds: (cells) => {
    const normalized = techniques._normalizeCells(cells);
    const rows = [...new Set(normalized.map(([r]) => r + 1))]
      .sort((a, b) => a - b)
      .join("");
    const columns = [...new Set(normalized.map(([, c]) => c + 1))]
      .sort((a, b) => a - b)
      .join("");
    return `r${rows}c${columns}`;
  },

  _formatGuardianExtras: (cells, excludedDigits, pencils) =>
    cells
      .map(([r, c]) => {
        const extras = [...pencils[r][c]]
          .filter((digit) => !excludedDigits.has(digit))
          .sort((a, b) => a - b)
          .join("");
        return `(${extras})r${r + 1}c${c + 1}`;
      })
      .join(","),

  _formatAicLocation: (cells, preferBox = false) => {
    if (cells.length === 0) return "";
    if (cells.length === 1) {
      const r = Math.floor(cells[0] / 9);
      const c = cells[0] % 9;
      if (preferBox) {
        const box = boxOf(r, c) + 1;
        const point = (r % 3) * 3 + (c % 3) + 1;
        return `b${box}p${point}`;
      }
      return `r${r + 1}c${c + 1}`;
    }
    const boxes = [...new Set(cells.map((id) => HOUSE_OF.box(id) + 1))];
    if (preferBox && boxes.length === 1) {
      const points = cells
        .map((id) => (Math.floor(id / 9) % 3) * 3 + ((id % 9) % 3) + 1)
        .sort((a, b) => a - b);
      return `b${boxes[0]}p${points.join("")}`;
    }
    const rows = [...new Set(cells.map((id) => Math.floor(id / 9) + 1))].sort(
      (a, b) => a - b,
    );
    const columns = [...new Set(cells.map((id) => (id % 9) + 1))].sort(
      (a, b) => a - b,
    );
    if (rows.length === 1) return `r${rows[0]}c${columns.join("")}`;
    if (columns.length === 1) return `r${rows.join("")}c${columns[0]}`;
    return [...cells]
      .sort((a, b) => a - b)
      .map((id) => `r${Math.floor(id / 9) + 1}c${(id % 9) + 1}`)
      .join("");
  },

  _formatCompactAicLocation: (cells) => {
    if (cells.length <= 1) return techniques._formatAicLocation(cells);
    const uniqueCells = [...new Set(cells)];
    const rows = new Set(uniqueCells.map((id) => Math.floor(id / 9)));
    const columns = new Set(uniqueCells.map((id) => id % 9));
    if (rows.size === 1 || columns.size === 1) {
      return techniques._formatAicLocation(uniqueCells);
    }
    const groupByRow = rows.size <= columns.size;
    const groups = new Map();
    for (const id of uniqueCells) {
      const key = groupByRow ? Math.floor(id / 9) : id % 9;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(groupByRow ? id % 9 : Math.floor(id / 9));
    }
    return Array.from(groups.entries())
      .map(([key, values]) => {
        const positions = values
          .sort((a, b) => a - b)
          .map((value) => value + 1)
          .join("");
        return groupByRow
          ? `r${key + 1}c${positions}`
          : `r${positions}c${key + 1}`;
      })
      .join(",");
  },

  _hasNandCandidates: (node, pencils) => {
    const digit = node.digits[0];
    for (let part = 0; part < 3; part++) {
      let mask = node.NandBitset[digit - 1][part];
      let bit = 0;
      while (mask > 0) {
        if (mask & 1) {
          const id = part * 27 + bit;
          const r = Math.floor(id / 9);
          const c = id % 9;
          if (pencils[r][c] && pencils[r][c].has(digit)) return true;
        }
        mask >>>= 1;
        bit++;
      }
    }
    return false;
  },

  _cellBitsetAnd: (left, right) => [
    left[0] & right[0],
    left[1] & right[1],
    left[2] & right[2],
  ],

  _setCellBit: (bitset, id) => {
    bitset[Math.floor(id / 27)] |= 1 << (id % 27);
  },

  _getCellBits: (bitset) => {
    const ids = [];
    for (let part = 0; part < 3; part++) {
      let mask = bitset[part];
      let bit = 0;
      while (mask > 0) {
        if (mask & 1) ids.push(part * 27 + bit);
        mask >>= 1;
        bit++;
      }
    }
    return ids;
  },

  _tlgSetKey: (set) =>
    set.kind === "cell"
      ? "cell" + set.cell
      : set.kind + set.index + "," + set.digit,

  _tlgSetHas: (set, [id, digit]) =>
    set.kind === "cell"
      ? set.cell === id
      : set.digit === digit && HOUSE_OF[set.kind](id) === set.index,

  _tlgCommonSets: (cands) => {
    const [id0, digit] = cands[0];
    if (cands.every(([id]) => id === id0)) {
      return [{ kind: "cell", cell: id0 }];
    }
    if (!cands.every(([, d]) => d === digit)) return [];
    const sets = [];
    for (const kind of ["row", "col", "box"]) {
      const index = HOUSE_OF[kind](id0);
      if (cands.every(([id]) => HOUSE_OF[kind](id) === index)) {
        sets.push({ kind, index, digit });
      }
    }
    return sets;
  },

  _tlgExactHouse: (ids, digit, pencils) => {
    for (const kind of ["row", "col", "box"]) {
      const index = HOUSE_OF[kind](ids[0]);
      if (!ids.every((id) => HOUSE_OF[kind](id) === index)) continue;
      const holders = UNIT_CELLS[UNIT_OFFSET[kind] + index].filter(
        ([r, c]) => pencils[r][c] && pencils[r][c].has(digit),
      );
      if (holders.length === ids.length) return { kind, index, digit };
    }
    return null;
  },

  _tlgLogic: (truths, links) => {
    const seen = new Set();
    const unique = (sets) =>
      sets.filter((set) => {
        const key = techniques._tlgSetKey(set);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    return { truths: unique(truths), links: unique(links) };
  },

  // Houses by kind, e.g. "c37b4".
  _formatHouses: (sets) =>
    ["row", "col", "box"]
      .map((kind) => {
        const lines = sets
          .filter((set) => set.kind === kind)
          .map((set) => set.index + 1)
          .sort((a, b) => a - b);
        return lines.length > 0 ? kind[0] + lines.join("") : "";
      })
      .join(""),

  // Every base and every cover the fish needs, the fins' houses included.
  _formatFishSets: (digit, { truths, links }) =>
    `(${digit})(${techniques._formatHouses(truths)}\\${techniques._formatHouses(links)})`,

  // Sets sharing a house are joined, e.g. "48r3" (manual.md 4.5).
  _formatSetGroup: (sets) => {
    const groups = new Map();
    for (const set of sets) {
      const [head, house] =
        set.kind === "cell"
          ? [Math.floor(set.cell / 9) + 1, `n${(set.cell % 9) + 1}`]
          : [set.digit, `${set.kind[0]}${set.index + 1}`];
      if (!groups.has(house)) groups.set(house, []);
      groups.get(house).push(head);
    }
    return [...groups]
      .map(([house, heads]) => heads.sort((a, b) => a - b).join("") + house)
      .join(" ");
  },

  _formatTruthLinkSets: ({ truths, links }) =>
    `T: ${techniques._formatSetGroup(truths) || "-"} / L: ${techniques._formatSetGroup(links) || "-"}`,

  _tlgBuilder: (removals = []) => {
    const setKey = techniques._tlgSetKey;
    const setHas = techniques._tlgSetHas;
    const targets = removals.map(({ r, c, num }) => [r * 9 + c, num]);
    const truths = [];
    const links = [];
    const groups = [[]];
    let board = null;
    const drawn = new Set();
    const add = (list, set) => {
      if (!set) return;
      list.push(set);
      drawn.add(setKey(set));
    };
    const link = (cands, carries = () => true) => {
      const options = techniques._tlgCommonSets(cands);
      if (options.length === 0) return false;
      if (options.some((set) => drawn.has(setKey(set)))) return true;
      const score = (set) =>
        targets.filter((cand) => setHas(set, cand) && carries(cand)).length;
      let best = options[0];
      let bestScore = options.length > 1 ? score(best) : 0;
      for (let i = 1; i < options.length; i++) {
        const optionScore = score(options[i]);
        if (optionScore > bestScore) {
          best = options[i];
          bestScore = optionScore;
        }
      }
      add(links, best);
      return true;
    };
    const connect = (a, b, carries) => {
      if (link([...a, ...b], carries)) return;
      if (a.length > 1) {
        for (const cand of a) connect([cand], b, carries);
      } else if (b.length > 1) {
        for (const cand of b) connect(a, [cand], carries);
      }
    };
    return {
      targets,
      truth: (set) => add(truths, set),
      linkSet: (set) => add(links, set),
      link,
      connect,
      pattern: () => {
        if (groups[groups.length - 1].length > 0) groups.push([]);
      },
      holds: (cands) =>
        [...truths, ...links].some((set) =>
          cands.every((cand) => setHas(set, cand)),
        ),
      // A rectangle is marked on two opposite corners, preferably where each
      // mark sits on a candidate or on a solved cell's own digit; a larger
      // pattern on every candidate. Without values a solved cell takes any
      // digit.
      deadly: (ids, digits, pencils, corners, values) => {
        board = pencils;
        const marks = groups[groups.length - 1];
        if (ids.length !== 4 || digits.length !== 2) {
          for (const id of ids) {
            for (const digit of digits) marks.push(id * 9 + digit - 1);
          }
          return;
        }
        const [low, high] = [Math.min(...digits), Math.max(...digits)];
        const sorted = [...ids].sort((a, b) => a - b);
        const fallback = corners || [
          sorted[0] * 9 + low - 1,
          sorted[3] * 9 + high - 1,
        ];
        const onValue = (cand) =>
          values[Math.floor(cand / 81)][Math.floor(cand / 9) % 9] === (cand % 9) + 1;
        const shown = (cand) => {
          const cell = pencils[Math.floor(cand / 81)][Math.floor(cand / 9) % 9];
          if (cell.size === 0) return !values || onValue(cand);
          return cell.has((cand % 9) + 1);
        };
        const placed = (cand) =>
          pencils[Math.floor(cand / 81)][Math.floor(cand / 9) % 9].size > 0 ||
          onValue(cand);
        const choices = [fallback];
        for (const [a, b] of [
          [sorted[0], sorted[3]],
          [sorted[1], sorted[2]],
        ]) {
          choices.push([a * 9 + low - 1, b * 9 + high - 1]);
          choices.push([a * 9 + high - 1, b * 9 + low - 1]);
        }
        marks.push(
          ...(choices.find((pair) => pair.every(shown)) ||
            (values && choices.find((pair) => pair.every(placed))) ||
            fallback),
        );
      },
      logic: () => {
        // A Truth with no candidate left, on a solved pattern cell or a digit
        // already placed in its house, would make the engine refuse the step.
        const live = board
          ? truths.filter((set) =>
              set.kind === "cell"
                ? board[Math.floor(set.cell / 9)][set.cell % 9].size > 0
                : UNIT_CELLS[UNIT_OFFSET[set.kind] + set.index].some(([r, c]) =>
                    board[r][c].has(set.digit),
                  ),
            )
          : truths;
        const logic = techniques._tlgLogic(live, links);
        const marked = new Map();
        for (const group of groups) {
          if (group.length === 0) continue;
          const key = [...new Set(group)].sort((a, b) => a - b).join(",");
          if (!marked.has(key)) marked.set(key, group);
        }
        if (marked.size === 1) logic.aurMarks = [...marked.values()][0];
        else if (marked.size > 1) logic.aurGroups = [...marked.values()];
        return logic;
      },
    };
  },

  _tlgDeadlyCells: (cells, digits, pencils, removals, values) => {
    const logic = techniques._tlgBuilder(removals);
    const ids = cells.map(([r, c]) => r * 9 + c);
    logic.deadly(ids, digits, pencils, undefined, values);
    for (const id of ids) logic.truth({ kind: "cell", cell: id });
    return logic;
  },

  _tlgDeadlyLogic: (cells, digits, pencils, removals, build = () => {}) => {
    const logic = techniques._tlgDeadlyCells(cells, digits, pencils, removals);
    build(logic);
    return logic.logic();
  },

  _deadlyResultMaker:
    (typeNames, digitsKey, digitsArgs, getVisualPlan) =>
    (type, removals, detail, extraData, tlg) => {
      const cells = _getUniqueRemovals(removals);
      return {
        change: true,
        type: "remove",
        cells,
        hint: {
          name: t(typeNames[type]),
          mainInfo: t(digitsKey, ...digitsArgs),
          detail,
        },
        visualPlan: getVisualPlan(type, cells, extraData),
        ...(tlg && { tlg }),
      };
    },

  _tlgNodeTools: (logic, pencils) => {
    const candsOf = (node) => {
      const cands = [];
      for (const id of node.cells) {
        for (const d of node.digits) {
          if (pencils[Math.floor(id / 9)][id % 9].has(d)) cands.push([id, d]);
        }
      }
      return cands;
    };
    const nandHas = (node, [id, d]) =>
      (node.NandBitset[d - 1][CELL_PART[id]] & CELL_BIT[id]) !== 0;
    const tie = (cand, node) =>
      logic.connect([cand], candsOf(node), (other) => nandHas(node, other));
    const weak = (p, q) =>
      logic.connect(
        candsOf(p),
        candsOf(q),
        (cand) => nandHas(p, cand) && nandHas(q, cand),
      );
    const reaches = (group, [id, d]) =>
      d === group.cands[0][1] &&
      !group.cellIds.includes(id) &&
      group.cands.every(([other]) => SEES_MATRIX[id * 81 + other] === 1);
    return { candsOf, nandHas, tie, weak, reaches };
  },
});
