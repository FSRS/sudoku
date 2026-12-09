Object.assign(techniques, {
  buildCandidateBitsets: (board, pencils) => {
    const candidateBitsets = Array.from({ length: 9 }, () => [0, 0, 0]);
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] === 0) {
          const id = r * 9 + c;
          for (const d of pencils[r][c]) {
            techniques._setCellBit(candidateBitsets[d - 1], id);
          }
        }
      }
    }
    return candidateBitsets;
  },

  generateBasicNodesFromBitsets: (candidateBitsets) => {
    const nodes = [];
    for (let d = 1; d <= 9; d++) {
      const bitset = candidateBitsets[d - 1];
      for (const id of techniques._getCellBits(bitset)) {
        nodes.push(new AICNode([id], [d]));
      }
    }

    return nodes;
  },

  _ensureBasicNodes: (board, pencils) => {
    const cache = techniques._aicCache;
    if (cache.AllNodes.length !== 0) return;
    const bitsets = techniques.buildCandidateBitsets(board, pencils);
    for (const node of techniques.generateBasicNodesFromBitsets(bitsets)) {
      cache.NodeCache.set(`${node.digits[0]}_${node.cells[0]}`, node);
      cache.AllNodes.push(node);
    }
  },

  _aicNode: (cache, cells, digits) => {
    const key = `${digits.join(",")}_${cells
      .slice()
      .sort((a, b) => a - b)
      .join(",")}`;
    let node = cache.NodeCache.get(key);
    if (!node) {
      node = new AICNode(cells, digits);
      cache.NodeCache.set(key, node);
      cache.AllNodes.push(node);
    }
    return node;
  },

  _expandAicClosure: (interestedNodes) => {
    let anyExpansion = false;

    // Expand NAND links only from newly discovered OR nodes.
    for (const A of interestedNodes) {
      const nextFrontier = [];
      const bits = A.OrNandBits;

      for (const B of A.OrFrontier) {
        for (const C of B.NandNodes) {
          const word = C.index >>> 5;
          const mask = 1 << (C.index & 31);
          if ((bits[word] & mask) === 0) {
            bits[word] |= mask;
            nextFrontier.push(C);
            anyExpansion = true;
          }
        }
      }

      A.OrNandFrontier = nextFrontier;
    }

    // Expand OR links only from newly discovered OR-NAND nodes. C.OrList is
    // read live, so a node expanded earlier in this pass already contributes
    // its new OR nodes, exactly as the Set version did.
    for (const A of interestedNodes) {
      const nextFrontier = [];
      const bits = A.OrBits;
      const orList = A.OrList;

      for (const C of A.OrNandFrontier) {
        const candidates = C.OrList;
        for (let i = 0; i < candidates.length; i++) {
          const D = candidates[i];
          const word = D.index >>> 5;
          const mask = 1 << (D.index & 31);
          if ((bits[word] & mask) === 0) {
            bits[word] |= mask;
            orList.push(D);
            nextFrontier.push(D);
            anyExpansion = true;
          }
        }
      }

      A.OrFrontier = nextFrontier;
    }

    return anyExpansion;
  },

  isBitsetSubset: (bitset1, bitset2) => {
    for (let d = 0; d < 9; d++) {
      for (let p = 0; p < 3; p++) {
        if ((bitset1[d][p] & bitset2[d][p]) !== bitset1[d][p]) {
          return false;
        }
      }
    }
    return true;
  },

  getBitsetIntersection: (bitset1, bitset2) => {
    const intersection = Array.from({ length: 9 }, () => [0, 0, 0]);
    let hasOverlap = false;

    for (let d = 0; d < 9; d++) {
      for (let p = 0; p < 3; p++) {
        intersection[d][p] = bitset1[d][p] & bitset2[d][p];
        if (intersection[d][p] !== 0) {
          hasOverlap = true;
        }
      }
    }
    return { hasOverlap, intersection };
  },

  buildBilocationOrMap: (nodes) => {
    const orMap = new Map();
    nodes.forEach((n) => orMap.set(n, new Set()));

    for (let d = 1; d <= 9; d++) {
      const dNodes = nodes.filter(
        (n) =>
          n.cells.length === 1 && n.digits.length === 1 && n.digits[0] === d,
      );

      for (let u = 0; u < 27; u++) {
        const parts = UNIT_BITSETS[u];
        const unitNodes = [];

        for (let i = 0; i < dNodes.length; i++) {
          const id = dNodes[i].cells[0];
          const p = Math.floor(id / 27);
          const b = id % 27;
          if ((parts[p] & (1 << b)) !== 0) {
            unitNodes.push(dNodes[i]);
          }
        }

        if (unitNodes.length === 2) {
          orMap.get(unitNodes[0]).add(unitNodes[1]);
          orMap.get(unitNodes[1]).add(unitNodes[0]);
        }
      }
    }
    return orMap;
  },

  buildGroupedOrMap: (pencils, getNode, groupedLinkRegistry) => {
    const orMap = new Map();
    const addLink = (cellsA, cellsB, digit, gateType) => {
      const nodeA = getNode(cellsA, digit);
      const nodeB = getNode(cellsB, digit);
      if (nodeA !== nodeB) {
        if (!orMap.has(nodeA)) orMap.set(nodeA, new Set());
        if (!orMap.has(nodeB)) orMap.set(nodeB, new Set());
        orMap.get(nodeA).add(nodeB);
        orMap.get(nodeB).add(nodeA);
        if (groupedLinkRegistry) {
          if (!groupedLinkRegistry.has(nodeA))
            groupedLinkRegistry.set(nodeA, new Map());
          if (!groupedLinkRegistry.has(nodeB))
            groupedLinkRegistry.set(nodeB, new Map());
          groupedLinkRegistry.get(nodeA).set(nodeB, gateType);
          groupedLinkRegistry.get(nodeB).set(nodeA, gateType);
        }
      }
    };

    for (let d = 1; d <= 9; d++) {
      for (let u = 0; u < 27; u++) {
        const presence = [];
        for (const i of UNIT_IDS[u]) {
          const r = Math.floor(i / 9);
          const c = i % 9;
          if (pencils[r][c] && pencils[r][c].has(d)) {
            presence.push(i);
          }
        }

        if (presence.length <= 2) continue;

        if (u < 18) {
          const boxMap = new Map();
          presence.forEach((id) => {
            const bId = HOUSE_OF.box(id);
            if (!boxMap.has(bId)) boxMap.set(bId, []);
            boxMap.get(bId).push(id);
          });

          if (boxMap.size === 2) {
            const groups = Array.from(boxMap.values());
            addLink(groups[0], groups[1], d);
          }
        } else {
          const rowMap = new Map();
          const colMap = new Map();
          presence.forEach((id) => {
            const r = Math.floor(id / 9);
            const c = id % 9;
            if (!rowMap.has(r)) rowMap.set(r, []);
            rowMap.get(r).push(id);
            if (!colMap.has(c)) colMap.set(c, []);
            colMap.get(c).push(id);
          });

          if (rowMap.size === 2) {
            const groups = Array.from(rowMap.values());
            addLink(groups[0], groups[1], d);
          }
          if (colMap.size === 2) {
            const groups = Array.from(colMap.values());
            addLink(groups[0], groups[1], d);
          }
          if (rowMap.size >= 2 && colMap.size >= 2) {
            let foundCross = false;
            for (const r of rowMap.keys()) {
              if (foundCross) break;
              for (const c of colMap.keys()) {
                const covered = presence.every(
                  (id) => Math.floor(id / 9) === r || id % 9 === c,
                );
                if (covered) {
                  const groupA = presence.filter(
                    (id) => Math.floor(id / 9) === r,
                  );
                  const groupB = presence.filter((id) => id % 9 === c);
                  if (groupA.length > 0 && groupB.length > 0) {
                    addLink(groupA, groupB, d);
                    foundCross = true;
                    break;
                  }
                }
              }
            }
          }
        }
      }
    }
    return orMap;
  },

  buildBivalueOrMap: (nodes) => {
    const orMap = new Map();
    nodes.forEach((n) => orMap.set(n, new Set()));

    const cellMap = new Map();
    for (const node of nodes) {
      if (node.cells.length !== 1 || node.digits.length !== 1) continue;

      const cId = node.cells[0];
      if (!cellMap.has(cId)) cellMap.set(cId, []);
      cellMap.get(cId).push(node);
    }

    for (const [_, cellNodes] of cellMap.entries()) {
      if (cellNodes.length === 2) {
        orMap.get(cellNodes[0]).add(cellNodes[1]);
        orMap.get(cellNodes[1]).add(cellNodes[0]);
      }
    }
    return orMap;
  },

  buildAlsOrMap: (board, pencils, getNode, alsLinkRegistry, options = {}) => {
    const normalizedOptions =
      options && typeof options === "object" ? options : {};

    const preferSmallestAls = normalizedOptions.preferSmallestAls === true;
    const requireAlsCellSubsetForDominance =
      normalizedOptions.requireAlsCellSubsetForDominance === true;

    const alses = techniques._collectAllALS(board, pencils);
    const candidateLinks = [];

    const hasNandCandidates = (node) =>
      techniques._hasNandCandidates(node, pencils);

    for (const als of alses) {
      const digits = Object.keys(als.candMap).map(Number);

      for (let i = 0; i < digits.length; i++) {
        for (let j = i + 1; j < digits.length; j++) {
          const d1 = digits[i];
          const d2 = digits[j];

          const cells1 = als.candMap[d1].map(([r, c]) => r * 9 + c);
          const cells2 = als.candMap[d2].map(([r, c]) => r * 9 + c);

          const node1 = getNode(cells1, d1);
          const node2 = getNode(cells2, d2);

          if (!hasNandCandidates(node1) || !hasNandCandidates(node2)) {
            continue;
          }

          candidateLinks.push({
            nodeA: node1,
            nodeB: node2,
            als,
          });
        }
      }
    }

    const isSubset = (subNode, superNode) => {
      if (subNode.digits[0] !== superNode.digits[0]) {
        return false;
      }

      return subNode.cells.every((id) => superNode.cells.includes(id));
    };

    const finalLinks = [];
    const linksByDigitPair = new Map();
    for (const link of candidateLinks) {
      const left = link.nodeA.digits[0];
      const right = link.nodeB.digits[0];
      const pairKey = left < right ? left * 10 + right : right * 10 + left;
      let bucket = linksByDigitPair.get(pairKey);
      if (!bucket) {
        bucket = [];
        linksByDigitPair.set(pairKey, bucket);
      }
      bucket.push(link);
    }

    for (let i = 0; i < candidateLinks.length; i++) {
      const candidate = candidateLinks[i];
      const { nodeA, nodeB, als } = candidate;

      let isDominated = false;

      const digitLeft = nodeA.digits[0];
      const digitRight = nodeB.digits[0];
      const peers =
        linksByDigitPair.get(
          digitLeft < digitRight
            ? digitLeft * 10 + digitRight
            : digitRight * 10 + digitLeft,
        ) || [];

      for (let j = 0; j < peers.length; j++) {
        const other = peers[j];
        if (other === candidate) continue;

        const directlyDominated =
          isSubset(other.nodeA, nodeA) && isSubset(other.nodeB, nodeB);

        const reverseDominated =
          isSubset(other.nodeA, nodeB) && isSubset(other.nodeB, nodeA);

        if (!directlyDominated && !reverseDominated) continue;

        const differentNodeSizes =
          other.nodeA.cells.length !== nodeA.cells.length ||
          other.nodeB.cells.length !== nodeB.cells.length;
        if (!differentNodeSizes) continue;

        const otherAlsCellsAreSubset =
          !requireAlsCellSubsetForDominance ||
          other.als.cells.every(([r, c]) =>
            als.cells.some(
              ([alsRow, alsColumn]) => alsRow === r && alsColumn === c,
            ),
          );

        if (otherAlsCellsAreSubset) {
          isDominated = true;
          break;
        }
      }

      if (!isDominated) {
        finalLinks.push(candidate);
      }
    }

    const alsMap = new Map();

    const registerAls = (nodeA, nodeB, als) => {
      if (!alsLinkRegistry.has(nodeA)) {
        alsLinkRegistry.set(nodeA, new Map());
      }

      const pairMap = alsLinkRegistry.get(nodeA);
      const existing = pairMap.get(nodeB);

      if (!existing) {
        pairMap.set(nodeB, als);
        return;
      }

      if (preferSmallestAls) {
        if (als.cells.length < existing.cells.length) pairMap.set(nodeB, als);
        return;
      }

      pairMap.set(nodeB, als);
    };

    for (const { nodeA, nodeB, als } of finalLinks) {
      if (als.cells.length <= 1) continue;

      if (!alsMap.has(nodeA)) alsMap.set(nodeA, new Set());
      if (!alsMap.has(nodeB)) alsMap.set(nodeB, new Set());

      alsMap.get(nodeA).add(nodeB);
      alsMap.get(nodeB).add(nodeA);

      if (alsLinkRegistry) {
        registerAls(nodeA, nodeB, als);
        registerAls(nodeB, nodeA, als);
      }
    }

    return alsMap;
  },

  // A finned fish is an OR gate between its fins and each cover's body.
  // Fins in one house make a DOF 1 fish; fins spread over more houses
  // (a "DOF 2" fish) are opt-in.
  _aicUseDof2Fish: false,

  // Fins whose cover is a box are written as box points.
  _formatFishNodeLocation: (fish, node) =>
    fish.finsInOneBox && node === fish.finNode
      ? techniques._formatAicLocation(node.cells, true)
      : techniques._formatCompactAicLocation(node.cells),

  buildFishOrMap: (board, pencils, getNode, fishLinkRegistry) => {
    const orMap = new Map();

    const getCombinations = techniques.combinations;

    const hasNandCandidates = (node) =>
      techniques._hasNandCandidates(node, pencils);

    const addLink = (nodeA, nodeB, fish) => {
      if (nodeA === nodeB) return;
      if (!orMap.has(nodeA)) orMap.set(nodeA, new Set());
      if (!orMap.has(nodeB)) orMap.set(nodeB, new Set());
      orMap.get(nodeA).add(nodeB);
      orMap.get(nodeB).add(nodeA);

      if (fishLinkRegistry) {
        if (!fishLinkRegistry.has(nodeA))
          fishLinkRegistry.set(nodeA, new Map());
        if (!fishLinkRegistry.has(nodeB))
          fishLinkRegistry.set(nodeB, new Map());
        fishLinkRegistry.get(nodeA).set(nodeB, fish);
        fishLinkRegistry.get(nodeB).set(nodeA, fish);
      }
    };

    const getUnitName = (isRow, indices) => {
      const label = isRow ? "r" : "c";
      return (
        label +
        indices
          .map((i) => i + 1)
          .sort((a, b) => a - b)
          .join("")
      );
    };

    const placedCounts = Array(10).fill(0);
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] !== 0) placedCounts[board[r][c]]++;
      }
    }

    for (let d = 1; d <= 9; d++) {
      if (9 - placedCounts[d] < 4) continue; // Early prune: Min fish size 2 needs 4 open slots

      const rowCells = Array.from({ length: 9 }, () => []);
      const colCells = Array.from({ length: 9 }, () => []);

      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (pencils[r][c] && pencils[r][c].has(d)) {
            const id = r * 9 + c;
            rowCells[r].push(id);
            colCells[c].push(id);
          }
        }
      }

      for (let n = 2; n <= 4; n++) {
        if (9 - placedCounts[d] < 2 * n) continue;

        for (let baseType = 0; baseType <= 1; baseType++) {
          const isBaseRow = baseType === 0;
          const baseHouses = isBaseRow ? rowCells : colCells;

          const validBaseHouses = [];
          for (let i = 0; i < 9; i++) {
            if (baseHouses[i].length > 0) validBaseHouses.push(i);
          }

          if (validBaseHouses.length < n) continue;
          const baseCombos = getCombinations(validBaseHouses, n);

          for (const bases of baseCombos) {
            const firstChute = Math.floor(bases[0] / 3);
            const spansSingleChute = bases.every(
              (b) => Math.floor(b / 3) === firstChute,
            );
            if (spansSingleChute) continue;

            const baseCells = [];
            for (const b of bases) {
              baseCells.push(...baseHouses[b]);
            }

            const occupiedCovers = new Set();
            for (const id of baseCells) {
              const coverIdx = isBaseRow ? id % 9 : Math.floor(id / 9);
              occupiedCovers.add(coverIdx);
            }

            if (occupiedCovers.size < n) continue;

            const coverCombos = getCombinations(Array.from(occupiedCovers), n);

            for (const covers of coverCombos) {
              const coverSet = new Set(covers);
              const fins = [];

              const bodyPartsByCover = new Map();
              for (const cv of covers) {
                bodyPartsByCover.set(cv, []);
              }

              for (const id of baseCells) {
                const coverIdx = isBaseRow ? id % 9 : Math.floor(id / 9);
                if (coverSet.has(coverIdx)) {
                  bodyPartsByCover.get(coverIdx).push(id);
                } else {
                  fins.push(id);
                }
              }

              if (fins.length === 0 || fins.length > 4) continue;

              const fishBody = [];
              for (const part of bodyPartsByCover.values()) {
                fishBody.push(...part);
              }

              const basesStr = getUnitName(isBaseRow, bases);
              const coversStr = getUnitName(!isBaseRow, covers);

              // --- DOF 1 check ---
              let isDof1 = false;
              let finsInOneBox = false;
              if (fins.length > 0) {
                const finRows = new Set(fins.map((id) => Math.floor(id / 9)));
                const finCols = new Set(fins.map((id) => id % 9));
                const finBoxes = new Set(fins.map((id) => HOUSE_OF.box(id)));
                finsInOneBox = finBoxes.size === 1;
                isDof1 =
                  finRows.size === 1 || finCols.size === 1 || finsInOneBox;
              }
              if (!isDof1 && techniques._aicUseDof2Fish !== true) continue;

              const coverBodyNodes = [];
              for (const cv of covers) {
                const bodyPart = bodyPartsByCover.get(cv);
                if (bodyPart.length > 0) {
                  coverBodyNodes.push(getNode(bodyPart, d));
                }
              }

              const finNode = getNode(fins, d);
              const fishObj = {
                d,
                basesStr,
                coversStr,
                isBaseRow,
                bases,
                covers,
                allCells: [...fins, ...fishBody],
                isDof1,
                finNode,
                finsInOneBox,
                coverBodyNodes,
              };

              if (!hasNandCandidates(finNode)) continue;
              for (const bodyNode of coverBodyNodes) {
                if (hasNandCandidates(bodyNode)) {
                  addLink(finNode, bodyNode, fishObj);
                }
              }
            }
          }
        }
      }
    }
    return orMap;
  },

  // A deadly pattern or an oddagon proves one of its guardians true; a
  // guardian set split into two nodes is a strong link between them.
  _aicUseGuardianLinks: true,

  _guardianPatternFromCells: (kind, board, pencils, ids, digits) => {
    const guardians = [];
    const baseCands = [];
    for (const id of ids) {
      const r = Math.floor(id / 9);
      const c = id % 9;
      if (board[r][c] !== 0) continue;
      for (const d of pencils[r][c]) {
        (digits.includes(d) ? baseCands : guardians).push([id, d]);
      }
    }
    return { kind, digits, cells: ids, guardians, baseCands };
  },

  _guardianNodeShape: (cands) => {
    const [id0, d0] = cands[0];
    if (cands.every(([id]) => id === id0)) {
      return {
        cells: [id0],
        digits: [...new Set(cands.map(([, d]) => d))].sort((a, b) => a - b),
      };
    }
    if (!cands.every(([, d]) => d === d0)) return null;
    const r0 = Math.floor(id0 / 9);
    const c0 = id0 % 9;
    const b0 = boxOf(r0, c0);
    const shared = (house) =>
      cands.every(([id]) =>
        house === 0
          ? Math.floor(id / 9) === r0
          : house === 1
            ? id % 9 === c0
            : boxOf(Math.floor(id / 9), id % 9) === b0,
      );
    if (!shared(0) && !shared(1) && !shared(2)) return null;
    return {
      cells: [...new Set(cands.map(([id]) => id))].sort((a, b) => a - b),
      digits: [d0],
    };
  },

  _guardianHouseOf: (id, house) =>
    house === 0
      ? Math.floor(id / 9)
      : house === 1
        ? 9 + (id % 9)
        : 18 + boxOf(Math.floor(id / 9), id % 9),

  _guardianCoverable: (cands) => {
    if (cands.length === 0) return true;
    const [id0, d0] = cands[0];
    const houseOf = techniques._guardianHouseOf;
    for (let pick = -1; pick < 3; pick++) {
      const h = pick < 0 ? -1 : houseOf(id0, pick);
      let first = -1;
      let digit = 0;
      let sameCell = true;
      let sameDigit = true;
      let row = true;
      let col = true;
      let box = true;
      for (let i = 0; i < cands.length; i++) {
        const id = cands[i][0];
        const d = cands[i][1];
        if (pick < 0 ? id === id0 : d === d0 && houseOf(id, pick) === h) continue;
        if (first < 0) {
          first = id;
          digit = d;
          continue;
        }
        if (id !== first) sameCell = false;
        if (d !== digit) sameDigit = false;
        if (!sameCell && !sameDigit) break;
        if (Math.floor(id / 9) !== Math.floor(first / 9)) row = false;
        if (id % 9 !== first % 9) col = false;
        if (houseOf(id, 2) !== houseOf(first, 2)) box = false;
      }
      if (first < 0 || sameCell || (sameDigit && (row || col || box))) {
        return true;
      }
    }
    return false;
  },

  _guardianPartitions: (cands) => {
    const houseOf = techniques._guardianHouseOf;
    const groups = new Map();
    const addGroup = (key, cand) => {
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(cand);
    };
    for (const cand of cands) {
      const [id, d] = cand;
      addGroup(`c${id}`, cand);
      for (let house = 0; house < 3; house++) {
        addGroup(`d${d}h${houseOf(id, house)}`, cand);
      }
    }
    const pairs = [];
    const seen = new Set();
    const shapeKey = (shape) => `${shape.digits.join("")}_${shape.cells.join(",")}`;
    for (const group of groups.values()) {
      if (group.length === cands.length) continue;
      const rest = cands.filter((cand) => !group.includes(cand));
      const a = techniques._guardianNodeShape(group);
      const b = techniques._guardianNodeShape(rest);
      if (!a || !b) continue;
      const keyA = shapeKey(a);
      const keyB = shapeKey(b);
      const key = keyA < keyB ? `${keyA}|${keyB}` : `${keyB}|${keyA}`;
      if (seen.has(key)) continue;
      seen.add(key);
      pairs.push([a, b]);
    }
    return pairs;
  },

  _guardianPatternKey: (link) =>
    `${link.kind}:${link.digits.join("")}:${link.cells.join(",")}:${
      link.family ? link.family.type + link.family.indices.join("") : ""
    }`,

  _formatGuardianLink: (u, v, link) => {
    const node = (n) => {
      const inLine =
        n.cells.every((id) => Math.floor(id / 9) === Math.floor(n.cells[0] / 9)) ||
        n.cells.every((id) => id % 9 === n.cells[0] % 9);
      return `(${n.digits.join("")})${techniques._formatAicLocation(n.cells, !inLine)}`;
    };
    const name = link.kind;
    const tag =
      link.kind === "BUG"
        ? name
        : `${name} ${techniques._formatCellsRC(link.cells)}`;
    return `${node(u)}=${node(v)}{${tag}}`;
  },

  // The sets the patterns rest on, each pattern drawn once and each deadly
  // pattern marked as its own group.
  _tlgGuardianLinks: (logic, links, pencils, board) => {
    const patterns = new Map();
    for (const link of links) {
      const key = techniques._guardianPatternKey(link);
      if (!patterns.has(key)) patterns.set(key, link);
    }
    const houseKinds = ["row", "col", "box"];
    for (const link of patterns.values()) {
      logic.pattern();
      if (link.kind === "BW") {
        for (const house of link.houses) {
          logic.truth({
            kind: houseKinds[Math.floor(house / 9)],
            index: house % 9,
            digit: link.digits[0],
          });
        }
      } else if (link.kind === "BVO") {
        const [d1, d2] = link.digits;
        link.cells.forEach((id, i) => {
          const next = link.cells[(i + 1) % link.cells.length];
          logic.truth({ kind: "cell", cell: id });
          logic.link([[id, d1], [next, d1]]);
          logic.link([[id, d2], [next, d2]]);
        });
      } else if (link.kind === "BUG") {
        const guarded = new Set(link.guardians.map(([id, d]) => id * 9 + d));
        for (const id of link.cells) {
          logic.deadly(
            [id],
            [...pencils[Math.floor(id / 9)][id % 9]].filter(
              (d) => !guarded.has(id * 9 + d),
            ),
            pencils,
          );
          logic.truth({ kind: "cell", cell: id });
        }
      } else if (link.family) {
        logic.deadly(link.cells, link.digits, pencils, undefined, board);
        for (const index of link.family.indices) {
          for (const digit of link.digits) {
            logic.truth({ kind: link.family.type, index, digit });
          }
        }
      } else {
        logic.deadly(link.cells, link.digits, pencils, undefined, board);
        for (const id of link.cells) logic.truth({ kind: "cell", cell: id });
      }
    }
  },

  // Deadly pattern families left out because their technique is not in use.
  _aicOffGuardianFamilies: [],

  _collectGuardianPatterns: (board, pencils) => [
    ...[
      ["UR", "_uniquenessRectangleGuardianPatterns"],
      ["UL", "_uniqueLoopGuardianPatterns"],
      ["EUR", "_extendedRectangleGuardianPatterns"],
      ["UET", "_externalGuardianPatterns"],
      ["BUG", "_bugGuardianPatterns"],
    ].flatMap(([family, collect]) =>
      techniques._aicOffGuardianFamilies.includes(family)
        ? []
        : techniques[collect](board, pencils),
    ),
    ...techniques._brokenWingGuardianPatterns(board, pencils),
    ...techniques._bivalueOddagonGuardianPatterns(board, pencils),
  ],

  buildGuardianOrMap: (board, pencils, getNode, guardianLinkRegistry, strongMaps) => {
    const orMap = new Map();
    // A guardian set holding every candidate of a cell, or every candidate
    // of a digit in a house, is true without the pattern.
    const trivial = (cands) => {
      const held = new Set(cands.map(([id, d]) => id * 9 + d));
      const cellCounts = new Map();
      for (const [id] of cands) cellCounts.set(id, (cellCounts.get(id) || 0) + 1);
      for (const [id, n] of cellCounts) {
        if (pencils[Math.floor(id / 9)][id % 9].size === n) return true;
      }
      for (const d of new Set(cands.map(([, digit]) => digit))) {
        for (let h = 0; h < 27; h++) {
          let any = false;
          let all = true;
          for (const id of UNIT_IDS[h]) {
            const r = Math.floor(id / 9);
            const c = id % 9;
            if (board[r][c] !== 0 || !pencils[r][c].has(d)) continue;
            any = true;
            if (!held.has(id * 9 + d)) {
              all = false;
              break;
            }
          }
          if (any && all) return true;
        }
      }
      return false;
    };
    const register = (a, b, link) => {
      if (!guardianLinkRegistry.has(a)) guardianLinkRegistry.set(a, new Map());
      guardianLinkRegistry.get(a).set(b, link);
    };

    for (const pattern of techniques._collectGuardianPatterns(board, pencils)) {
      const seen = new Set();
      const cands = [];
      for (const [id, d] of pattern.guardians) {
        const r = Math.floor(id / 9);
        const c = id % 9;
        if (board[r][c] !== 0 || !pencils[r][c].has(d)) continue;
        if (seen.has(id * 9 + d)) continue;
        seen.add(id * 9 + d);
        cands.push([id, d]);
      }
      if (
        cands.length === 0 ||
        techniques._guardianNodeShape(cands) ||
        trivial(cands)
      ) {
        continue;
      }

      for (const [a, b] of techniques._guardianPartitions(cands)) {
        const nodeA = getNode(a.cells, a.digits);
        const nodeB = getNode(b.cells, b.digits);
        if (nodeA === nodeB) continue;
        if (strongMaps.some((map) => map.get(nodeA)?.has(nodeB))) continue;
        if (guardianLinkRegistry.get(nodeA)?.has(nodeB)) continue;
        if (!orMap.has(nodeA)) orMap.set(nodeA, new Set());
        if (!orMap.has(nodeB)) orMap.set(nodeB, new Set());
        orMap.get(nodeA).add(nodeB);
        orMap.get(nodeB).add(nodeA);
        const link = { ...pattern, guardians: cands };
        register(nodeA, nodeB, link);
        register(nodeB, nodeA, link);
      }
    }
    return orMap;
  },

  mergeOrMaps: (map1, map2) => {
    const merged = new Map();

    if (map1) {
      for (const [node, set1] of map1.entries()) {
        merged.set(node, new Set(set1));
      }
    }

    if (map2) {
      for (const [node, set2] of map2.entries()) {
        if (!merged.has(node)) {
          merged.set(node, new Set(set2));
        } else {
          const existingSet = merged.get(node);
          for (const val of set2) {
            existingSet.add(val);
          }
        }
      }
    }

    return merged;
  },

  _getTemplating: (board, pencils, num) => {
    if (!techniques._templatingCache) techniques._templatingCache = {};

    const cb = [0, 0, 0];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] === 0 && pencils[r][c].has(num)) {
          techniques._setCellBit(cb, r * 9 + c);
        }
      }
    }

    const cached = techniques._templatingCache[num];
    if (
      cached &&
      cached.cb[0] === cb[0] &&
      cached.cb[1] === cb[1] &&
      cached.cb[2] === cb[2]
    )
      return cached;

    const cellsWithNum = techniques._getCellBits(cb);
    let allNumMask = 0n;
    for (const id of cellsWithNum) allNumMask |= CELL_MASK[id];

    const units = Array.from({ length: 27 }, () => []);

    for (let i = 0; i < 27; i++) {
      const inter = techniques._cellBitsetAnd(cb, UNIT_BITSETS[i]);
      units[i] = techniques._getCellBits(inter);
    }

    techniques._templatingCache[num] = {
      cb,
      cellsWithNum,
      allNumMask,
      units,
    };

    return techniques._templatingCache[num];
  },

  _getTemplatePatterns: (board, pencils, num) => {
    const entry = techniques._getTemplating(board, pencils, num);
    if (entry.patterns) return entry.patterns;

    const { units, cellsWithNum } = entry;

    const rowToInds = Array.from({ length: 9 }, () => []);
    const rowsWith = [];

    for (let r = 0; r < 9; r++) {
      const present = units[r]; // Row is 0-8 in units
      if (present.length > 0) {
        rowToInds[r] = present;
        rowsWith.push(r);
      }
    }

    const orderRows = (firstRow) => {
      return rowsWith
        .filter((r) => r !== firstRow)
        .sort((a, b) => rowToInds[a].length - rowToInds[b].length);
    };

    // DFS to find valid patterns
    const findPatternIncluding = (i0) => {
      const r0 = Math.floor(i0 / 9);
      if (!rowToInds[r0].includes(i0)) return [];

      const rowsSeq = [r0, ...orderRows(r0)];
      const out = [i0];

      const dfs = (pos, usedCols, usedBoxes) => {
        if (pos === rowsSeq.length) return true;
        const r = rowsSeq[pos];
        for (const idx of rowToInds[r]) {
          const c = idx % 9;
          const b = boxOf(r, c);
          if ((usedCols >> c) & 1 || (usedBoxes >> b) & 1) continue;

          out.push(idx);
          if (dfs(pos + 1, usedCols | (1 << c), usedBoxes | (1 << b)))
            return true;
          out.pop();
        }
        return false;
      };

      const initCol = i0 % 9;
      const initBox = boxOf((i0 / 9) | 0, i0 % 9);
      if (!dfs(1, 1 << initCol, 1 << initBox)) return [];
      return out;
    };

    const possible = [0, 0, 0];
    const impossible = [0, 0, 0];
    let impossibleMask = 0n;

    for (const idx of cellsWithNum) {
      if (possible[CELL_PART[idx]] & CELL_BIT[idx]) continue;
      const sel = findPatternIncluding(idx);
      if (sel.length === 0) {
        techniques._setCellBit(impossible, idx);
        impossibleMask |= CELL_MASK[idx];
      } else {
        for (const j of sel) techniques._setCellBit(possible, j);
      }
    }

    entry.patterns = { possible, impossible, impossibleMask };
    return entry.patterns;
  },

  _sharedAICCache: { signature: null, cache: null },

  _positionSignature: (board, pencils) => {
    let signature = "";
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] !== 0) {
          signature += board[r][c];
          continue;
        }
        let mask = 0;
        for (const digit of pencils[r][c]) mask |= 1 << digit;
        signature += "." + mask.toString(36);
      }
    }
    return signature;
  },

  _useSharedAICCache: (board, pencils) => {
    const signature = techniques._positionSignature(board, pencils);
    const shared = techniques._sharedAICCache;
    if (shared.signature === signature && shared.cache) {
      techniques._aicCache = shared.cache;
      return;
    }
    shared.signature = signature;
    shared.cache = techniques._aicCache;
  },

  _resetAICCache: () => {
    techniques._templatingCache = null;
    techniques._aicCache = {
      signature: null,

      AllNodes: [],
      NodeCache: new Map(),
      BivalueOrMap: new Map(),
      BilocationOrMap: new Map(),
      GroupedOrMap: new Map(),
      AlsMap: new Map(),
      AlsPolicyCache: new Map(),
      FishMap: new Map(),
      AhsMap: null,
      GroupedLinkRegistry: new Map(),
      AlsLinkRegistry: new Map(),
      FishLinkRegistry: new Map(),
      AhsLinkRegistry: new Map(),
      GuardianMap: null,
      GuardianLinkRegistry: new Map(),
      BlossomSearchCache: null,
      BlossomGuardianSearchCache: null,
      AlmostAicGraph: null,
    };
  },

  _releaseAICCache: () => {
    techniques._sharedAICCache.signature = null;
    techniques._sharedAICCache.cache = null;
    techniques._resetAICCache();
  },
});

techniques._resetAICCache();
