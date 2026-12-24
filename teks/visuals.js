Object.assign(techniques, {
  _applyVisualPlan: (plan) => {
    if (!plan) return false;

    if (plan.highlight) {
      highlightedDigit = plan.highlight.digit;
      highlightState = plan.highlight.state;
    }

    const addColor = (existing, value) => {
      if (!existing) return [value]; // Starts as array to support splitting
      if (Array.isArray(existing)) {
        if (!existing.includes(value)) existing.push(value);
        return existing;
      }
      return existing === value ? existing : [existing, value];
    };

    for (const { r, c, color, mode } of plan.cellColors || []) {
      const cell = boardState[r][c];
      const value = cellColorPalette[color];
      cell.cellColor = mode === "add" ? addColor(cell.cellColor, value) : value;
    }

    for (const { r, c, num, color, mode } of plan.candidateColors || []) {
      const colors = boardState[r][c].pencilColors;
      const value = candidateColorPalette[color];
      colors.set(
        num,
        mode === "add" ? addColor(colors.get(num), value) : value,
      );
    }

    for (const { r, c, num, marker, color } of plan.candidateMarks || []) {
      const target =
        marker === "circle"
          ? boardState[r][c].candCircles
          : boardState[r][c].candSlashes;
      const value = markColorPalette[color];
      const existing = target.get(num);
      target.set(num, existing ? addColor(existing, value) : value);
    }

    for (const link of plan.links || []) {
      drawnLines.push({
        ...link,
        color: lineColorPalette[link.color],
      });
    }

    return true;
  },

  _applyResultVisuals: (result) =>
    techniques._applyVisualPlan(result?.visualPlan),

  _slashMarks: (removals) =>
    removals.map(({ r, c, num }) => ({ r, c, num, marker: "slash", color: 0 })),

  _circleMarks: (cands, color) =>
    cands.map(([id, num]) => ({
      r: Math.floor(id / 9),
      c: id % 9,
      num,
      marker: "circle",
      color,
    })),

  _fishCircleMarks: (fish, color, pencils) =>
    techniques._circleMarks(
      fish.allCells
        .filter((id) => pencils[Math.floor(id / 9)][id % 9].has(fish.d))
        .map((id) => [id, fish.d]),
      color,
    ),

  _closestCells: (cellsA, cellsB) => {
    let pair = [cellsA[0], cellsB[0]];
    let minimum = Infinity;
    for (const a of cellsA) {
      for (const b of cellsB) {
        const distance =
          Math.abs(Math.floor(a / 9) - Math.floor(b / 9)) +
          Math.abs((a % 9) - (b % 9));
        if (distance < minimum) {
          minimum = distance;
          pair = [a, b];
        }
      }
    }
    return pair;
  },

  // Nearest cells first, then the same digit.
  _pickLinkEnds: (nodeA, nodeB, hasCandidate) => {
    let best = null;
    for (const a of nodeA.cells) {
      const ar = Math.floor(a / 9);
      const ac = a % 9;
      for (const da of nodeA.digits) {
        if (!hasCandidate(a, da)) continue;
        for (const b of nodeB.cells) {
          const br = Math.floor(b / 9);
          const bc = b % 9;
          for (const db of nodeB.digits) {
            if (!hasCandidate(b, db)) continue;
            const score =
              (Math.abs(ar - br) + Math.abs(ac - bc)) * 2 + (da === db ? 0 : 1);
            if (!best || score < best.score) {
              best = {
                score,
                r1: ar,
                c1: ac,
                n1: da,
                r2: br,
                c2: bc,
                n2: db,
              };
            }
          }
        }
      }
    }
    return best;
  },

  // The colours and lines of a chain whose nodes { cells, digits } alternate
  // strong and weak links. A hidden node or strong link is drawn by its caller.
  _chainVisuals: (
    nodes,
    {
      isRing = false,
      hasCandidate = () => true,
      hideNode = () => false,
      hideStrong = () => false,
    } = {},
  ) => {
    const candidateColors = [];
    const links = [];
    const addLink = (r1, c1, n1, r2, c2, n2, color, style) =>
      links.push({ r1, c1, n1, r2, c2, n2, color, style });

    nodes.forEach((node, idx) => {
      if (hideNode(node)) return;
      const color = idx % 2 === 0 ? 5 : 4;
      for (const id of node.cells) {
        const [r, c] = techniques._idToCell(id);
        for (const num of node.digits) {
          if (hasCandidate(id, num)) candidateColors.push({ r, c, num, color });
        }
      }
    });

    const drawGroup = (node, idx) => {
      if (hideNode(node)) return;
      const color = idx % 2 === 0 ? 5 : 4;
      const digit = node.digits[0];
      for (let i = 0; i < node.cells.length - 1; i++) {
        const [r1, c1] = techniques._idToCell(node.cells[i]);
        const [r2, c2] = techniques._idToCell(node.cells[i + 1]);
        addLink(r1, c1, digit, r2, c2, digit, color, "solid");
      }
    };

    const chain = isRing ? [...nodes, nodes[0]] : nodes;
    for (let i = 0; i < chain.length - 1; i++) {
      const u = chain[i];
      const v = chain[i + 1];
      if (i === 0) drawGroup(u, 0);
      drawGroup(v, (i + 1) % nodes.length);
      if (i % 2 === 0 && hideStrong(u, v)) continue;
      const style = i % 2 === 0 ? "solid" : "dash";
      if (u.digits.length > 1 || v.digits.length > 1) {
        const ends = techniques._pickLinkEnds(u, v, hasCandidate);
        addLink(ends.r1, ends.c1, ends.n1, ends.r2, ends.c2, ends.n2, 0, style);
      } else {
        const [[r1, c1], [r2, c2]] = techniques
          ._closestCells(u.cells, v.cells)
          .map(techniques._idToCell);
        addLink(r1, c1, u.digits[0], r2, c2, v.digits[0], 0, style);
      }
    }
    return { candidateColors, links };
  },

  // Rewrites a result as the chain its Eureka text spells out.
  _applyEureka: (
    result,
    eureka,
    nodes,
    { state = 0, cellColors = [], marks = [] } = {},
  ) => {
    result.hint.mainInfo = t("teks_start_with", eureka.split("-")[0]);
    result.hint.detail = eureka;
    result.visualPlan = {
      highlight: { digit: null, state },
      cellColors,
      ...techniques._chainVisuals(nodes),
      candidateMarks: [...techniques._slashMarks(result.cells), ...marks],
    };
  },

  // A deadly pattern whose guardians, one digit each, meet the two wings.
  _applyGuardianWingEureka: (
    result,
    pencils,
    { kind, body, digits, wings, wingDigits, z, guardians },
  ) => {
    const toId = ([r, c]) => r * 9 + c;
    const [a, b] = wings.map(toId);
    const [da, db] = wingDigits;
    const [ga, gb] = guardians.map((cells) => cells.map(toId));
    const link = techniques._formatGuardianLink(
      { cells: ga, digits: [da] },
      { cells: gb, digits: [db] },
      { kind, cells: body.map(toId) },
    );
    const loc = techniques._formatAicLocation;
    techniques._applyEureka(
      result,
      `(${z}=${da})${loc([a])}-${link}-(${db}=${z})${loc([b])}`,
      [
        { cells: [a], digits: [z] },
        { cells: [a], digits: [da] },
        { cells: ga, digits: [da] },
        { cells: gb, digits: [db] },
        { cells: [b], digits: [db] },
        { cells: [b], digits: [z] },
      ],
      {
        marks: techniques._circleMarks(
          body.flatMap(([r, c]) =>
            digits
              .filter((d) => pencils[r][c].has(d))
              .map((d) => [r * 9 + c, d]),
          ),
          6,
        ),
      },
    );
  },

  _buildSingleDigitChainVisualPlan: (
    digit,
    nodes,
    removals,
    grouped = false,
  ) => {
    const links = [];
    const drawGroup = (node, index) => {
      if (!grouped || node.cells.length <= 1) return;
      const colorIndex = index % 2 === 0 ? 5 : 4;
      for (let i = 0; i < node.cells.length - 1; i++) {
        links.push({
          r1: node.cells[i][0],
          c1: node.cells[i][1],
          n1: digit,
          r2: node.cells[i + 1][0],
          c2: node.cells[i + 1][1],
          n2: digit,
          color: colorIndex,
          style: "solid",
        });
      }
    };

    const toId = ([r, c]) => r * 9 + c;

    for (let i = 0; i < nodes.length - 1; i++) {
      const left = nodes[i];
      const right = nodes[i + 1];
      if (i === 0) drawGroup(left, 0);
      drawGroup(right, i + 1);
      const [from, to] = grouped
        ? techniques
            ._closestCells(left.cells.map(toId), right.cells.map(toId))
            .map(techniques._idToCell)
        : [left.cells[0], right.cells[0]];
      links.push({
        r1: from[0],
        c1: from[1],
        n1: digit,
        r2: to[0],
        c2: to[1],
        n2: digit,
        color: 0,
        style: i % 2 === 0 ? "solid" : "dash",
      });
    }

    return {
      highlight: { digit, state: 1 },
      candidateColors: nodes.flatMap((node, index) =>
        node.cells.map(([r, c]) => ({
          r,
          c,
          num: digit,
          color: index % 2 === 0 ? 5 : 4,
        })),
      ),
      candidateMarks: techniques._slashMarks(removals),
      links,
    };
  },

  _buildDeadlyPatternBaseVisualPlan: (
    type,
    cells,
    digits,
    extraData,
    sourcePencils,
    removals,
  ) => {
    const coreDigits = new Set(digits);
    const cellColors = cells.map(([r, c]) => ({ r, c, color: 7 }));
    const candidateColors = cells.flatMap(([r, c]) =>
      Array.from(sourcePencils[r][c], (num) => ({
        r,
        c,
        num,
        color: coreDigits.has(num) ? 7 : 3,
      })),
    );
    const links = [];

    if (type === 3) {
      for (const [r, c] of extraData.subsetCells) {
        cellColors.push({ r, c, color: 6 });
        for (const num of sourcePencils[r][c]) {
          if (extraData.subsetCands.has(num)) {
            candidateColors.push({ r, c, num, color: 4 });
          }
        }
      }
    }

    if (type === 4) {
      links.push({
        r1: extraData.e1[0],
        c1: extraData.e1[1],
        n1: extraData.restrictedDigit,
        r2: extraData.e2[0],
        c2: extraData.e2[1],
        n2: extraData.restrictedDigit,
        color: 0,
        style: "solid",
      });
    }

    return {
      highlight: {
        digit: type === 4 || type === 6 ? extraData.restrictedDigit : null,
        state: type === 4 || type === 6 ? 1 : 0,
      },
      cellColors,
      candidateColors,
      candidateMarks: techniques._slashMarks(removals),
      links,
    };
  },
});
