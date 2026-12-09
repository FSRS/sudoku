Object.assign(techniques, {
  _buildOddagonVisualPlan: (
    loop,
    guardianIds,
    baseDigits,
    removals,
    pencils,
    subsetCells = [],
    subsetShowsBase = true,
  ) => ({
    highlight: { digit: null, state: 0 },
    cellColors: [
      ...loop.map((id) => ({
        r: Math.floor(id / 9),
        c: id % 9,
        color: 7,
        mode: "add",
      })),
      ...subsetCells.map((id) => ({
        r: Math.floor(id / 9),
        c: id % 9,
        color: 6,
        mode: "add",
      })),
    ],
    candidateColors: [
      ...loop.flatMap((id) => {
        const r = Math.floor(id / 9);
        const c = id % 9;
        return baseDigits
          .filter((num) => pencils[r][c].has(num))
          .map((num) => ({ r, c, num, color: 7 }));
      }),
      ...guardianIds.flatMap((id) => {
        const r = Math.floor(id / 9);
        const c = id % 9;
        return [...pencils[r][c]]
          .filter((num) => !baseDigits.includes(num))
          .map((num) => ({ r, c, num, color: 3 }));
      }),
      ...subsetCells.flatMap((id) => {
        const r = Math.floor(id / 9);
        const c = id % 9;
        return [...pencils[r][c]]
          .filter((num) => subsetShowsBase || !baseDigits.includes(num))
          .map((num) => ({ r, c, num, color: 4 }));
      }),
    ],
    candidateMarks: techniques._slashMarks(removals),
  }),

  bivalueOddagon: (board, pencils, findAll = false) =>
    techniques._bivalueOddagonSearch(board, pencils, findAll, null),

  _bivalueOddagonGuardianPatterns: (board, pencils) =>
    techniques._bivalueOddagonSearch(
      board,
      pencils,
      true,
      techniques._guardianCoverable,
    ),

  _bivalueOddagonSearch: (board, pencils, findAll, coverable) => {
    const results = [];
    const getHouse = techniques._guardianHouseOf;
    const getHouses = techniques._housesOf;
    const getSharedHouses = techniques._sharedHouses;
    const getPeerIntersection = techniques._commonPeerIds;
    const maskFromSet = techniques._bits.maskFromSet;

    const isPow2 = (n) => (n & (n - 1)) === 0 && n !== 0;

    const getGuardiansStr = (extraCells, d1, d2) => {
      const guardiansByDigit = new Map();

      for (const cell of extraCells) {
        const r = Math.floor(cell / 9);
        const c = cell % 9;
        for (const digit of pencils[r][c]) {
          if (digit === d1 || digit === d2) continue;
          if (!guardiansByDigit.has(digit)) guardiansByDigit.set(digit, []);
          guardiansByDigit.get(digit).push({ r, c });
        }
      }

      const formatCells = techniques._formatCellsRC;

      return Array.from(guardiansByDigit.entries())
        .sort(([a], [b]) => a - b)
        .map(([digit, cells]) => `(${digit})${formatCells(cells)}`)
        .join(",");
    };

    const loopTlg = (loop, d1, d2, removals) => {
      const tlg = techniques._tlgBuilder(removals);
      for (const id of loop) tlg.truth({ kind: "cell", cell: id });
      loop.forEach((id, i) => {
        const next = loop[(i + 1) % loop.length];
        tlg.link([
          [id, d1],
          [next, d1],
        ]);
        tlg.link([
          [id, d2],
          [next, d2],
        ]);
      });
      return tlg;
    };

    for (let d1 = 1; d1 <= 8; d1++) {
      for (let d2 = d1 + 1; d2 <= 9; d2++) {
        const cellsContainingBothTwoDigits = [];

        // Used by the existing Oddagon loop search.
        // Only cells containing both d1 and d2 are populated.
        const cellMasks = new Array(81).fill(0);

        // Full candidate mask for every unsolved cell.
        // Type 3 needs this when examining ALS cells outside the Oddagon loop.
        const allCellMasks = new Array(81).fill(0);

        for (let r = 0; r < 9; r++) {
          for (let c = 0; c < 9; c++) {
            if (board[r][c] !== 0) continue;

            const id = r * 9 + c;

            const mask = maskFromSet(pencils[r][c]);

            // Store candidates for EVERY unsolved cell.
            allCellMasks[id] = mask;

            // Existing Oddagon-loop candidate selection.
            if (pencils[r][c].has(d1) && pencils[r][c].has(d2)) {
              cellsContainingBothTwoDigits.push(id);
              cellMasks[id] = mask;
            }
          }
        }

        if (cellsContainingBothTwoDigits.length < 4) continue;

        const comparer = (1 << (d1 - 1)) | (1 << (d2 - 1));
        const resultLoops = [];
        const seenLoopKeys = new Set();

        const dfs = (
          startCell,
          previousCell,
          previousHouse,
          loopSet,
          loopArr,
          extraCells,
          extraDigitsMask,
        ) => {
          for (let houseType = 0; houseType < 3; houseType++) {
            const nextHouse = getHouse(previousCell, houseType);
            if (nextHouse === previousHouse) continue;

            const houseCells = UNIT_IDS[nextHouse];
            let loopCellsInThisHouse = 0;
            let hasStartCell = false;
            for (const cell of houseCells) {
              if (loopSet.has(cell)) {
                loopCellsInThisHouse++;
                if (cell === startCell) hasStartCell = true;
              }
            }

            if (loopCellsInThisHouse >= 2 && !hasStartCell) continue;

            const otherCellsCanBeIterated = [];
            for (const cell of houseCells) {
              if (
                (cellsContainingBothTwoDigits.includes(cell) &&
                  !loopSet.has(cell)) ||
                cell === startCell
              ) {
                otherCellsCanBeIterated.push(cell);
              }
            }
            if (otherCellsCanBeIterated.length === 0) continue;

            for (const cell of otherCellsCanBeIterated) {
              const h = getHouses(cell);
              let countH0 = 0,
                countH1 = 0,
                countH2 = 0;
              for (const lc of loopArr) {
                const lh = getHouses(lc);
                if (lh[0] === h[0]) countH0++;
                if (lh[1] === h[1]) countH1++;
                if (lh[2] === h[2]) countH2++;
              }
              if (
                (countH0 >= 2 || countH1 >= 2 || countH2 >= 2) &&
                startCell !== cell
              ) {
                continue;
              }

              if (startCell === cell) {
                if (loopArr.length % 2 !== 0 && loopArr.length > 4) {
                  const sortedLoop = [...loopArr]
                    .sort((a, b) => a - b)
                    .join(",");
                  if (!seenLoopKeys.has(sortedLoop)) {
                    seenLoopKeys.add(sortedLoop);
                    resultLoops.push({
                      loop: [...loopArr],
                      extraCells: [...extraCells],
                      comparer,
                    });
                  }
                  return;
                }
              } else {
                const cMask = cellMasks[cell];
                const newExtraDigitsMask =
                  extraDigitsMask | (cMask & ~comparer);
                const isExtra = pop(cMask) > 2;
                const newExtraCells = isExtra
                  ? [...extraCells, cell]
                  : [...extraCells];

                let shouldProceed = false;
                const sharesHouse =
                  !coverable && getSharedHouses(newExtraCells).length > 0;
                if (coverable) {
                  shouldProceed =
                    !isExtra ||
                    coverable(
                      newExtraCells.flatMap((id) =>
                        techniques._bits
                          .maskToDigits(cellMasks[id] & ~comparer)
                          .map((digit) => [id, digit]),
                      ),
                    );
                } else if (sharesHouse) shouldProceed = true;
                else if (newExtraCells.length < 3) shouldProceed = true;
                else {
                  if (isPow2(newExtraDigitsMask)) {
                    const extraDigit = lowest(newExtraDigitsMask) + 1;
                    const peers = getPeerIntersection(newExtraCells);
                    let hasDigitInPeers = false;
                    for (const p of peers) {
                      if (
                        board[Math.floor(p / 9)][p % 9] === 0 &&
                        pencils[Math.floor(p / 9)][p % 9].has(extraDigit)
                      ) {
                        hasDigitInPeers = true;
                        break;
                      }
                    }
                    if (hasDigitInPeers) shouldProceed = true;
                  }
                }

                if (shouldProceed) {
                  loopSet.add(cell);
                  loopArr.push(cell);
                  dfs(
                    startCell,
                    cell,
                    nextHouse,
                    loopSet,
                    loopArr,
                    newExtraCells,
                    newExtraDigitsMask,
                  );
                  loopArr.pop();
                  loopSet.delete(cell);
                }
              }
            }
          }
        };

        for (const cell of cellsContainingBothTwoDigits) {
          const isExtra = pop(cellMasks[cell]) > 2;
          const extra = isExtra ? [cell] : [];
          dfs(cell, cell, -1, new Set([cell]), [cell], extra, 0);
        }

        if (coverable) {
          for (const { loop } of resultLoops) {
            results.push(
              techniques._guardianPatternFromCells("BVO", board, pencils, loop, [
                d1,
                d2,
              ]),
            );
          }
          continue;
        }

        for (const oddagon of resultLoops) {
          const { loop, extraCells } = oddagon;
          const pathStr =
            loop
              .map((id) => `r${Math.floor(id / 9) + 1}c${(id % 9) + 1}`)
              .join("-") + "-";

          if (extraCells.length === 0) continue;

          const checkType2 = () => {
            let mask = 0;
            for (const cell of extraCells) mask |= cellMasks[cell];
            mask &= ~comparer;

            if (!isPow2(mask)) return null;

            const extraDigit = lowest(mask) + 1;
            const peers = getPeerIntersection(extraCells);
            const elimMap = [];
            for (const p of peers) {
              if (
                board[Math.floor(p / 9)][p % 9] === 0 &&
                pencils[Math.floor(p / 9)][p % 9].has(extraDigit)
              ) {
                elimMap.push({
                  r: Math.floor(p / 9),
                  c: p % 9,
                  num: extraDigit,
                });
              }
            }

            if (elimMap.length > 0) {
              const tlg = loopTlg(loop, d1, d2, elimMap);
              const guardians = extraCells.map((id) => [id, extraDigit]);
              for (const { r, c } of elimMap) {
                tlg.connect([[r * 9 + c, extraDigit]], guardians);
              }
              return {
                change: true,
                type: "remove",
                cells: elimMap,
                hint: {
                  name: t("teks_BVO_type_2"),
                  mainInfo: t("teks_BVO_digits", d1, d2),
                  detail: t(
                    "teks_BVO_guardians",
                    d1,
                    d2,
                    getGuardiansStr(extraCells, d1, d2),
                    pathStr,
                  ),
                },
                visualPlan: techniques._buildOddagonVisualPlan(
                  loop,
                  extraCells,
                  [d1, d2],
                  elimMap,
                  pencils,
                ),
                tlg: tlg.logic(),
              };
            }
            return null;
          };

          const checkType3 = () => {
            const type3Results = [];
            for (const cell of extraCells) {
              const mask = allCellMasks[cell];

              // Every extra cell must contain both Oddagon base digits.
              if ((mask & comparer) !== comparer) {
                return null;
              }
            }

            // Type 3 requires all extra cells to share at least one house.
            const sharedHouses = getSharedHouses(extraCells);

            if (sharedHouses.length === 0) {
              return null;
            }
            let extraCellsUnionMask = 0;
            for (const cell of extraCells) {
              extraCellsUnionMask |= allCellMasks[cell];
            }
            if ((extraCellsUnionMask & comparer) !== comparer) {
              return null;
            }
            const otherDigitsMask = extraCellsUnionMask & ~comparer;
            const otherDigitsCount = pop(otherDigitsMask);
            for (const house of sharedHouses) {
              let hasPairValue = false;
              for (const cell of UNIT_IDS[house]) {
                const r = Math.floor(cell / 9);
                const c = cell % 9;
                const value = board[r][c];

                if (value === d1 || value === d2) {
                  hasPairValue = true;
                  break;
                }
              }
              if (hasPairValue) {
                continue;
              }
              const otherCellsInHouse = [];
              for (const cell of UNIT_IDS[house]) {
                const r = Math.floor(cell / 9);
                const c = cell % 9;
                if (board[r][c] === 0 && !loop.includes(cell)) {
                  otherCellsInHouse.push(cell);
                }
              }
              const minimumSize = otherDigitsCount - 1;
              for (
                let size = minimumSize;
                size <= otherCellsInHouse.length;
                size++
              ) {
                if (size <= 0) continue;

                for (const combo of techniques.combinations(
                  otherCellsInHouse,
                  size,
                )) {
                  let comboMask = 0;
                  for (const cell of combo) {
                    comboMask |= allCellMasks[cell];
                  }

                  // N cells / N+1 candidates = ALS.
                  if (pop(comboMask) !== size + 1) {
                    continue;
                  }

                  // The ALS must contain every extra digit produced
                  // by the Oddagon extra cells.
                  if ((comboMask & otherDigitsMask) !== otherDigitsMask) {
                    continue;
                  }
                  const elimMap = [];
                  for (const cell of UNIT_IDS[house]) {
                    const r = Math.floor(cell / 9);
                    const c = cell % 9;

                    if (
                      board[r][c] !== 0 ||
                      loop.includes(cell) ||
                      combo.includes(cell)
                    ) {
                      continue;
                    }
                    const removableMask = allCellMasks[cell] & comboMask;
                    for (let digit = 1; digit <= 9; digit++) {
                      const bit = 1 << (digit - 1);

                      if ((removableMask & bit) !== 0) {
                        elimMap.push({
                          r,
                          c,
                          num: digit,
                        });
                      }
                    }
                  }
                  if (elimMap.length > 0) {
                    const subsetStr = combo
                      .map((id) => `r${Math.floor(id / 9) + 1}c${(id % 9) + 1}`)
                      .join("-");
                    const tlg = loopTlg(loop, d1, d2, elimMap);
                    for (const id of combo) {
                      tlg.truth({ kind: "cell", cell: id });
                    }
                    const kind = ["row", "col", "box"][(house / 9) | 0];
                    for (let digit = 1; digit <= 9; digit++) {
                      if ((comboMask & (1 << (digit - 1))) === 0) continue;
                      tlg.linkSet({ kind, index: house % 9, digit });
                    }
                    const result = {
                      change: true,
                      type: "remove",
                      cells: elimMap,

                      hint: {
                        name: t("teks_BVO_type_3"),
                        mainInfo: t("teks_BVO_digits", d1, d2),
                        detail: t(
                          "teks_BVO_type_3_VNS_detail",
                          d1,
                          d2,
                          getGuardiansStr(extraCells, d1, d2),
                          pathStr,
                          subsetStr,
                        ),
                      },
                      visualPlan: techniques._buildOddagonVisualPlan(
                        loop,
                        extraCells,
                        [d1, d2],
                        elimMap,
                        pencils,
                        combo,
                        false,
                      ),
                      tlg: tlg.logic(),
                    };
                    if (!findAll) return result;
                    type3Results.push(result);
                  }
                }
              }
            }

            return findAll ? type3Results : null;
          };

          const checkType4 = () => {
            let mask = 0;
            for (const cell of extraCells) mask |= cellMasks[cell];
            mask &= ~comparer;
            if (!isPow2(mask) || extraCells.length !== 2) return null;

            const [c1, c2] = extraCells;

            let adjacent = false;
            for (let i = 0; i < loop.length; i++) {
              const next = (i + 1) % loop.length;
              if (
                (loop[i] === c1 && loop[next] === c2) ||
                (loop[i] === c2 && loop[next] === c1)
              ) {
                adjacent = true;
                break;
              }
            }
            if (!adjacent) return null;

            const loopCellsCanSee = new Set();
            for (const lc of loop) {
              if (
                lc !== c1 &&
                lc !== c2 &&
                (techniques._sees(
                  techniques._idToCell(lc),
                  techniques._idToCell(c1),
                ) ||
                  techniques._sees(
                    techniques._idToCell(lc),
                    techniques._idToCell(c2),
                  ))
              ) {
                loopCellsCanSee.add(lc);
              }
            }

            let isAnyLoopCellSeeingBothCells = false;
            let elimMapMap = null;

            for (const extraCell of extraCells) {
              const sees = [];
              for (const lc of loopCellsCanSee) {
                if (
                  techniques._sees(
                    techniques._idToCell(lc),
                    techniques._idToCell(extraCell),
                  )
                ) {
                  sees.push(lc);
                }
              }
              if (sees.length !== 1) {
                isAnyLoopCellSeeingBothCells = true;
                break;
              }

              const localElims = [];
              for (const lc of loopCellsCanSee) {
                const intersection = getPeerIntersection([extraCell, lc]);
                for (const cell of intersection) {
                  if (!loop.includes(cell)) {
                    if (board[Math.floor(cell / 9)][cell % 9] === 0) {
                      if (pencils[Math.floor(cell / 9)][cell % 9].has(d1)) {
                        localElims.push(cell * 10 + d1);
                      }
                      if (pencils[Math.floor(cell / 9)][cell % 9].has(d2)) {
                        localElims.push(cell * 10 + d2);
                      }
                    }
                  }
                }
              }
              if (elimMapMap === null) {
                elimMapMap = new Set(localElims);
              } else {
                const nextElimMap = new Set();
                for (const el of localElims) {
                  if (elimMapMap.has(el)) nextElimMap.add(el);
                }
                elimMapMap = nextElimMap;
              }
            }

            if (
              isAnyLoopCellSeeingBothCells ||
              elimMapMap === null ||
              elimMapMap.size === 0
            )
              return null;

            const elims = [];
            for (const el of elimMapMap) {
              const cell = Math.floor(el / 10);
              const digit = el % 10;
              elims.push({ r: Math.floor(cell / 9), c: cell % 9, num: digit });
            }

            if (elims.length > 0) {
              const tlg = loopTlg(loop, d1, d2, elims);
              const extraDigit = lowest(mask) + 1;
              tlg.link([
                [c1, extraDigit],
                [c2, extraDigit],
              ]);
              for (const { r, c, num } of elims) {
                const id = r * 9 + c;
                const seen = [c1, c2, ...loopCellsCanSee].filter(
                  (other) => other === c1 || other === c2 || seesId(id, other),
                );
                tlg.connect(
                  [[id, num]],
                  seen.map((other) => [other, num]),
                );
              }
              return {
                change: true,
                type: "remove",
                cells: elims,
                hint: {
                  name: t("teks_BVO_type_4"),
                  mainInfo: t("teks_BVO_digits", d1, d2),
                  detail: t(
                    "teks_BVO_type_4_guardians_detail",
                    d1,
                    d2,
                    getGuardiansStr(extraCells, d1, d2),
                    pathStr,
                  ),
                },
                visualPlan: techniques._buildOddagonVisualPlan(
                  loop,
                  extraCells,
                  [d1, d2],
                  elims,
                  pencils,
                ),
                tlg: tlg.logic(),
              };
            }
            return null;
          };

          const res2 = checkType2();
          if (res2) {
            if (!findAll) return res2;
            results.push(res2);
          }

          const res3 = checkType3();
          if (findAll) {
            if (res3) results.push(...res3);
          } else if (res3) {
            return res3;
          }

          const res4 = checkType4();
          if (res4) {
            if (!findAll) return res4;
            results.push(res4);
          }
        }
      }
    }

    return findAll ? results : { change: false };
  },
});
