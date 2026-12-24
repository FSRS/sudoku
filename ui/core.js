// --- DOM Element Selections ---
const {
  createPuzzleIdentity,
  decodeBoardState,
  decompressPuzzleString,
  encodeBoardState: encodeSharedBoardState,
  formatPuzzleStringForInput,
  isFilePuzzleMode,
  parsePuzzleInput,
  puzzleStringToGrid,
  readJsonArray,
  readJsonArrayResult,
  readStoredBoolean,
  readStoredEnum,
  readStoredText,
  removeStored,
  writeStoredText,
} = SudokuPuzzleIO;

const gridContainer = document.getElementById("sudoku-grid");
const puzzleStringInput = document.getElementById("puzzle-string");
const loadBtn = document.getElementById("load-btn");
const solveBtn = document.getElementById("solve-btn");
const clearBtn = document.getElementById("clear-btn");
const clearDrawBtn = document.getElementById("clear-draw-btn");
const clearColorsBtn = document.getElementById("clear-colors-btn");
const autoPencilBtn = document.getElementById("auto-pencil-btn");
const undoBtn = document.getElementById("undo-btn");
const redoBtn = document.getElementById("redo-btn");
const messageArea = document.getElementById("message-area");
const modeSelector = document.getElementById("mode-selector");
const numberPad = document.getElementById("number-pad");
const candidateModal = document.getElementById("candidate-modal");
const candidateModalTitle = document.getElementById("candidate-modal-title");
const candidateGrid = document.getElementById("candidate-grid");
const closeModalBtn = document.getElementById("close-modal-btn");
const dateSelect = document.getElementById("date-select");
const levelSelect = document.getElementById("level-select");
const puzzleInfoContainer = document.getElementById("puzzle-info");
const puzzleLevelEl = document.getElementById("puzzle-level");
const puzzleScoreEl = document.getElementById("puzzle-score");
const puzzleTimerEl = document.getElementById("puzzle-timer");
const modeToggleButton = document.getElementById("mode-toggle-btn");
const drawButton = modeSelector.querySelector('[data-mode="draw"]');
const colorButton = modeSelector.querySelector('[data-mode="color"]');
const difficultyLamp = document.getElementById("difficulty-lamp");
const vagueHintBtn = document.getElementById("vague-hint-btn");
const copyBtn = document.getElementById("copy-btn");
const copyModal = document.getElementById("copy-modal");
const copyInitialBtn = document.getElementById("copy-initial-btn");
const copyCurrentBtn = document.getElementById("copy-current-btn");
const copyYzfBtn = document.getElementById("copy-yzf-btn");
const copyImageBtn = document.getElementById("copy-image-btn");
const copyCancelBtn = document.getElementById("copy-cancel-btn");
const shareBtn = document.getElementById("share-btn");
const shareModal = document.getElementById("share-modal");
const sharePlayingBtn = document.getElementById("share-playing-btn");
const shareSolverBtn = document.getElementById("share-solver-btn");
const shareCancelBtn = document.getElementById("share-cancel-btn");
const prefBtn = document.getElementById("pref-btn");
const techniqueResultCache = new Map();
const techniqueSearchMs = new Map();
let puzzleLoadStartMs = 0;
const difficultyRatingCache = new Map();
const puzzleValidityCache = new Map();
let onlyOneCellTarget = null;
const minDateNum = 20260301;
const level11DailyFallbackLastDate = 20260823;
const difficultyEngineStorageKey = "sudokuDifficultyEngine";
const difficultyEngines = new Set(["skfr", "se", "old-se"]);
// Display names only; the stored engine ids above must stay unchanged.
const difficultyEngineLabels = {
  skfr: "skfr",
  se: "SE",
  "old-se": "SE",
};

let vagueHintMessage = "";
let puzzleLevelLabel = null;
let currentPuzzleScore = 0;
let lastValidScore = 0;
let isClearStoragePending = false;
let arePencilsHidden = false;
let isSolvingViaButton = false;
let currentElapsedTime = 0;
let timerWasRunningBeforeSolver = false;
let currentlyHoveredElement = null;
let pausedElapsedTimes = {};
let puzzleTimers = {}; // { "dateLevel": { elapsedMs, startTime } }
let currentPuzzleKey = null; // Track which puzzle is currently active
// The save target belongs to the loaded board, never to the selectors. During
// a puzzle transition this is null so an old callback cannot save a partially
// loaded board under either puzzle's identity.
let activePuzzleIdentity = null;
let isLoadingSavedGame = false;
let currentHintData = null;
let hintClickCount = 0;
let isCustomDifficultyEvaluated = false;
let customScoreEvaluated = -1;
let lampTimestamps = {};
let previousLampColor = null;
let lastValidLampColor = "white";
let currentEvaluationId = 0;
let currentLampLevel = null;
let userBoardSnapshot = null;
let userLinesSnapshot = null;
let userHighlightStateSnapshot = 0;
let userHighlightedDigitSnapshot = null;
let highlightMode = "cell";
// Solver logic switches; both default to off.
let useAhsHls = false;
let useDof2Fish = false;
// Hint notation only; what the techniques find stays the same.
let useAdvancedDetail = false;

let solverSteps = [];
let currentSolverStep = 0;
let isSolverMode = false;

let isViewAllTechniquesMode = false;
let viewAllTechniquesResults = []; // Array of { tech, result, actionStr }

let drawSubMode = "solid"; // "solid" or "dash"
let drawnLines = []; // Array of { r1, c1, n1, r2, c2, n2, color, style }
let drawingState = null; // { start: {r, c, n}, currentPos: {x, y} }
let previewAnimationFrameId = null;
let boardGeometry = null;
let renderedLineSignatures = [];
let lineColorPalette = []; // Specific palette for lines
let markColorPalette = []; // Specific palette for candidate circle/slash markers
let historyCurrentSnapshot = null;
let puzzleProgressSaveTimeout = null;
const HISTORY_CHECKPOINT_INTERVAL = 50;
const PUZZLE_PROGRESS_SAVE_DELAY_MS = 300;
let hadUsedHint = false;
let hadUsedSolver = false;

let vatNextLevel = 1;
let vatMaxLevel = 6;
let vatCurrentBoard = null;
let vatCurrentPencils = null;
let vatActiveTechniques = [];
let vatSelectedHint = null;
let vatSelectedMessage = "";
let vatActionsByTechId = new Map();

let vatSearchRunId = 0;
let isSolverLanguageRefreshInProgress = false;
let puzzleSelectionRequestId = 0;
let puzzleLoadRequestId = 0;

function getDifficultyEngine() {
  const saved = readStoredText(localStorage, difficultyEngineStorageKey);
  return difficultyEngines.has(saved) ? saved : "skfr";
}

/**
 * Renders what a technique result does, for the hint / solver / VAT messages.
 */
function formatResultAction(result) {
  if (!result) return "";

  if (result.type === "place") {
    return `r${result.r + 1}c${result.c + 1} = ${result.num}`;
  }

  const removalsByDigit = new Map();
  for (const cell of result.cells || []) {
    if (!removalsByDigit.has(cell.num)) removalsByDigit.set(cell.num, []);
    removalsByDigit.get(cell.num).push({ r: cell.r, c: cell.c });
  }

  const groups = [];
  for (const d of Array.from(removalsByDigit.keys()).sort((a, b) => a - b)) {
    groups.push(`${techniques._formatCellsRC(removalsByDigit.get(d))}<>${d}`);
  }

  return groups.join(", ");
}

function isRatablePuzzle(puzzle) {
  if (typeof puzzle !== "string" || !/^[.0-9]{81}$/.test(puzzle)) return false;
  return getPuzzleValidation(puzzle).isValid;
}

function getPuzzleValidation(puzzle) {
  const cached = puzzleValidityCache.get(puzzle);
  if (cached !== undefined) return cached;

  const result = checkPuzzleUniqueness(puzzleStringToGrid(puzzle));
  puzzleValidityCache.set(puzzle, result);
  return result;
}

function isPuzzleGoalReached(board) {
  if (onlyOneCellTarget) {
    const { r, c, num } = onlyOneCellTarget;
    return board[r][c] === num;
  }
  return board.flat().every((value) => value !== 0);
}

function renderPuzzleModeMessage() {
  let banner = document.getElementById("puzzle-mode-message");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "puzzle-mode-message";
    banner.className =
      "text-center text-sm font-semibold text-blue-600 dark:text-blue-300 mb-2";
    banner.setAttribute("role", "status");
    gridContainer.insertAdjacentElement("beforebegin", banner);
  }
  banner.hidden = !onlyOneCellTarget;
  banner.textContent = onlyOneCellTarget ? t("puzzle_only_one_cell") : "";
}

// The rating as the label spells it: a number, the pending or stalled word, or
// "" when there is nothing to show. Without canRequest an unrated puzzle only
// reports pending, so the caller decides when the engine is asked. The input
// is a puzzle, or a solver position: its values, ":" and candidate masks.
function getDifficultyRatingWord(input, onReady, canRequest = true) {
  const puzzle = input.slice(0, 81);
  // Puzzles this project does not support never reach an engine.
  if (!isRatablePuzzle(puzzle)) return "";
  if (!window.Rating?.rate) return "";

  const engine = getDifficultyEngine();
  const key = `${engine}:${input}`;
  const cached = difficultyRatingCache.get(key);
  if (cached?.status === "resolved") return cached.text;
  // Localized on read so a later language switch still relabels it.
  if (cached?.status === "stalled") return t("ui_rating_stalled");
  if (cached?.status === "rejected") return "";
  // Rating runs async, so show the engine as pending until onReady re-renders.
  if (!cached && canRequest) {
    difficultyRatingCache.set(key, { status: "pending" });
    const mode = engine === "old-se" ? "se121" : engine;
    const onlyOneCell = getPuzzleValidation(puzzle).mode === "only-one-cell";
    window.Rating.rate(input, mode, { onlyOneCell }).then(
      (rating) => {
        // EP measures the work through the target placement in this variant.
        const rating10 = onlyOneCell ? rating?.ep : rating?.er;
        const text = Number.isFinite(rating10)
          ? (rating10 / 10).toFixed(1)
          : "";
        difficultyRatingCache.set(key, { status: "resolved", text, rating });
        onReady();
      },
      (error) => {
        // An engine that stopped answering is reported, otherwise the label
        // would fall back to the plain level as if nothing had been measured.
        const stalled =
          error?.code === "timeout" || error?.code === "unavailable";
        difficultyRatingCache.set(key, {
          status: stalled ? "stalled" : "rejected",
        });
        console.warn(`${engine} difficulty rating failed.`, error);
        // Re-render too, otherwise the pending text would never clear.
        onReady();
      },
    );
  }
  return t("ui_rating_pending");
}

function getDifficultyRatingText(puzzle, onReady) {
  const word = getDifficultyRatingWord(puzzle, onReady);
  if (!word) return "";
  return ` (${difficultyEngineLabels[getDifficultyEngine()]} ${word})`;
}

const solverStepRatingPending = new Set();

// The engine input for a solver position: the candidates the values allow,
// less those the notes rule out. While none is ruled out it is the values
// alone, so the start shares the puzzle's rating.
function getPositionRatingInput(board, pencils) {
  const values = board.flat().map((value) => value || ".").join("");
  let narrowed = false;
  const masks = board
    .flat()
    .map((value, i) => {
      const r = Math.floor(i / 9),
        c = i % 9;
      const notes = pencils[r][c];
      let mask = 0;
      for (let d = 1; d <= 9 && !value; d++) {
        if (!isValid(board, r, c, d)) continue;
        // An empty cell without notes is unknown rather than out of candidates.
        if (notes.size && !notes.has(d)) narrowed = true;
        else mask |= 1 << d;
      }
      return mask.toString(16).padStart(3, "0");
    })
    .join("");
  return narrowed ? `${values}:${masks}` : values;
}

// One position is out with an engine at a time. Its worker answers in turn
// and cannot drop a rating once started, so only the step on show is asked.
function getPositionRating(board, pencils) {
  if (isPuzzleGoalReached(board)) return { word: "0.0", detail: "" };
  const input = getPositionRatingInput(board, pencils);
  const engine = getDifficultyEngine();
  const key = `${engine}:${input}`;
  const canRequest =
    !difficultyRatingCache.has(key) && !solverStepRatingPending.has(engine);
  const word = getDifficultyRatingWord(
    input,
    () => {
      solverStepRatingPending.delete(engine);
      renderPuzzleLevelLabel();
    },
    canRequest,
  );
  if (canRequest && difficultyRatingCache.has(key)) {
    solverStepRatingPending.add(engine);
  }
  return { word, detail: getDifficultyRatingDetail(input) };
}

// The ratings before and after the technique on show, which in Find All is
// the hint picked there. None until the puzzle's own rating is in.
function getSolverStepRating() {
  const step = solverSteps[currentSolverStep];
  if (step?.type !== "step") return null;
  const engine = getDifficultyEngine();
  const initial = difficultyRatingCache.get(`${engine}:${initialPuzzleString}`);
  if (initial?.status !== "resolved") return null;
  const before = getPositionRating(step.board, step.pencils);
  if (!before.word) return null;
  const board = step.board.map((row) => [...row]);
  const pencils = step.pencils.map((row) => row.map((cell) => new Set(cell)));
  const { type, r, c, num, cells } =
    (isViewAllTechniquesMode && vatSelectedHint) || step.result;
  if (type === "place") {
    board[r][c] = num;
    pencils[r][c].clear();
    const boxR = r - (r % 3),
      boxC = c - (c % 3);
    for (let i = 0; i < 9; i++) {
      pencils[r][i].delete(num);
      pencils[i][c].delete(num);
      pencils[boxR + Math.floor(i / 3)][boxC + (i % 3)].delete(num);
    }
  } else if (type === "remove") {
    for (const cell of cells) pencils[cell.r][cell.c].delete(cell.num);
  }
  const after = getPositionRating(board, pencils);
  const label = difficultyEngineLabels[engine];
  return {
    text: ` (${label} ${before.word}${after.word && ` → ${after.word}`})`,
    detail:
      before.detail && after.detail
        ? `${before.detail} → ${after.detail}`
        : before.detail,
  };
}

function getDifficultyRatingDetail(puzzle) {
  const engine = getDifficultyEngine();
  const cached = difficultyRatingCache.get(`${engine}:${puzzle}`);
  if (cached?.status !== "resolved") return "";
  const rating = cached.rating || {};
  return [
    ["ER", rating.er],
    ["EP", rating.ep],
    ["ED", rating.ed],
  ]
    .filter(
      ([name, value]) =>
        Number.isFinite(value) &&
        (name !== "ER" ||
          getPuzzleValidation(puzzle.slice(0, 81)).mode !== "only-one-cell"),
    )
    .map(([name, value]) => `${name}=${(value / 10).toFixed(1)}`)
    .join(" ");
}

function createRatingLabelElement(text, detail) {
  const el = document.createElement("span");
  el.textContent = text;
  if (detail) {
    el.dataset.tooltip = detail;
    attachTooltipEvents(el);
  }
  return el;
}

function setPuzzleLevelLabel(label) {
  puzzleLevelLabel = label;
  renderPuzzleLevelLabel();
}

function renderPuzzleLevelLabel() {
  renderPuzzleModeMessage();
  // Keep the timer centered while hiding both scores during variant play.
  puzzleScoreEl.style.visibility =
    onlyOneCellTarget && !isSolverMode ? "hidden" : "";
  if (!puzzleLevelLabel) {
    puzzleLevelEl.textContent = "";
    return;
  }

  const staleRating = puzzleLevelEl.firstElementChild;
  if (staleRating) {
    hideTooltip(staleRating);
    if (activeTooltipElement === staleRating) activeTooltipElement = null;
  }

  const { kind, level } = puzzleLevelLabel;
  const star = hasCustomPreferences() ? "*" : "";

  if (isSolverMode && initialPuzzleString) {
    const stepRating = getSolverStepRating();
    const rating =
      stepRating?.text ||
      getDifficultyRatingText(initialPuzzleString, renderPuzzleLevelLabel);
    if (rating) {
      puzzleLevelEl.textContent = `Lv. ${level}${star}`;
      puzzleLevelEl.appendChild(
        createRatingLabelElement(
          rating,
          stepRating
            ? stepRating.detail
            : getDifficultyRatingDetail(initialPuzzleString),
        ),
      );
      return;
    }
  }

  if (kind === "daily") {
    puzzleLevelEl.textContent = `Lv. ${level}${star} (${difficultyWords[level]})`;
  } else if (isFilePuzzleMode(kind)) {
    puzzleLevelEl.textContent = t(`ui_${kind}_level_option`, level, star);
  } else if (kind === "bruteforce") {
    puzzleLevelEl.textContent = t("ui_custom_lv_12", star);
  } else {
    puzzleLevelEl.textContent = t("ui_custom_lv", level, star);
  }
}

function ensureDifficultyEnginePreference() {
  const modal = document.getElementById("preferences-modal");
  if (!modal) return;

  let select = modal.querySelector("#difficulty-engine-select");
  if (!select) {
    const row = document.createElement("div");
    row.id = "difficulty-engine-preference";
    row.className =
      "h-8 flex items-center justify-between gap-3 text-sm text-gray-800 dark:text-gray-50";

    const label = document.createElement("label");
    label.htmlFor = "difficulty-engine-select";
    label.className = "font-medium";
    label.textContent = t("pref_difficulty_engine");

    select = document.createElement("select");
    select.id = "difficulty-engine-select";
    select.className =
      "rounded border bg-nc-header px-2 py-1 text-sm";
    for (const [value, text] of [
      ["skfr", "skfr"],
      ["se", "SE"],
      ["old-se", difficultyEngineLabels["old-se"]],
    ]) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = text;
      select.appendChild(option);
    }
    row.append(label, select);

    const themeLabel = modal.querySelector('[data-i18n="pref_theme"]');
    const themeControl = modal.querySelector("#theme-toggle");
    const themeRow = (themeControl || themeLabel)?.closest("div");
    if (themeRow?.parentElement) {
      themeRow.insertAdjacentElement("afterend", row);
    } else {
      const listContainer = document.getElementById("technique-list-container");
      listContainer?.parentElement?.insertBefore(row, listContainer);
    }
  }
  select.value = getDifficultyEngine();
}

function waitForBrowserPaint() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      // The timeout runs as a new task after the animation frame is painted.
      setTimeout(resolve, 0);
    });
  });
}

async function updateVatSearchingButton(button, techniqueName, runId) {
  if (!button || runId !== vatSearchRunId || !isViewAllTechniquesMode) {
    return false;
  }

  button.textContent = t("ui_searching_status", techniqueName);

  // Ensure the text is visible before tech.func() blocks the main thread.
  await waitForBrowserPaint();

  return runId === vatSearchRunId && isViewAllTechniquesMode;
}

function getBlossomWorkerKind(func) {
  if (func === techniques.blossomLoop) return "all";
  if (func === techniques.cellBlossomLoop) return "cell";
  if (func === techniques.regionBlossomLoop) return "region";
  return null;
}

function hydrateBlossomWorkerResult(result) {
  const kind = result.blossom.kind;
  result.hint.name =
    kind === "cell" ? t("teks_cell_BLo") : t("teks_region_BLo");
  result.hint.mainInfo = t("teks_burr_on", result.blossom.burrText);
  return result;
}

const blossomWorkers = new Map();

function dropBlossomWorker(kind, entry, error) {
  if (blossomWorkers.get(kind) === entry) blossomWorkers.delete(kind);
  const abandoned = [...entry.pending.values()];
  entry.pending.clear();
  try {
    entry.worker.terminate();
  } catch (terminateError) {
    console.warn("Blossom worker did not terminate.", terminateError);
  }
  for (const request of abandoned) request.fail(error);
}

function getBlossomWorker(kind) {
  const existing = blossomWorkers.get(kind);
  if (existing) return existing;
  let worker;
  try {
    worker = new Worker("sudoku/sudoku_blossom_worker.js");
  } catch (error) {
    console.warn(
      "Blossom worker could not start; using the main thread.",
      error,
    );
    return null;
  }
  const entry = { worker, pending: new Map(), nextId: 1 };
  worker.onmessage = ({ data }) => {
    const request = entry.pending.get(data.id);
    if (!request) return;
    entry.pending.delete(data.id);
    if (data.error) {
      request.fail(new Error(data.error));
      return;
    }
    request.done(data.results);
  };
  worker.onerror = (event) => {
    dropBlossomWorker(kind, entry, event.error || new Error(event.message));
  };
  blossomWorkers.set(kind, entry);
  return entry;
}

function warmBlossomWorkers() {
  if (typeof Worker === "undefined") return;
  for (const kind of ["cell", "region"]) getBlossomWorker(kind);
}

const BLOSSOM_DEADMAN_MS = 600000;

function runBlossomWorkerKind(kind, fallback, board, pencils, findAll) {
  return new Promise((resolve) => {
    const useMainThread = (error) => {
      if (error) {
        console.warn("Blossom worker failed; using the main thread.", error);
      }
      resolve(fallback(board, pencils, findAll));
    };

    const entry = getBlossomWorker(kind);
    if (!entry) {
      useMainThread(null);
      return;
    }

    const id = entry.nextId++;
    const deadman = setTimeout(() => {
      // Silence this long means the worker is gone rather than busy. Dropping it
      // fails this request, which falls back below, and lets the next request
      // start a fresh worker instead of queueing behind a dead one.
      dropBlossomWorker(
        kind,
        entry,
        new Error("Blossom worker stopped answering."),
      );
    }, BLOSSOM_DEADMAN_MS);

    entry.pending.set(id, {
      done: (results) => {
        clearTimeout(deadman);
        try {
          const hydrated = results.map(hydrateBlossomWorkerResult);
          resolve(findAll ? hydrated : hydrated[0] || { change: false });
        } catch (error) {
          // A reply that cannot be read is a failed request, not a lost one.
          useMainThread(error);
        }
      },
      fail: (error) => {
        clearTimeout(deadman);
        useMainThread(error);
      },
    });

    try {
      entry.worker.postMessage({
        id,
        kind,
        board,
        candidateLists: pencils.map((row) => row.map((digits) => [...digits])),
        findAll,
        useDof2Fish: techniques._aicUseDof2Fish === true,
        offGuardianFamilies: [...(techniques._aicOffGuardianFamilies || [])],
        initialPuzzleString:
          typeof initialPuzzleString === "string" &&
          initialPuzzleString.length >= 81
            ? initialPuzzleString
            : "",
      });
    } catch (error) {
      // The request never reached the worker, so nothing will ever answer it.
      clearTimeout(deadman);
      entry.pending.delete(id);
      useMainThread(error);
    }
  });
}

function runBlossomTechniqueInWorker(func, board, pencils, findAll = false) {
  const kind = getBlossomWorkerKind(func);
  if (!kind || typeof Worker === "undefined") {
    return Promise.resolve(func(board, pencils, findAll));
  }

  if (kind === "all") {
    const variants = [
      ["cell", techniques.cellBlossomLoop],
      ["region", techniques.regionBlossomLoop],
    ];
    return Promise.all(
      variants.map(([workerKind, fallback]) =>
        runBlossomWorkerKind(workerKind, fallback, board, pencils, findAll),
      ),
    ).then((groups) => {
      if (findAll) return groups.flat();
      return groups.find((result) => result.change) || { change: false };
    });
  }

  return runBlossomWorkerKind(kind, func, board, pencils, findAll);
}

const lastUsedColors = {
  draw: { solid: null, dash: null },
  color: { cell: null, candidate: null, circle: null, slash: null },
};

// --- UI Update Functions ---

let _activeTechniqueOrder = null; // cached after first evaluation

function getTechniqueOrder() {
  return _activeTechniqueOrder || getDefaultTechniques();
}

function isTouchDevice() {
  return window.matchMedia("(pointer: coarse)").matches;
}

function updateSolverToggleButton() {
  const btn = document.getElementById("toggle-solver-mode-btn");
  if (!btn) return;
  const isMobile = isTouchDevice();

  if (isViewAllTechniquesMode && vatSelectedHint) {
    btn.textContent = isMobile
      ? t("ui_apply_eval_btn")
      : t("ui_apply_reeval_btn");
    btn.className =
      "w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 transition-colors";
    btn.dataset.tooltip = t("ui_apply_technique_tooltip");
  } else if (isSolverMode) {
    btn.textContent = isMobile
      ? t("ui_exit_solver_btn_mobile")
      : t("ui_exit_solver_btn");
    btn.className =
      "w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-500 hover:bg-orange-600 transition-colors";
    btn.dataset.tooltip = t("ui_exit_solver_tooltip");
  } else {
    btn.textContent = isMobile
      ? t("ui_solver_mode_btn_mobile")
      : t("ui_enter_solver_mode_btn");
    btn.className =
      "w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-500 hover:bg-orange-600 transition-colors";
    btn.dataset.tooltip = t("ui_enter_solver_tooltip");
  }

  const tlgBtn = document.getElementById("tlg-toggle-btn");
  if (tlgBtn) {
    const tlgOn = TLG.isActive();
    const tlgKey = isSolverMode
      ? tlgOn
        ? "tlg_solver_exit_btn"
        : "tlg_solver_enter_btn"
      : tlgOn
        ? "tlg_exit_btn"
        : "tlg_enter_btn";
    tlgBtn.textContent = t(isMobile ? `${tlgKey}_mobile` : tlgKey);
    tlgBtn.dataset.tooltip = t(
      isSolverMode ? "tlg_solver_toggle_tooltip" : "tlg_mode_tooltip",
    );
    tlgBtn.disabled = isViewAllTechniquesMode && !vatSelectedHint && !tlgOn;
    tlgBtn.setAttribute("aria-pressed", tlgOn ? "true" : "false");
  }
}

function initTheme() {
  const toggleBtn = document.getElementById("theme-toggle");
  const html = document.documentElement;

  // Check local storage or fallback to OS preference
  const saved = readStoredText(localStorage, "theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  if (saved === "dark" || (!saved && prefersDark)) {
    html.classList.add("dark");
  } else {
    html.classList.remove("dark");
  }

  // Toggle button listener
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      // Toggle the HTML class
      html.classList.toggle("dark");
      const isDark = html.classList.contains("dark");
      writeStoredText(localStorage, "theme", isDark ? "dark" : "light");

      // Execute the color mapping
      swapThemeColors();

      // Refresh UI elements
      updateControls();
      renderLines();
      renderBoard();
      if (TLG.isActive()) TLG.renderLayer();

      if (isSolverMode) {
        buildSolverTimeline();
        if (isViewAllTechniquesMode) {
          buildViewAllTechniquesList(solverSteps[currentSolverStep]);
        } else {
          buildSolverSummary();
          renderSolverStep(currentSolverStep);
        }
      }

      // Save the updated mapped colors to localStorage so a page refresh loads correctly
      savePuzzleProgress();
    });
  }
}

function initInstallPrompt() {
  const installButton = document.getElementById("install-app-btn");
  const helpModal = document.getElementById("install-help-modal");
  const helpMessage = document.getElementById("install-help-message");
  const closeButton = document.getElementById("install-help-close-btn");

  if (!installButton || !helpModal || !helpMessage || !closeButton) return;

  const userAgent = navigator.userAgent;
  const isIOS =
    /iPad|iPhone|iPod/i.test(userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isSafari =
    /Safari/i.test(userAgent) &&
    !/Chrome|Chromium|CriOS|Edg|OPR|FxiOS/i.test(userAgent);
  const isMacSafari =
    !isIOS && isSafari && /Macintosh|Mac OS X/i.test(userAgent);
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    navigator.standalone === true;

  let deferredPrompt = null;

  const closeHelpModal = () => {
    helpModal.classList.add("hidden");
    helpModal.classList.remove("flex");
    installButton.focus();
  };

  const openHelpModal = (messageKey) => {
    helpMessage.dataset.i18n = messageKey;
    helpMessage.textContent = t(messageKey);
    helpModal.classList.remove("hidden");
    helpModal.classList.add("flex");
    closeButton.focus();
  };

  if (!isStandalone && (isIOS || isMacSafari)) {
    installButton.hidden = false;
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    installButton.hidden = false;
  });

  installButton.addEventListener("click", async (event) => {
    event.stopPropagation();
    hideTooltip(installButton);
    if (activeTooltipElement === installButton) activeTooltipElement = null;

    if (deferredPrompt) {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      installButton.hidden = true;
      return;
    }

    if (isIOS) {
      openHelpModal("install_ios_instructions");
    } else if (isMacSafari) {
      openHelpModal("install_macos_instructions");
    }
  });

  closeButton.addEventListener("click", closeHelpModal);

  helpModal.addEventListener("click", (event) => {
    if (event.target === helpModal) closeHelpModal();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    installButton.hidden = true;
  });
}

/** Moves a colour to the same slot of another palette; unknown colours stay. */
function mapColor(color, oldPal, newPal) {
  if (!color) return color;
  if (Array.isArray(color))
    return color.map((c) => {
      const idx = oldPal.indexOf(c);
      return idx !== -1 && newPal[idx] ? newPal[idx] : c;
    });
  const idx = oldPal.indexOf(color);
  return idx !== -1 && newPal[idx] ? newPal[idx] : color;
}

/** The ramps a theme paints cells, candidates and lines with. */
function getThemePalettes(isDark) {
  if (isDark) {
    return {
      cell: colorPalette800,
      candidate: colorPalette400,
      line: colorPalette600,
    };
  }
  return {
    cell: colorPalette300,
    //candidate: colorPalette700,
    // line: colorPalette500,
    candidate: colorPalette600,
    line: colorPalette450,
  };
}

function updateColorPalettes() {
  const isDark = document.documentElement.classList.contains("dark");
  // Markers keep the same ramp in both themes, so they never need remapping.
  markColorPalette = colorPalette500;
  const palettes = getThemePalettes(isDark);
  cellColorPalette = palettes.cell;
  candidateColorPalette = palettes.candidate;
  lineColorPalette = palettes.line;
}

function swapThemeColors() {
  // 1. Capture old palettes before updating
  const oldCellPalette = cellColorPalette;
  const oldCandPalette = candidateColorPalette;
  const oldLinePalette = lineColorPalette;

  // 2. Update global palettes to the new mode
  updateColorPalettes();

  // 3. Grab the newly set palettes
  const newCellPalette = cellColorPalette;
  const newCandPalette = candidateColorPalette;
  const newLinePalette = lineColorPalette;

  const mapCellColors = (cell) => {
    cell.cellColor = mapColor(cell.cellColor, oldCellPalette, newCellPalette);
    for (let [digit, color] of cell.pencilColors.entries()) {
      cell.pencilColors.set(
        digit,
        mapColor(color, oldCandPalette, newCandPalette),
      );
    }
  };

  const mapBoardColors = (state) => {
    if (!state) return;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        mapCellColors(state[r][c]);
      }
    }
  };

  const mapLineColors = (lines) => {
    if (!lines) return;
    for (let line of lines) {
      line.color = mapColor(line.color, oldLinePalette, newLinePalette);
    }
  };

  // 4. Map active Board Colors (Cells and Candidates)
  mapBoardColors(boardState);

  // 5. Map Drawn Lines
  mapLineColors(drawnLines);

  // 6. Map Undo/Redo History (prevents old theme colors from reviving on Undo)
  for (let entry of history) {
    for (const change of entry.boardChanges || []) {
      mapCellColors(change.before);
      mapCellColors(change.after);
    }
    if (entry.linePatch) {
      mapLineColors(entry.linePatch.removed);
      mapLineColors(entry.linePatch.added);
    }
    mapBoardColors(entry.checkpoint?.boardState);
    mapLineColors(entry.checkpoint?.drawnLines);
  }
  mapBoardColors(historyCurrentSnapshot?.boardState);
  mapLineColors(historyCurrentSnapshot?.drawnLines);

  // 7. Map Currently Selected Color & Control Pad History
  if (selectedColor) {
    if (currentMode === "draw")
      selectedColor = mapColor(selectedColor, oldLinePalette, newLinePalette);
    else if (currentMode === "color" && coloringSubMode === "candidate")
      selectedColor = mapColor(selectedColor, oldCandPalette, newCandPalette);
    else if (currentMode === "color" && coloringSubMode === "cell")
      selectedColor = mapColor(selectedColor, oldCellPalette, newCellPalette);
  }

  lastUsedColors.draw.solid = mapColor(
    lastUsedColors.draw.solid,
    oldLinePalette,
    newLinePalette,
  );
  lastUsedColors.draw.dash = mapColor(
    lastUsedColors.draw.dash,
    oldLinePalette,
    newLinePalette,
  );
  lastUsedColors.color.cell = mapColor(
    lastUsedColors.color.cell,
    oldCellPalette,
    newCellPalette,
  );
  lastUsedColors.color.candidate = mapColor(
    lastUsedColors.color.candidate,
    oldCandPalette,
    newCandPalette,
  );
}

function updateButtonLabels() {
  const isMobile = isTouchDevice();
  const useShortTitle = window.innerWidth < 880;
  const titleText = document.getElementById("sudoku-title-text");
  for (const [toggleId, mobileKey, desktopKey] of [
    [
      "experimental-mode-toggle",
      "pref_experimental_mode_tooltip_mobile",
      "pref_experimental_mode_tooltip_desktop",
    ],
    [
      "lab-drawing-toggle",
      "pref_lab_drawing_tooltip_mobile",
      "pref_lab_drawing_tooltip_desktop",
    ],
  ]) {
    const label = document.getElementById(toggleId)?.closest("label");
    if (label) label.dataset.tooltip = t(isMobile ? mobileKey : desktopKey);
  }

  if (titleText) {
    if (useShortTitle) {
      titleText.innerHTML = ` <a href="sudoku.html" class="hover:underline text-gray-800 dark:text-gray-50">D.S.</a>`;
    } else {
      titleText.innerHTML = ` <a href="sudoku.html" class="hover:underline text-gray-800 dark:text-gray-50">Daily Sudoku</a>`;
    }
  }

  if (currentMode === "pencil") {
    modeToggleButton.textContent = isMobile
      ? t("ui_pencil_mode_btn_mobile")
      : t("ui_pencil_mode_btn");
    modeToggleButton.dataset.tooltip = t("ui_pencil_mode_tooltip");
  } else {
    modeToggleButton.textContent = isMobile
      ? t("ui_number_mode_btn_mobile")
      : t("ui_number_mode_btn");
    if (currentMode === "concrete") {
      modeToggleButton.dataset.tooltip = t("ui_number_mode_tooltip");
    } else {
      modeToggleButton.dataset.tooltip = t("ui_number_pencil_toggle_tooltip");
    }
  }

  if (currentMode === "draw") {
    const label =
      drawSubMode === "solid"
        ? t("ui_draw_solid_mode_label")
        : t("ui_draw_dash_mode_label");
    drawButton.textContent = isMobile
      ? drawSubMode === "solid"
        ? t("ui_solid_line_style")
        : t("ui_dash_line_style")
      : label;
    drawButton.dataset.tooltip = t(
      "ui_draw_mode_tooltip",
      t(drawSubMode === "solid" ? "ui_solid_line_style" : "ui_dash_line_style"),
    );

    drawButton.classList.remove("active", "active-green");
    if (drawSubMode === "dash") {
      drawButton.classList.add("active-green");
    } else {
      drawButton.classList.add("active");
    }
  } else {
    drawButton.textContent = isMobile
      ? t("ui_draw_mode_btn_mobile")
      : t("ui_draw_mode_btn");
    drawButton.dataset.tooltip = t("ui_draw_mode_switch_tooltip");
    drawButton.classList.remove("active", "active-green");
  }

  if (currentMode === "color") {
    if (coloringSubMode === "cell") {
      colorButton.textContent = isMobile
        ? t("ui_color_cell_mode_btn_mobile")
        : t("ui_color_cell_mode_btn");
      colorButton.dataset.tooltip = t("ui_color_cell_mode_tooltip");
    } else if (coloringSubMode === "candidate") {
      colorButton.textContent = isMobile
        ? t("ui_color_cand_mode_btn_mobile")
        : t("ui_color_cand_mode_btn");
      colorButton.dataset.tooltip = t("ui_color_cand_mode_tooltip");
    } else if (coloringSubMode === "circle") {
      colorButton.textContent = isMobile
        ? t("ui_msg_circle_short")
        : t("ui_msg_circle_long");
      colorButton.dataset.tooltip = t("ui_msg_circle_tooltip");
    } else {
      colorButton.textContent = isMobile
        ? t("ui_msg_slash_short")
        : t("ui_msg_slash_long");
      colorButton.dataset.tooltip = t("ui_msg_slash_tooltip");
    }
  } else {
    colorButton.textContent = isMobile
      ? t("ui_color_mode_btn_mobile")
      : t("ui_color_mode_btn");
    colorButton.dataset.tooltip = t("ui_color_mode_switch_tooltip");
  }

  updateSolverToggleButton();

  vagueHintBtn.textContent = isMobile ? "?" : "? (V)";
  if (isMobile) {
    vagueHintBtn.dataset.tooltip = t("ui_vague_hint_tooltip_mobile");
  } else {
    vagueHintBtn.dataset.tooltip = t("ui_vague_hint_tooltip");
  }

  if (!isMobile) {
    attachTooltipEvents(modeToggleButton);
    attachTooltipEvents(drawButton);
    attachTooltipEvents(colorButton);
    attachTooltipEvents(shareBtn);
  }
}

function addSudokuCoachLink(puzzleString) {
  const container = document.getElementById("solver-link-container");
  if (!container) return;
  container.innerHTML = "";
  if (!puzzleString) return;

  const isMobile = isTouchDevice();

  const btn = document.createElement("button");
  btn.id = "toggle-solver-mode-btn";
  btn.dataset.tooltip = isMobile
    ? t("ui_solver_toggle_btn_mobile")
    : t("ui_solver_toggle_btn");

  btn.textContent = isMobile
    ? t("ui_solver_mode_btn_mobile")
    : t("ui_enter_solver_mode_btn");
  btn.className =
    "w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-500 hover:bg-orange-600";

  btn.addEventListener("click", () => {
    hideTooltip(btn);
    if (activeTooltipElement === btn) activeTooltipElement = null;

    if (isViewAllTechniquesMode && vatSelectedHint) {
      applyVatAndReevaluate();
    } else if (isSolverMode) {
      exitSolverMode();
    } else {
      solve(); // Enter solver mode
    }
  });

  const tlgBtn = document.createElement("button");
  tlgBtn.id = "tlg-toggle-btn";
  tlgBtn.className =
    "w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 transition-colors disabled:opacity-45! aria-pressed:bg-nc-accent! aria-pressed:border-nc-accent aria-pressed:text-nc-light!";
  tlgBtn.addEventListener("click", () => {
    hideTooltip(tlgBtn);
    if (activeTooltipElement === tlgBtn) activeTooltipElement = null;
    toggleTlgMode();
  });

  const row = document.createElement("div");
  row.className = "flex gap-2";
  for (const el of [btn, tlgBtn]) {
    const half = document.createElement("div");
    half.className = "flex flex-1 min-w-0";
    half.appendChild(el);
    row.appendChild(half);
  }
  container.appendChild(row);
  attachTooltipEvents(btn);
  attachTooltipEvents(tlgBtn);
  updateSolverToggleButton();
}

function createEmptyBoardState() {
  return Array(9)
    .fill(null)
    .map(() =>
      Array(9)
        .fill(null)
        .map(() => ({
          value: 0,
          isGiven: false,
          pencils: new Set(),
          cellColor: null,
          pencilColors: new Map(),
          candCircles: new Map(),
          candSlashes: new Map(),
        })),
    );
}

function initBoardState() {
  boardState = createEmptyBoardState();
}

function createGrid() {
  gridContainer.innerHTML = "";

  // 1. Generate the Grid Rows, Cells, and Internal Skeletons
  for (let i = 0; i < 9; i++) {
    const rowEl = document.createElement("div");
    rowEl.className = "grid-row flex";
    for (let j = 0; j < 9; j++) {
      const cellEl = document.createElement("div");
      cellEl.className = "sudoku-cell";
      cellEl.dataset.row = i;
      cellEl.dataset.col = j;

      // -- NEW: Pre-build the DOM skeleton for each cell --
      const contentEl = document.createElement("div");
      contentEl.className = "cell-content";

      const pencilGridEl = document.createElement("div");
      pencilGridEl.className = "pencil-grid";

      // Create 9 generic pencil marks
      for (let k = 0; k < 9; k++) {
        const markEl = document.createElement("div");
        markEl.className = "pencil-mark";
        // Store an index so we can map digits A/B layouts later
        markEl.dataset.index = k;
        pencilGridEl.appendChild(markEl);
      }

      contentEl.appendChild(pencilGridEl);
      cellEl.appendChild(contentEl);
      // ----------------------------------------------------

      rowEl.appendChild(cellEl);
    }
    gridContainer.appendChild(rowEl);
  }

  // 2. Add the SVG Drawing Layer LAST
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.id = "drawing-layer";
  svg.setAttribute(
    "class",
    "absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible",
  );
  gridContainer.appendChild(svg);
}

const PUZZLE_ACTION_BUTTON_LOOK =
  "px-3 py-1 ml-2 appearance-none rounded-md font-bold text-nc-light bg-nc-accent border border-transparent shadow-sm transition-all duration-150 ease-[ease-in-out] cursor-pointer hover:bg-nc-accent-hover hover:shadow-md hover:[transform:translateY(-1px)]";

const NUMBER_PAD_BUTTON_LOOK =
  "border rounded-md shadow-sm border-[var(--nc-border-color)] bg-transparent text-[var(--nc-tx-1)] hover:bg-[var(--nc-border-color)] dark:border-[#4b5563] dark:bg-[#374151] dark:text-[#d1d5db] dark:hover:bg-[#4b5563]";

function updateControls() {
  numberPad.innerHTML = "";

  // --- NEW: Define Number Order based on Display Mode (A or B) ---
  const orderA = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const orderB = [7, 8, 9, 4, 5, 6, 1, 2, 3];
  const isHorizontalMode = window.innerWidth >= 880;
  const currentOrder =
    candidatePopupFormat === "B" && isHorizontalMode ? orderB : orderA;
  // ---------------------------------------------------------------

  if (currentMode === "color" || currentMode === "draw") {
    let activePalette;

    if (currentMode === "draw") {
      activePalette = lineColorPalette;
    } else if (isMarkSubMode(coloringSubMode)) {
      activePalette = markColorPalette;
    } else {
      activePalette =
        coloringSubMode === "candidate"
          ? candidateColorPalette
          : cellColorPalette;
    }

    currentOrder.forEach((i) => {
      const colorIndex = i - 1; // Palette is 0-indexed
      const btn = document.createElement("button");
      btn.style.backgroundColor = activePalette[colorIndex];
      btn.dataset.color = activePalette[colorIndex];
      btn.dataset.number = i; // Allow keyboard mapping
      btn.textContent = i;

      const isDarkMode = document.documentElement.classList.contains("dark");
      let labelColor = isDarkMode
        ? "rgba(255,255,255,0.6)"
        : "rgba(31,31,31,0.6)";

      if (currentMode === "draw" && drawSubMode === "dash")
        labelColor = isDarkMode ? "#1f2937" : "#e5e7eb";
      else if (currentMode === "color" && coloringSubMode !== "cell")
        labelColor = isDarkMode ? "#1f2937" : "#e5e7eb";

      btn.className =
        "color-btn p-2 text-lg font-bold border rounded-md shadow-sm h-12 border-[var(--nc-border-color)] dark:border-[#4b5563]";
      btn.style.color = labelColor;

      if (selectedColor === activePalette[colorIndex])
        btn.classList.add("selected");

      btn.addEventListener("mouseenter", () => {
        btn.style.filter = isDarkMode ? "brightness(1.25)" : "brightness(0.9)";
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.filter = "brightness(1)";
      });
      numberPad.appendChild(btn);
    });
  } else {
    // Concrete / Pencil Modes (Numbers)
    currentOrder.forEach((i) => {
      const btn = document.createElement("button");
      btn.textContent = i;
      btn.dataset.number = i;
      btn.className = `p-2 text-lg font-bold h-12 ${NUMBER_PAD_BUTTON_LOOK}`;
      numberPad.appendChild(btn);
    });
  }
}

// Cell boxes ignore skew and A/B order; only the grid's ResizeObserver resets boardGeometry.
function invalidateCandidateGeometry() {
  renderedLineSignatures = [];
}

// TLG gives each of the nine slots its own x and y track (the 3x3 turned by
// about 18 degrees) so parallel bars of different digits do not stack.
const TLG_CANDIDATE_SCALE = 0.85;
function candidateSlotPoint(slot, skewed) {
  const row = Math.floor(slot / 3);
  const col = slot % 3;
  if (!skewed) return { x: (col + 0.5) / 3, y: (row + 0.5) / 3 };
  return {
    x: 0.16 + 0.085 * (col * 3 + row),
    y: 0.16 + 0.085 * (row * 3 + 2 - col),
  };
}

// offset*/client* ignore transforms (TLG skew, solve animation); getBoundingClientRect does not.
function getBoardGeometry() {
  if (boardGeometry) return boardGeometry;
  const width = gridContainer.clientWidth;
  const height = gridContainer.clientHeight;
  if (!width || !height) return null;
  const span = (start, size, total) => [
    (start / total) * 100,
    (size / total) * 100,
  ];
  const rows = gridContainer.querySelectorAll(".grid-row");
  boardGeometry = {
    cols: Array.from(rows[0].children, (cell) =>
      span(cell.offsetLeft + cell.clientLeft, cell.clientWidth, width),
    ),
    rows: Array.from(rows, (row) => {
      const cell = row.firstElementChild;
      return span(cell.offsetTop + cell.clientTop, cell.clientHeight, height);
    }),
  };
  return boardGeometry;
}

function getCandidateCenter(r, c, n) {
  const geometry = getBoardGeometry();
  if (!geometry) return null;
  const orderA = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const orderB = [7, 8, 9, 4, 5, 6, 1, 2, 3];
  const currentOrder = candidatePopupFormat === "A" ? orderA : orderB;

  const slot = candidateSlotPoint(
    currentOrder.indexOf(n),
    gridContainer.classList.contains("tlg-active"),
  );
  const [left, width] = geometry.cols[c];
  const [top, height] = geometry.rows[r];
  return { x: left + slot.x * width, y: top + slot.y * height };
}

/** Re-marks the number pad's color buttons to match selectedColor. */
function syncColorPadSelection() {
  document
    .getElementById("number-pad")
    .querySelectorAll(".color-btn")
    .forEach((b) => {
      b.classList.toggle("selected", b.dataset.color === selectedColor);
    });
}

function handleDrawClick(r, c, n, overrideStyle = null, overrideColor = null) {
  // Determine active style/color taking right-click overrides into account
  const initStyle = overrideStyle || drawSubMode;
  const initColor = overrideColor || selectedColor || lineColorPalette[0];

  // 1. Start Drawing
  if (!drawingState || !drawingState.start) {
    drawingState = {
      start: { r, c, n },
      currentPos: getCandidateCenter(r, c, n),
      style: initStyle, // Store style in drawing state
      color: initColor, // Store color in drawing state
    };
    updatePreview(); // Initialize the preview (start circle)

    // --- NEW: Temporarily update color pad to reflect active drawing style ---
    if (currentMode === "draw") {
      selectedColor = initColor;
      syncColorPadSelection();
    }
    return;
  }

  // 2. Cancel (Clicking the same start point)
  if (
    drawingState.start.r === r &&
    drawingState.start.c === c &&
    drawingState.start.n === n
  ) {
    drawingState = null;
    updatePreview(); // Clear the preview

    // --- NEW: Restore original sub-mode color ---
    if (currentMode === "draw") {
      selectedColor = lastUsedColors.draw[drawSubMode] || lineColorPalette[0];
      syncColorPadSelection();
    }
    return;
  }

  // 3. Complete Drawing
  const start = drawingState.start;
  const end = { r, c, n };

  // Prioritize the style/color that the line was started with (handles left-click to end a right-click start)
  const activeStyle = drawingState.style || drawSubMode;
  const activeColor =
    drawingState.color || selectedColor || lineColorPalette[0];

  // Create object for label formatting (Solid uses "=", Dash uses "-")
  const lineObj = {
    r1: start.r,
    c1: start.c,
    n1: start.n,
    r2: end.r,
    c2: end.c,
    n2: end.n,
    style: activeStyle,
  };
  const label = formatLineLabel(lineObj);

  // Check for existing identical line (direction agnostic)
  const existingIdx = drawnLines.findIndex(
    (l) =>
      (l.r1 === start.r &&
        l.c1 === start.c &&
        l.n1 === start.n &&
        l.r2 === end.r &&
        l.c2 === end.c &&
        l.n2 === end.n) ||
      (l.r1 === end.r &&
        l.c1 === end.c &&
        l.n1 === end.n &&
        l.r2 === start.r &&
        l.c2 === start.c &&
        l.n2 === start.n),
  );

  let actionTaken = false;

  if (existingIdx !== -1) {
    const existing = drawnLines[existingIdx];
    // 4-1. Exact match (style & color) -> Delete
    if (existing.color === activeColor && existing.style === activeStyle) {
      drawnLines.splice(existingIdx, 1);
      actionTaken = true;
    } else {
      // 4-2. Different properties -> Replace
      drawnLines[existingIdx] = {
        r1: start.r,
        c1: start.c,
        n1: start.n,
        r2: end.r,
        c2: end.c,
        n2: end.n,
        color: activeColor,
        style: activeStyle,
      };
      actionTaken = true;
    }
  } else {
    // New Line
    drawnLines.push({
      r1: start.r,
      c1: start.c,
      n1: start.n,
      r2: end.r,
      c2: end.c,
      n2: end.n,
      color: activeColor,
      style: activeStyle,
    });
    actionTaken = true;
  }

  // Cleanup
  drawingState = null;

  if (actionTaken) {
    saveState(); // Save history
  }

  renderLines(); // Update the static SVG layer
  updatePreview(); // Clear the dynamic preview layer

  if (currentMode === "draw") {
    selectedColor = lastUsedColors.draw[drawSubMode] || lineColorPalette[0];
    syncColorPadSelection();
  }
}

/**
 * Paints a pencil mark with a color from the board state: an array becomes a
 * clipped gradient, a string a solid color, and a missing value clears both.
 */
function applyPencilMarkColor(mark, pColor) {
  if (Array.isArray(pColor)) {
    mark.style.background = getGradientBackground(pColor, "to bottom");
    mark.style.webkitBackgroundClip = "text";
    mark.style.backgroundClip = "text";
    mark.style.webkitTextFillColor = "transparent";
    mark.style.color = "transparent";
  } else {
    mark.style.background = "";
    mark.style.webkitBackgroundClip = "";
    mark.style.backgroundClip = "";
    mark.style.webkitTextFillColor = "";
    mark.style.color = pColor || "";
  }
}

function getGradientBackground(colors, direction = "to right") {
  if (!Array.isArray(colors) || colors.length === 1) return colors[0] || "";
  const step = 100 / colors.length;
  let gradient = `linear-gradient(${direction}, `;
  colors.forEach((c, i) => {
    gradient += `${c} ${i * step}%, ${c} ${(i + 1) * step}%${i < colors.length - 1 ? ", " : ""}`;
  });
  gradient += ")";
  return gradient;
}

function getReadableInk(colors) {
  const luminance = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const darkInk = "#111827";
  const levels = colors.map(luminance);
  const onWhite = 1.05 / (Math.max(...levels) + 0.05);
  const onDark = (Math.min(...levels) + 0.05) / (luminance(darkInk) + 0.05);
  return onDark > onWhite ? darkInk : "#ffffff";
}

function applyCandidateHighlightColor(pencilGrid, color) {
  if (!color) {
    pencilGrid.style.removeProperty("--cand-hl-fill");
    pencilGrid.style.removeProperty("--cand-hl-ink");
    return;
  }
  const colors = Array.isArray(color) ? color : [color];
  pencilGrid.style.setProperty(
    "--cand-hl-fill",
    getGradientBackground(colors, "to bottom"),
  );
  pencilGrid.style.setProperty("--cand-hl-ink", getReadableInk(colors));
}

function toggleColor(existingColor, newColor) {
  if (!newColor) return existingColor;
  if (!existingColor) return newColor;

  // Convert to array for processing
  let colorArray = Array.isArray(existingColor)
    ? [...existingColor]
    : [existingColor];

  // Toggle logic: If color exists, remove it. Otherwise, add it.
  if (colorArray.includes(newColor)) {
    colorArray = colorArray.filter((c) => c !== newColor);
  } else {
    colorArray.push(newColor);
  }

  // Convert back to simple values if 0 or 1 colors remain
  if (colorArray.length === 0) return null;
  if (colorArray.length === 1) return colorArray[0];
  return colorArray;
}

function renderBoard() {
  const cells = gridContainer.querySelectorAll(".sudoku-cell");
  const isMobile = window.innerWidth <= 550;

  const orderA = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const orderB = [7, 8, 9, 4, 5, 6, 1, 2, 3];
  const currentOrder = candidatePopupFormat === "A" ? orderA : orderB;

  cells.forEach((cell) => {
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);
    const state = boardState[row][col];

    if (cell.tooltipInstance) {
      cell.tooltipInstance.remove();
      cell.tooltipInstance = null;
    }

    // 1. UPDATED: Cell Backgrounds (Support for Multiple Colors)
    cell.className = "sudoku-cell";

    const isMultiCell = Array.isArray(state.cellColor);
    if (cell.dataset.wasMulti === "true" && !isMultiCell) {
      cell.style.transition = "none";
      // Restore the CSS transition after the browser paints the single color
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          cell.style.transition = "";
        });
      });
    }
    cell.dataset.wasMulti = isMultiCell ? "true" : "false";

    if (state.cellColor) {
      cell.classList.add("has-color");
      if (Array.isArray(state.cellColor)) {
        cell.style.background = getGradientBackground(state.cellColor);
      } else {
        cell.style.background = state.cellColor;
      }
    } else {
      cell.style.background = "";
    }

    // Apply selection/highlight classes
    if (row === selectedCell.row && col === selectedCell.col) {
      const useGreenHighlight =
        currentMode === "pencil" ||
        (currentMode === "color" && coloringSubMode !== "cell") ||
        (currentMode === "draw" && drawSubMode === "dash");
      cell.classList.add(useGreenHighlight ? "selected-green" : "selected");
    }

    if (highlightState === 1 && highlightedDigit !== null) {
      if (
        state.value === highlightedDigit ||
        (state.value === 0 &&
          state.pencils.has(highlightedDigit) &&
          highlightMode !== "candidate")
      ) {
        cell.classList.add("highlighted");
      }
    } else if (highlightState === 2) {
      if (state.value === 0 && state.pencils.size === 2) {
        cell.classList.add("highlighted");
      }
    }

    // 2. Update Content Elements
    const content = cell.querySelector(".cell-content");
    const pencilGrid = cell.querySelector(".pencil-grid");

    const highlightSlot =
      highlightMode === "candidate" &&
      highlightState === 1 &&
      state.value === 0 &&
      state.pencils.has(highlightedDigit)
        ? currentOrder.indexOf(highlightedDigit)
        : -1;
    pencilGrid.classList.toggle("cand-highlighted", highlightSlot >= 0);
    if (highlightSlot >= 0) {
      pencilGrid.style.setProperty(
        "--cand-hl-row",
        Math.floor(highlightSlot / 3),
      );
      pencilGrid.style.setProperty("--cand-hl-col", highlightSlot % 3);
      applyCandidateHighlightColor(
        pencilGrid,
        state.pencilColors.get(highlightedDigit),
      );
    }

    Array.from(content.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) node.remove();
    });

    if (state.value !== 0) {
      content.appendChild(document.createTextNode(state.value));
      content.className = `cell-content ${state.isGiven ? "given-value" : "user-value"}`;
      if (pencilGrid) pencilGrid.style.display = "none";
    } else {
      content.className = "cell-content";

      if (!arePencilsHidden && state.pencils.size > 0) {
        pencilGrid.style.display = "grid";
        const marks = pencilGrid.querySelectorAll(".pencil-mark");

        marks.forEach((mark, index) => {
          const digit = currentOrder[index];
          mark.dataset.num = digit;
          mark.classList.toggle("cand-hl", index === highlightSlot);

          if (state.pencils.has(digit)) {
            mark.textContent = digit;
            mark.style.visibility = "visible";
            applyCandidateMarks(mark, state, digit);

            // 3. UPDATED: Candidate Colors (Support for Multiple Colors via CSS text clip)
            const pColor = state.pencilColors.get(digit);

            const isMultiCand = Array.isArray(pColor);
            if (mark.dataset.wasMulti === "true" && !isMultiCand) {
              mark.style.transition = "none";
              // Restore the CSS transition after the browser paints the single color
              requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                  mark.style.transition = "";
                });
              });
            }
            mark.dataset.wasMulti = isMultiCand ? "true" : "false";

            applyPencilMarkColor(mark, pColor);

            mark.dataset.currentColor = Array.isArray(pColor)
              ? JSON.stringify(pColor)
              : pColor;
          } else {
            mark.style.visibility = "hidden";
            mark.textContent = "";
            applyCandidateMarks(mark, state, digit);
            mark.style.color = "";
            mark.style.backgroundImage = "none";
            mark.style.webkitBackgroundClip = "initial";
            mark.style.webkitTextFillColor = "initial";
          }
        });
      } else {
        if (pencilGrid) pencilGrid.style.display = "none";
      }
    }
  });

  validateBoard();
}

// Paints the circle / slash markers a candidate carries (nothing if it has none).
function applyCandidateMarks(mark, state, digit) {
  const circleColor = state.pencils.has(digit)
    ? state.candCircles.get(digit)
    : null;
  const slashColor = state.pencils.has(digit)
    ? state.candSlashes.get(digit)
    : null;

  mark.classList.toggle("cand-circle", !!circleColor);
  mark.classList.toggle("cand-slash", !!slashColor);
  mark.querySelectorAll("svg").forEach((svg) => svg.remove());

  if (Array.isArray(circleColor)) {
    mark.style.setProperty("--cand-circle-color", "transparent");
    mark.appendChild(buildMultiColorCircle(circleColor));
  } else if (circleColor) {
    mark.style.setProperty("--cand-circle-color", circleColor);
  } else mark.style.removeProperty("--cand-circle-color");

  if (Array.isArray(slashColor)) {
    mark.style.setProperty("--cand-slash-color", "transparent");
    mark.appendChild(buildMultiColorSlash(slashColor));
  } else if (slashColor) {
    mark.style.setProperty("--cand-slash-color", slashColor);
  } else mark.style.removeProperty("--cand-slash-color");
}

function buildMultiColorCircle(colors) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute(
    "class",
    "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(88%-0.15625rem)] aspect-square overflow-visible pointer-events-none [.tlg-active_&]:hidden",
  );
  const n = colors.length;
  colors.forEach((color, i) => {
    const arc = document.createElementNS(svg.namespaceURI, "circle");
    arc.setAttribute("cx", "50%");
    arc.setAttribute("cy", "50%");
    arc.setAttribute("r", "50%");
    arc.setAttribute("fill", "none");
    arc.setAttribute("stroke", color);
    arc.setAttribute("pathLength", n);
    arc.setAttribute("stroke-dasharray", `1 ${n - 1}`);
    arc.setAttribute("stroke-dashoffset", -(n / 2 + i));
    arc.style.strokeWidth = "0.15625rem";
    svg.appendChild(arc);
  });
  return svg;
}

function buildMultiColorSlash(colors) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute(
    "class",
    "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[88%] aspect-square overflow-hidden pointer-events-none [.tlg-active_&]:hidden [.cand-highlighted_.cand-hl>&]:[filter:drop-shadow(0_0_1px_var(--cand-hl-ink))_drop-shadow(0_0_1px_var(--cand-hl-ink))]",
  );
  const n = colors.length;
  colors.forEach((color, i) => {
    const y1 = (100 * i) / n;
    const y2 = (100 * (i + 1)) / n;
    for (const [x1, x2] of [
      [y1, y2],
      [100 - y1, 100 - y2],
    ]) {
      const line = document.createElementNS(svg.namespaceURI, "line");
      line.setAttribute("x1", `${x1}%`);
      line.setAttribute("y1", `${y1}%`);
      line.setAttribute("x2", `${x2}%`);
      line.setAttribute("y2", `${y2}%`);
      line.setAttribute("stroke", color);
      line.style.strokeWidth = "0.15rem";
      svg.appendChild(line);
    }
  });
  return svg;
}

function pruneInvalidLines() {
  drawnLines = drawnLines.filter((line) => {
    const cell1 = boardState[line.r1][line.c1];
    const cell2 = boardState[line.r2][line.c2];

    // A candidate line endpoint is valid ONLY IF:
    // 1. The cell is empty (value === 0)
    // 2. The specific pencil mark (candidate) exists in the cell's set
    const startExists = cell1.value === 0 && cell1.pencils.has(line.n1);
    const endExists = cell2.value === 0 && cell2.pencils.has(line.n2);

    return startExists && endExists;
  });
}

function getLineSignature(line) {
  return [
    line.r1,
    line.c1,
    line.n1,
    line.r2,
    line.c2,
    line.n2,
    line.color,
    line.style,
  ].join("|");
}

function ensureDrawingGroups(svg) {
  let staticGroup = document.getElementById("static-lines-group");
  let previewGroup = document.getElementById("preview-lines-group");

  if (!staticGroup) {
    staticGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    staticGroup.id = "static-lines-group";
    svg.insertBefore(staticGroup, previewGroup || null);
  }

  if (!previewGroup) {
    previewGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    previewGroup.id = "preview-lines-group";
    svg.appendChild(previewGroup);
  }

  return { staticGroup, previewGroup };
}

function createLineElement(line) {
  const { r1, c1, n1, r2, c2, n2, color, style } = line;
  const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
  group.classList.add("draw-line-entry");
  const start = getCandidateCenter(r1, c1, n1);
  const end = getCandidateCenter(r2, c2, n2);

  const radiusVal = style === "solid" ? 1.6 : 1.2;
  let x1 = start.x;
  let y1 = start.y;
  let x2 = end.x;
  let y2 = end.y;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);

  if (len > radiusVal * 2) {
    const offX = (dx / len) * radiusVal;
    const offY = (dy / len) * radiusVal;
    x1 += offX;
    y1 += offY;
    x2 -= offX;
    y2 -= offY;
  }

  const path = document.createElementNS("http://www.w3.org/2000/svg", "line");
  path.setAttribute("x1", `${x1}%`);
  path.setAttribute("y1", `${y1}%`);
  path.setAttribute("x2", `${x2}%`);
  path.setAttribute("y2", `${y2}%`);
  path.setAttribute("stroke", color);
  path.classList.add("draw-line", style);
  group.appendChild(path);

  const drawEndpoint = (cx, cy) => {
    const circle = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "circle",
    );
    circle.setAttribute("cx", `${cx}%`);
    circle.setAttribute("cy", `${cy}%`);
    circle.setAttribute("r", `${radiusVal}%`);
    circle.setAttribute("fill", color);
    circle.setAttribute("class", "draw-endpoint");
    group.appendChild(circle);
  };

  drawEndpoint(start.x, start.y);
  drawEndpoint(end.x, end.y);
  return group;
}

function renderLines() {
  const svg = document.getElementById("drawing-layer");
  if (!svg) return;
  const { staticGroup } = ensureDrawingGroups(svg);
  if (!getBoardGeometry()) return;
  const nextSignatures = drawnLines.map(getLineSignature);

  drawnLines.forEach((line, index) => {
    if (
      nextSignatures[index] === renderedLineSignatures[index] &&
      staticGroup.children[index]
    ) {
      return;
    }

    const lineElement = createLineElement(line);
    const currentElement = staticGroup.children[index];
    if (currentElement) currentElement.replaceWith(lineElement);
    else staticGroup.appendChild(lineElement);
  });

  while (staticGroup.children.length > drawnLines.length) {
    staticGroup.lastElementChild.remove();
  }

  renderedLineSignatures = nextSignatures;
}

// Replace these specific lines inside the updatePreview() function
function updatePreview() {
  const svg = document.getElementById("drawing-layer");
  const previewGroup = document.getElementById("preview-lines-group");

  if (!svg || !previewGroup) return;

  if (!drawingState || !drawingState.start) {
    previewGroup.innerHTML = "";
    return;
  }

  const start = drawingState.start;
  const startPos = getCandidateCenter(start.r, start.c, start.n);
  if (!startPos) return;

  // --- UPDATED: Use the style & color saved in drawingState so the preview honors right-clicks ---
  const activeStyle = drawingState.style || drawSubMode;
  const color =
    drawingState.color || selectedColor || lineColorPalette[0] || "black";

  let endX, endY;
  if (drawingState.currentPos) {
    endX = drawingState.currentPos.x;
    endY = drawingState.currentPos.y;
  } else {
    endX = startPos.x;
    endY = startPos.y;
  }

  // --- Calculate Shortened Coordinates for Preview ---
  const radiusVal = activeStyle === "solid" ? 1.6 : 1.2;

  let x1 = startPos.x,
    y1 = startPos.y;
  let x2 = endX,
    y2 = endY;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);

  if (len > radiusVal) {
    x1 += (dx / len) * radiusVal;
    y1 += (dy / len) * radiusVal;

    if (len > radiusVal * 2) {
      x2 -= (dx / len) * radiusVal;
      y2 -= (dy / len) * radiusVal;
    }
  }

  let line = document.getElementById("preview-line-el");
  let circle = document.getElementById("preview-circle-el");

  if (!line) {
    line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.id = "preview-line-el";
    previewGroup.appendChild(line);

    circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.id = "preview-circle-el";
    previewGroup.appendChild(circle);
  }

  // 1. Update Line (Updated to use activeStyle)
  line.setAttribute("x1", `${x1}%`);
  line.setAttribute("y1", `${y1}%`);
  line.setAttribute("x2", `${x2}%`);
  line.setAttribute("y2", `${y2}%`);
  line.setAttribute("stroke", color);
  line.setAttribute("class", `draw-line ${activeStyle}`);

  // 2. Update Start Circle
  circle.setAttribute("cx", `${startPos.x}%`);
  circle.setAttribute("cy", `${startPos.y}%`);
  circle.setAttribute("r", `${radiusVal}%`);
  circle.setAttribute("fill", color);

  circle.setAttribute("class", "draw-endpoint");
}

// --- Custom Tooltip Logic ---
const tooltipEl = document.getElementById("custom-tooltip");
let tooltipHideTimeout = null;
let activeTooltipElement = null;

function showTooltip(targetElement) {
  if (targetElement.tooltipInstance) {
    targetElement.tooltipInstance.remove();
    targetElement.tooltipInstance = null;
  }

  let tooltipText = targetElement.dataset.tooltip;
  if (!tooltipText) return;

  // Conditionally remove ALL parenthetical phrases on mobile
  const isMobile = isTouchDevice();
  if (isMobile) {
    // This regex now globally removes any parenthetical phrase from the string
    tooltipText = tooltipText.replace(/\s*\([^)]+\)/g, "").trim();
  }

  // 1. Create a new tooltip element
  const tooltipEl = document.createElement("div");
  tooltipEl.className = "custom-tooltip";
  tooltipEl.textContent = tooltipText; // Use the potentially modified text

  // 2. Store it on the target element for later reference
  targetElement.tooltipInstance = tooltipEl;
  document.body.appendChild(tooltipEl);

  // --- Positioning Logic ---
  const targetRect = targetElement.getBoundingClientRect();
  const tooltipRect = tooltipEl.getBoundingClientRect();

  // Define which elements should have their tooltips appear below the button (on smaller screens)
  const elementsForBottomTooltip = [
    "mode-toggle-btn",
    "difficulty-lamp",
    "vague-hint-btn",
  ];
  // Check for both the color and draw buttons via their data attributes
  const isModeButton =
    targetElement.dataset.mode === "color" ||
    targetElement.dataset.mode === "draw";

  let top;
  let left = targetRect.left + targetRect.width / 2 - tooltipRect.width / 2;

  // Position the tooltip below the button for grid-adjacent elements ONLY IF screen width < 880px
  if (
    (elementsForBottomTooltip.includes(targetElement.id) || isModeButton) &&
    window.innerWidth < 880
  ) {
    // Position BELOW the button
    top = targetRect.bottom + 8; // 8px gap
  } else {
    // Default position: ABOVE the element (applies to desktop >= 880px or non-grid buttons)
    top = targetRect.top - tooltipRect.height - 8; // 8px gap
  }
  // Boundary checks
  // If positioning it 'above' pushes it off-screen, flip it to 'below'
  if (top < 8) {
    top = targetRect.bottom + 8;
  }
  // If positioning it 'below' pushes it off-screen, flip it back to 'above'
  if (top + tooltipRect.height > window.innerHeight - 8) {
    top = targetRect.top - tooltipRect.height - 8;
  }
  if (left < 8) {
    left = 8;
  }
  if (left + tooltipRect.width > window.innerWidth - 8) {
    left = window.innerWidth - tooltipRect.width - 8;
  }

  tooltipEl.style.top = `${top}px`;
  tooltipEl.style.left = `${left}px`;

  // 3. Use requestAnimationFrame to trigger the fade-in transition
  requestAnimationFrame(() => {
    tooltipEl.classList.add("visible");
  });
}

function hideTooltip(targetElement) {
  const tooltipEl = targetElement.tooltipInstance;
  if (!tooltipEl) return;

  // 1. Trigger the fade-out transition
  tooltipEl.classList.remove("visible");

  // 2. Listen for the transition to end, then remove the element
  tooltipEl.addEventListener(
    "transitionend",
    () => {
      tooltipEl.remove();
    },
    { once: true },
  ); // Important: 'once' cleans up the listener automatically

  // 3. Clear the reference
  targetElement.tooltipInstance = null;
}

function attachTooltipEvents(element) {
  const isMobile = isTouchDevice();

  if (isMobile) {
    // --- Mobile Touch Behavior (REVISED) ---
    element.addEventListener("click", (e) => {
      e.stopPropagation(); // Prevents the global click listener from firing right away

      // If a tooltip is already shown for this exact element, do nothing.
      // This makes it "sticky" instead of toggling off.
      if (activeTooltipElement === element) {
        return;
      }

      // If a different tooltip is open, hide it.
      if (activeTooltipElement) {
        hideTooltip(activeTooltipElement);
      }

      // Show the new tooltip and track it as the active one.
      showTooltip(element);
      activeTooltipElement = element;
    });
  } else {
    // --- Desktop Hover Behavior (Unchanged) ---
    element.addEventListener("mouseenter", () => showTooltip(element));
    element.addEventListener("mouseleave", () => hideTooltip(element));
  }
}

/**
 * Update lamp UI and optionally record timestamp progression.
 * @param {string} color - lamp color
 * @param {object} opts - options
 * opts.record (boolean) - whether to run timestamp bookkeeping (default true).
 * opts.level (number|null) - the exact difficulty level evaluated (optional).
 */
function updateLamp(color, { record = true, level = null } = {}) {
  if (!difficultyLamp) return;

  const allColors = [
    "white",
    "green",
    "yellow",
    "orange",
    "red",
    "violet",
    "blue",
    "gray",
    "black",
    "magenta",
  ];

  // Always update visual state so undos/redos show correct lamp
  currentLampColor = color;
  if (level !== null) currentLampLevel = level;
  difficultyLamp.classList.remove(...allColors.map((c) => `lamp-${c}`));
  difficultyLamp.classList.add(`lamp-${color}`);

  // Visual-only states that must never touch timestamp logic
  if (color === "black") {
    difficultyLamp.dataset.tooltip = hasUsedAutoPencil
      ? t("ui_incorrect_progress_error")
      : t("ui_auto_pencil_required_error");
    return;
  }

  // --- Tooltip Generation Logic ---
  const baseLabels = {
    white: t("ui_easy"),
    green: t("ui_medium"),
    yellow: t("ui_hard"),
    orange: t("ui_unfair"),
    red: t("ui_extreme"),
    violet: t("ui_msg_52_2"),
    blue: t("ui_nightmare"),
    magenta: t("ui_unmeasured"),
    gray: t("ui_invalid"),
  };

  const defaultRanges = {
    white: t("ui_level_0"),
    green: t("ui_level_1_2"),
    yellow: t("ui_level_3_5"),
    orange: t("ui_level_6"),
    red: t("ui_level_7_8"),
    violet: t("ui_level_9_10"),
    blue: t("ui_level_11"),
    magenta: t("ui_msg_62_2"),
    gray: t("ui_non_unique_puzzle_error"),
  };

  let tooltipText = t("ui_difficulty_tooltip");

  if (baseLabels[color]) {
    const label = baseLabels[color];
    let desc = defaultRanges[color] || "";

    // If a specific level is provided (and it's a solved state color), use it
    if (level !== null && color !== "gray") {
      const isCustom = hasCustomPreferences();
      desc = isCustom
        ? t("ui_custom_difficulty_level", level)
        : t("ui_difficulty_level_value", level);
    }

    tooltipText = `${label}: ${desc}`;
  }

  if (isTouchDevice() && currentLang === "en") {
    tooltipText = tooltipText.replace(t("ui_difficulty_level_term"), "Lv.");
  }

  // if (onlyOneCellTarget && color !== "gray") {
  //   tooltipText += ` — ${t("ui_only_one_cell_lamp")}`;
  // }

  difficultyLamp.dataset.tooltip = tooltipText;

  // If caller asked to skip timestamp bookkeeping (undo/redo / restore / loading), return now
  if (!record || isLoadingSavedGame) {
    // CRITICAL FIX: When loading a saved game, we still need to update previousLampColor
    if (isLoadingSavedGame && !["black", "gray"].includes(color)) {
      lastValidLampColor = color;
      previousLampColor = color;
    }
    return;
  }

  // -------------------------
  // Timestamp bookkeeping (record === true AND not loading)
  // -------------------------
  const colorHierarchy = {
    gray: 9,
    magenta: 8,
    violet: 7,
    blue: 7.5,
    red: 6,
    orange: 5,
    yellow: 4,
    green: 3,
    white: 2,
  };

  const previousRank = colorHierarchy[previousLampColor] || 9;
  const currentRank = colorHierarchy[color] || 9;

  // If difficulty *decreased* (e.g., red -> orange -> ... -> white)
  if (currentRank < previousRank) {
    const colorsToSet = Object.keys(colorHierarchy).filter(
      (key) =>
        colorHierarchy[key] < previousRank &&
        colorHierarchy[key] >= currentRank,
    );
    colorsToSet.forEach((colorName) => {
      // Overwrite with the latest time for authoritative final run
      lampTimestamps[colorName] = currentElapsedTime;
    });
  }
  // If difficulty increased (e.g., white -> green) clear timestamps lower than new rank.
  else if (currentRank > previousRank) {
    const colorsToReset = Object.keys(colorHierarchy).filter(
      (key) => colorHierarchy[key] < currentRank,
    );
    colorsToReset.forEach((colorName) => {
      if (lampTimestamps[colorName]) {
        delete lampTimestamps[colorName];
      }
    });
  }

  // commit previous color after bookkeeping
  if (!["black", "gray"].includes(color)) {
    lastValidLampColor = color;
  }
  previousLampColor = color;
}

/**
 * Checks completion of the active goal, preserving all original solutions
 * when only the forced cell needs to be solved.
 * @returns {boolean} True if the puzzle's goal is complete.
 */
function isBoardIdenticalToSolution() {
  if (onlyOneCellTarget) {
    const values = boardState.map((row) => row.map((cell) => cell.value));
    return (
      isPuzzleGoalReached(values) &&
      getPuzzleValidation(initialPuzzleString).isProgressValid(
        values,
        getEvaluationPencils(boardState),
      )
    );
  }
  // If there's no solution board available (e.g., for an invalid puzzle), it can't be solved.
  if (!solutionBoard) {
    return false;
  }

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      // If any cell in the current state doesn't match the solution, return false immediately.
      if (boardState[r][c].value !== solutionBoard[r][c]) {
        return false;
      }
    }
  }

  // If all cells match, the board is correctly solved.
  return true;
}
// --- Event Handlers and Listeners ---

function setupEventListeners() {
  initTheme();
  initInstallPrompt();
  updateColorPalettes();

  gridContainer.style.userSelect = "none";
  gridContainer.addEventListener("dragstart", (e) => e.preventDefault());

  loadDisplayModePreference();
  loadHighlightModePreference();
  loadExperimentalModePreference();
  loadLabDrawingModePreference();
  loadAutoSingleModePreference();
  loadDiscordGridPreference();
  loadSolverLogicPreferences();

  window.addEventListener("pagehide", flushScheduledPuzzleProgress);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      flushScheduledPuzzleProgress();
    }
  });

  // ========================================================================
  // EVENT DELEGATION FOR SUDOKU GRID (Click, Right-Click, Hover)
  // ========================================================================

  // --- 1. HOVER IN (Mouseover) ---
  gridContainer.addEventListener("mouseover", (e) => {
    if (isSolverMode) return;
    if (Date.now() - (window.lastTouchTime || 0) < 500) return; // Ignore ghost hovers
    if (!window.matchMedia("(hover: hover)").matches) return; // Desktop only

    const cell = e.target.closest(".sudoku-cell");
    if (!cell) return;

    const mark = e.target.closest(".pencil-mark");
    currentlyHoveredElement = mark || cell;

    if (currentMode === "color" && selectedColor) {
      const row = parseInt(cell.dataset.row);
      const col = parseInt(cell.dataset.col);
      const cellState = boardState[row][col];

      if (
        coloringSubMode === "cell" &&
        !cell.classList.contains("suppress-hover")
      ) {
        if (Array.isArray(cellState.cellColor)) {
          // Multi-colored: Apply solid gradient hack to prevent flashing
          cell.style.backgroundImage = `linear-gradient(${selectedColor}, ${selectedColor})`;
        } else {
          // Single or Empty: Use standard property to preserve CSS transitions
          cell.style.backgroundImage = "none";
          cell.style.backgroundColor = selectedColor;
        }
      } else if (
        coloringSubMode === "candidate" &&
        mark &&
        mark.style.visibility !== "hidden" &&
        !mark.classList.contains("suppress-hover")
      ) {
        const num = parseInt(mark.dataset.num);
        const pColor = cellState.pencilColors.get(num);

        if (mark.classList.contains("cand-hl")) {
          applyCandidateHighlightColor(mark.parentElement, selectedColor);
        } else if (Array.isArray(pColor)) {
          // Multi-colored: Apply solid gradient hack
          mark.style.backgroundImage = `linear-gradient(${selectedColor}, ${selectedColor})`;
        } else {
          // Single or Empty: Use standard color to preserve CSS transitions
          mark.style.color = selectedColor;
        }
      }
    }
  });

  // --- 2. HOVER OUT (Mouseout) ---
  gridContainer.addEventListener("mouseout", (e) => {
    if (isSolverMode) return;
    if (Date.now() - (window.lastTouchTime || 0) < 500) return;

    const cell = e.target.closest(".sudoku-cell");
    if (!cell) return;

    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);
    const cellState = boardState[row][col];
    const mark = e.target.closest(".pencil-mark");

    currentlyHoveredElement = null;

    // Remove suppression flags when mouse leaves
    if (mark) mark.classList.remove("suppress-hover");
    cell.classList.remove("suppress-hover");

    // Restore accurate colors from board state
    if (currentMode === "color") {
      if (coloringSubMode === "cell") {
        if (Array.isArray(cellState.cellColor)) {
          // Use shorthand 'background' to overwrite the separated image/color we set on hover
          cell.style.background = getGradientBackground(cellState.cellColor);
        } else {
          cell.style.background = cellState.cellColor || "";
        }
      }
      if (mark && mark.dataset.num) {
        const num = parseInt(mark.dataset.num);
        // Restore gradient or solid from the board state
        applyPencilMarkColor(mark, cellState.pencilColors.get(num));
        if (mark.classList.contains("cand-hl")) {
          applyCandidateHighlightColor(
            mark.parentElement,
            cellState.pencilColors.get(num),
          );
        }
      }
    }
  });

  // --- 3. LEFT CLICK / TAP ---
  gridContainer.addEventListener("click", (e) => {
    if (TLG.isActive()) {
      TLG.handleGridEvent(e);
      return;
    }
    if (isSolverMode) return;

    const mark = e.target.closest(".pencil-mark");
    const cell = e.target.closest(".sudoku-cell");

    if (!cell) return;

    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);
    const cellState = boardState[row][col];

    // Sub-case A: Clicked a valid Pencil Mark
    if (mark && mark.style.visibility !== "hidden") {
      const i = parseInt(mark.dataset.num);
      const isCurrentlyMobile = window.innerWidth <= 550;
      const canInteractDirectly =
        currentMode === "draw" ||
        (currentMode === "color"
          ? !isCurrentlyMobile || isLabDrawingMode
          : isExperimentalMode);

      if (!canInteractDirectly) {
        handleCellClick({ target: cell }); // Fallback to cell click
        return;
      }

      e.stopPropagation();

      if (currentMode === "draw") {
        handleDrawClick(row, col, i);
      } else if (currentMode === "color" && isMarkSubMode(coloringSubMode)) {
        toggleCandidateMark(row, col, i);
      } else if (
        currentMode === "color" &&
        coloringSubMode === "candidate" &&
        selectedColor
      ) {
        mark.classList.add("suppress-hover"); // Prevent hover flicker
        const currentColor = cellState.pencilColors.get(i);
        const newColor = toggleColor(currentColor, selectedColor);

        if (newColor === null) cellState.pencilColors.delete(i);
        else cellState.pencilColors.set(i, newColor);

        saveState();
        renderBoard();
      } else if (
        currentMode === "color" &&
        coloringSubMode === "cell" &&
        selectedColor
      ) {
        cell.classList.add("suppress-hover"); // Prevent hover flicker
        cellState.cellColor = toggleColor(cellState.cellColor, selectedColor);
        saveState();
        renderBoard();
      } else if (isExperimentalMode && currentMode === "pencil") {
        if (cellState.pencils.has(i)) {
          if (!timerInterval) startTimer(currentElapsedTime);
          cellState.pencils.delete(i);
          applyAutoSingles();
          saveState();
          onBoardUpdated();
          checkCompletion();
        }
      } else if (isExperimentalMode && currentMode === "concrete") {
        if (cellState.isGiven) return;
        if (!timerInterval) startTimer(currentElapsedTime);
        cellState.value = i;
        cellState.pencils.clear();
        autoEliminatePencils(row, col, i);
        applyAutoSingles();
        saveState();
        onBoardUpdated();
        checkCompletion();
      }
    }
    // Sub-case B: Clicked the Cell body
    else {
      if (
        currentMode === "color" &&
        coloringSubMode === "cell" &&
        selectedColor
      ) {
        cell.classList.add("suppress-hover");
        cellState.cellColor = toggleColor(cellState.cellColor, selectedColor);
        saveState();
        renderBoard();
      } else {
        handleCellClick({ target: cell });
      }
    }
  });

  // --- 4. RIGHT CLICK / LONG PRESS ---
  gridContainer.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    if (TLG.isActive()) {
      TLG.handleGridEvent(e);
      return;
    }
    if (isSolverMode || !(isExperimentalMode || isLabDrawingMode)) return;

    const cell = e.target.closest(".sudoku-cell");
    if (!cell) return;

    const mark = e.target.closest(".pencil-mark");
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);
    const cellState = boardState[row][col];

    // Helper: Get alternate color for right-click painting
    const getAltColor = () => {
      let altColor = null;
      let palette = [];
      if (coloringSubMode === "candidate") {
        altColor = lastUsedColors.color.prevCandidate;
        palette = candidateColorPalette;
      } else if (coloringSubMode === "cell") {
        altColor = lastUsedColors.color.prevCell;
        palette = cellColorPalette;
      }
      if (!altColor || altColor === selectedColor) {
        let currentIndex = palette.indexOf(selectedColor);
        if (currentIndex === -1) currentIndex = 0;
        altColor = palette[(currentIndex + 2) % palette.length];
      }
      return altColor;
    };

    // Sub-case A: Right-clicked a Pencil Mark
    if (mark && mark.style.visibility !== "hidden") {
      e.stopPropagation();
      const i = parseInt(mark.dataset.num);

      if (currentMode === "concrete" && isExperimentalMode) {
        if (cellState.pencils.has(i)) {
          if (!timerInterval) startTimer(currentElapsedTime);
          cellState.pencils.delete(i);
          applyAutoSingles();
          saveState();
          onBoardUpdated();
          checkCompletion();
        }
      } else if (isLabDrawingMode && currentMode === "draw") {
        const dashColor = lastUsedColors.draw.dash || lineColorPalette[0];
        handleDrawClick(row, col, i, "dash", dashColor);
      } else if (
        isLabDrawingMode &&
        currentMode === "color" &&
        coloringSubMode === "cell"
      ) {
        cell.classList.add("suppress-hover");
        const altColor = getAltColor();
        cellState.cellColor = toggleColor(cellState.cellColor, altColor);
        saveState();
        renderBoard();
      } else if (
        isLabDrawingMode &&
        currentMode === "color" &&
        coloringSubMode === "candidate"
      ) {
        mark.classList.add("suppress-hover");
        const altColor = getAltColor();
        const currentColor = cellState.pencilColors.get(i);
        const newColor = toggleColor(currentColor, altColor);

        if (newColor === null) cellState.pencilColors.delete(i);
        else cellState.pencilColors.set(i, newColor);

        saveState();
        renderBoard();
      }
    }
    // Sub-case B: Right-clicked the Cell body
    else {
      if (
        isLabDrawingMode &&
        currentMode === "color" &&
        coloringSubMode === "cell"
      ) {
        cell.classList.add("suppress-hover");
        const altColor = getAltColor();
        cellState.cellColor = toggleColor(cellState.cellColor, altColor);
        saveState();
        renderBoard();
      }
    }
  });

  modeSelector.addEventListener("click", (e) => handleModeChange(e));
  modeSelector.addEventListener("contextmenu", (e) =>
    handleModeChange(e, true),
  );
  TLG.bindPanel();
  numberPad.addEventListener("click", handleNumberPadClick);
  loadBtn.addEventListener("click", () => {
    puzzleSelectionRequestId++;
    loadPuzzle(puzzleStringInput.value);
  });

  // --- Copy Modal Bindings ---
  copyBtn.addEventListener("click", () => {
    hideTooltip(copyBtn);
    if (activeTooltipElement === copyBtn) activeTooltipElement = null;
    copyModal.classList.remove("hidden");
    copyModal.classList.add("flex");
  });

  copyCancelBtn.addEventListener("click", () => {
    copyModal.classList.add("hidden");
    copyModal.classList.remove("flex");
  });

  copyInitialBtn.addEventListener("click", () => {
    if (!initialPuzzleString) {
      showMessage(t("ui_copy_no_puzzle_error"), "red");
    } else {
      copyTextToClipboard(initialPuzzleString, "ui_initial_grid_copied");
    }
    copyModal.classList.add("hidden");
    copyModal.classList.remove("flex");
  });

  copyCurrentBtn.addEventListener("click", () => {
    copyTextToClipboard(generateAsciiGrid(), "ui_current_board_copied");
    copyModal.classList.add("hidden");
    copyModal.classList.remove("flex");
  });

  copyYzfBtn.addEventListener("click", () => {
    copyTextToClipboard(generateLibraryString(), "ui_yzf_copied");
    copyModal.classList.add("hidden");
    copyModal.classList.remove("flex");
  });

  copyImageBtn.addEventListener("click", () => {
    copyGridAsImage(); // Generates the image and handles its own toast notifications
    copyModal.classList.add("hidden");
    copyModal.classList.remove("flex");
  });

  // Copying or cutting a selection out of the ASCII grid yields one unbroken string.
  function copyPuzzleSelectionAsOneLine(event) {
    const start = this.selectionStart;
    const end = this.selectionEnd;
    const selected = this.value.slice(start, end);
    if (!selected || !/^[0-9.\s]+$/.test(selected)) return;
    event.clipboardData.setData("text/plain", selected.replace(/\s/g, ""));
    event.preventDefault();
    if (event.type === "cut") {
      this.setRangeText("", start, end, "end");
      this.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }

  puzzleStringInput.addEventListener("copy", copyPuzzleSelectionAsOneLine);
  puzzleStringInput.addEventListener("cut", copyPuzzleSelectionAsOneLine);

  puzzleStringInput.addEventListener("input", function () {
    // 1. Save the current cursor position
    let cursorPosition = this.selectionStart;

    // 2. Count how many non-whitespace characters are BEFORE the cursor
    let nonSpaceCount = 0;
    for (let i = 0; i < cursorPosition; i++) {
      if (!/\s/.test(this.value[i])) {
        nonSpaceCount++;
      }
    }

    // Replace spaces and instantly convert any typed 0s into periods
    const raw = this.value.replace(/\s/g, "").replace(/0/g, ".");

    if (raw.length > 0 && /^[0-9.]+$/.test(raw)) {
      const formatted = formatPuzzleStringForInput(raw);

      if (this.value !== formatted) {
        this.value = formatted;

        // 3. Find the new cursor position in the formatted string
        let newCursorPosition = 0;
        let currentNonSpaceCount = 0;

        for (let i = 0; i < this.value.length; i++) {
          if (currentNonSpaceCount === nonSpaceCount) {
            newCursorPosition = i;
            break;
          }
          if (!/\s/.test(this.value[i])) {
            currentNonSpaceCount++;
          }
        }

        // If the cursor was exactly at the end of the input string
        if (
          currentNonSpaceCount === nonSpaceCount &&
          newCursorPosition === 0 &&
          nonSpaceCount > 0
        ) {
          newCursorPosition = this.value.length;
        }

        // 4. Restore the cursor to its correct calculated location
        this.setSelectionRange(newCursorPosition, newCursorPosition);
      }
    }

    this.style.height = "auto";
    this.style.height = pxToRootRem(this.scrollHeight);
  });

  solveBtn.addEventListener("click", solve);
  const resetModal = document.getElementById("reset-confirm-modal");
  const resetConfirmBtn = document.getElementById("reset-confirm-btn");
  const resetCancelBtn = document.getElementById("reset-cancel-btn");

  // --- Auto-Pencil Modal Bindings ---
  const autoPencilModal = document.getElementById("autopencil-confirm-modal");
  const autoPencilConfirmBtn = document.getElementById(
    "autopencil-confirm-btn",
  );
  const autoPencilCancelBtn = document.getElementById("autopencil-cancel-btn");

  autoPencilConfirmBtn.addEventListener("click", () => {
    autoPencilModal.classList.add("hidden");
    autoPencilModal.classList.remove("flex");
    autoPencil(true); // Pass true to force the execution
  });

  autoPencilCancelBtn.addEventListener("click", () => {
    autoPencilModal.classList.add("hidden");
    autoPencilModal.classList.remove("flex");
  });

  clearBtn.addEventListener("click", () => {
    hideTooltip(clearBtn);
    if (activeTooltipElement === clearBtn) activeTooltipElement = null;
    resetModal.classList.remove("hidden");
    resetModal.classList.add("flex");
  });

  resetConfirmBtn.addEventListener("click", () => {
    resetModal.classList.add("hidden");
    resetModal.classList.remove("flex");
    clearUserBoard();
    clearAllColors();
    showMessage(t("ui_board_cleared_status"), "gray");
  });

  resetCancelBtn.addEventListener("click", () => {
    resetModal.classList.add("hidden");
    resetModal.classList.remove("flex");
  });
  clearDrawBtn.addEventListener("click", clearAllDrawings);
  clearColorsBtn.addEventListener("click", clearAllColors);
  clearDrawBtn.addEventListener("contextmenu", clearAllAnnotations);
  clearColorsBtn.addEventListener("contextmenu", clearAllAnnotations);
  autoPencilBtn.addEventListener("click", autoPencil);
  undoBtn.addEventListener("click", undo);
  redoBtn.addEventListener("click", redo);
  closeModalBtn.addEventListener("click", () =>
    candidateModal.classList.add("hidden"),
  );
  window.addEventListener("resize", () => {
    updateButtonLabels();
    updateControls(); // Re-render numpad in case the window crosses the 880px boundary
  });
  new ResizeObserver(() => {
    boardGeometry = null;
    invalidateCandidateGeometry();
    renderLines();
    TLG.renderLayer();
  }).observe(gridContainer);
  // --- Preference Modal Binding ---
  prefBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    hideTooltip(prefBtn);
    if (activeTooltipElement === prefBtn) activeTooltipElement = null;
    openPreferencesModal();
  });

  // Allow re-selecting the same level in file-based puzzle modes.
  // If the user clicks the menu, we temporarily clear the selection (visually)
  // so that clicking the SAME number triggers a 'change' event.
  levelSelect.addEventListener("mousedown", () => {
    if (isFilePuzzleMode(dateSelect.value)) {
      levelSelect.dataset.lastVal = levelSelect.value;
      levelSelect.value = "";
    }
  });
  // If user clicks away without selecting, restore the old value
  levelSelect.addEventListener("blur", () => {
    if (isFilePuzzleMode(dateSelect.value) && levelSelect.value === "") {
      levelSelect.value = levelSelect.dataset.lastVal;
    }
  });

  levelSelect.addEventListener("change", findAndLoadSelectedPuzzle);

  dateSelect.addEventListener("change", () => {
    if (dateSelect.value === "custom") {
      puzzleSelectionRequestId++;
      puzzleLoadRequestId++;
      const dateModal = document.getElementById("date-modal");
      const dateInput = document.getElementById("date-input");
      const dateError = document.getElementById("date-error");
      dateModal.classList.remove("hidden");
      dateModal.classList.add("flex");
      dateInput.value = "";
      dateError.textContent = "";
      dateInput.focus();
    } else {
      findAndLoadSelectedPuzzle();
    }
  });

  document.addEventListener("keydown", handleKeyDown);

  const isMobile = isTouchDevice();
  if (!isMobile) {
    modeToggleButton.addEventListener("mouseenter", () => {
      if (currentMode === "concrete") {
        modeToggleButton.textContent = isMobile
          ? t("ui_next_pencil_mode_btn_mobile")
          : t("ui_next_pencil_mode_btn");
      } else if (currentMode === "pencil") {
        modeToggleButton.textContent = isMobile
          ? t("ui_next_number_mode_btn_mobile")
          : t("ui_next_number_mode_btn");
      }
    });
    modeToggleButton.addEventListener("mouseleave", () => {
      updateButtonLabels();
    });

    colorButton.addEventListener("mouseenter", () => {
      if (currentMode === "color") {
        colorButton.textContent = t(NEXT_COLOR_SUBMODE_LABEL[coloringSubMode]);
      }
    });
    colorButton.addEventListener("mouseleave", () => {
      updateButtonLabels();
    });

    drawButton.addEventListener("mouseenter", () => {
      if (currentMode === "draw") {
        if (drawSubMode === "solid") {
          drawButton.textContent = t("ui_next_draw_dash_mode_btn");
        } else {
          drawButton.textContent = t("ui_next_draw_solid_mode_btn");
        }
      }
    });
    drawButton.addEventListener("mouseleave", () => {
      updateButtonLabels();
    });
  }

  const dateModal = document.getElementById("date-modal");
  const dateInput = document.getElementById("date-input");
  const dateError = document.getElementById("date-error");
  const dateSubmitBtn = document.getElementById("date-submit-btn");
  const dateCancelBtn = document.getElementById("date-cancel-btn");
  dateInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      dateModal.classList.add("hidden");
      dateModal.classList.remove("flex");
      dateSelect.value = dateSelect.querySelector("option").value;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      dateSubmitBtn.click();
    }
    if (e.key === "Backspace") {
      const pos = dateInput.selectionStart;
      if (pos && (pos === 5 || pos === 8)) {
        dateInput.setSelectionRange(pos - 1, pos - 1);
      }
    }
  });
  dateInput.addEventListener("input", () => {
    let val = dateInput.value.replace(/\D/g, "");
    if (val.length > 8) val = val.slice(0, 8);
    let formatted = "";
    if (val.length > 0) formatted = val.slice(0, 4);
    if (val.length > 4) formatted += "-" + val.slice(4, 6);
    if (val.length > 6) formatted += "-" + val.slice(6, 8);
    dateInput.value = formatted;
  });
  dateSubmitBtn.addEventListener("click", () => {
    const rawValue = dateInput.value.replace(/\D/g, "");
    if (!isValidDate(rawValue)) {
      dateError.textContent =
        "Please enter a valid calendar date (YYYY-MM-DD).";
      return;
    }
    const dateNum = parseInt(rawValue, 10);
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60 * 1000;
    const kstOffset = 9 * 60 * 60 * 1000;
    const today = new Date(utc + kstOffset);
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const todayNum = parseInt(`${yyyy}${mm}${dd}`);
    const todayStr = `${yyyy}-${mm}-${dd}`;
    if (dateNum < minDateNum || dateNum > todayNum) {
      dateError.textContent = t("ui_date_range_error", todayStr);
      return;
    }
    let customOption = [...dateSelect.options].find(
      (opt) => opt.value === rawValue,
    );
    if (!customOption) {
      customOption = document.createElement("option");
      customOption.value = rawValue;
      customOption.textContent = `${rawValue.slice(0, 4)}-${rawValue.slice(
        4,
        6,
      )}-${rawValue.slice(6, 8)}`;
      dateSelect.appendChild(customOption);
    }
    dateSelect.value = rawValue;
    dateModal.classList.add("hidden");
    dateModal.classList.remove("flex");
    findAndLoadSelectedPuzzle();
  });
  dateCancelBtn.addEventListener("click", () => {
    dateModal.classList.add("hidden");
    dateModal.classList.remove("flex");
    dateSelect.value = dateSelect.querySelector("option").value;
  });
  // 1. Select the new modal elements
  const hintModal = document.getElementById("hint-confirm-modal");
  const hintConfirmBtn = document.getElementById("hint-confirm-btn");
  const hintCancelBtn = document.getElementById("hint-cancel-btn");

  // 2. Define the core hint logic (extracted from the original click handler)
  const executeHint = () => {
    if (vagueHintMessage) {
      hadUsedHint = true;
      savePuzzleProgress();
      hintClickCount++;

      let message = "";
      let color = "green";

      if (!currentHintData || !currentHintData.hint) {
        message = t("ui_vague_hint_title", vagueHintMessage);
      } else {
        const h = currentHintData.hint;

        if (hintClickCount === 1) {
          message = t("ui_vague_hint_title", h.name);
        } else if (hintClickCount === 2) {
          message = t("ui_hint_title", h.name, h.mainInfo || "");
        } else {
          // --- BEGIN VISUAL HINT LOGIC ---
          drawnLines = [];
          drawingState = null;
          clearAllColors();
          renderLines();
          if (techniques._applyResultVisuals(currentHintData)) {
            renderBoard();
            renderLines();
          }
          // --- END VISUAL HINT LOGIC ---

          const actionStr = formatResultAction(currentHintData);
          message = `${h.name}: ${h.detail || ""} => ${actionStr}`;
          color = "blue";
          hintClickCount = 0;
        }
      }
      showMessage(message, color === "blue" ? "blue" : "green");
    } else {
      showMessage(t("ui_vague_hint_not_found"), "orange");
    }
  };

  // 3. Update the main button listener
  vagueHintBtn.addEventListener("click", (e) => {
    hideTooltip(vagueHintBtn);
    if (activeTooltipElement === vagueHintBtn) activeTooltipElement = null;
    // A. Validation Checks (Keep these before the modal)
    if (isBoardIdenticalToSolution()) {
      showMessage(t("ui_puzzle_already_solved"), "green");
      return;
    }
    if (countEmptyCells() <= 3) {
      showMessage(t("ui_trivial_state_hint_disabled"), "orange");
      return;
    }

    if (currentLampColor === "gray") {
      showMessage(t("ui_invalid_puzzle_hint_unavailable"), "red");
      return;
    } else if (currentLampColor === "black") {
      showMessage(t("ui_wrong_progress_hint_unavailable"), "red");
      return;
    }
    if (!vagueHintMessage) {
      showMessage(t("ui_vague_hint_not_found"), "orange");
      return;
    }

    // B. Modal Logic
    if (!hadUsedHint) {
      // If first time, show confirmation
      hintModal.classList.remove("hidden");
      hintModal.classList.add("flex");
    } else {
      // If already used, execute immediately
      executeHint();
    }
  });

  // 4. Add listeners for the new modal buttons
  hintConfirmBtn.addEventListener("click", () => {
    hintModal.classList.add("hidden");
    hintModal.classList.remove("flex");
    executeHint(); // This sets hadUsedHint = true inside the function
  });

  hintCancelBtn.addEventListener("click", () => {
    hintModal.classList.add("hidden");
    hintModal.classList.remove("flex");
    // Do nothing, hadUsedHint remains false
  });
  // --- Share Modal Bindings ---
  const shareStep1 = document.getElementById("share-step-1");
  const shareStep2 = document.getElementById("share-step-2");
  const shareInitialBtn = document.getElementById("share-initial-btn");
  const shareCurrentBtn = document.getElementById("share-current-btn");
  const shareBackBtn = document.getElementById("share-back-btn");
  let shareStateType = "initial"; // Tracks user selection

  shareBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    hideTooltip(shareBtn);
    if (activeTooltipElement === shareBtn) activeTooltipElement = null;
    if (!initialPuzzleString) {
      showMessage(t("ui_share_no_puzzle_error"), "orange");
      return;
    }
    shareStep1.classList.remove("hidden");
    shareStep1.classList.add("flex");
    shareStep2.classList.add("hidden");
    shareStep2.classList.remove("flex");
    document.getElementById("share-modal-desc").textContent = t(
      "ui_share_target_prompt",
    );
    shareModal.classList.remove("hidden");
    shareModal.classList.add("flex");
  });

  shareInitialBtn.addEventListener("click", () => {
    shareStateType = "initial";
    shareStep1.classList.add("hidden");
    shareStep1.classList.remove("flex");
    shareStep2.classList.remove("hidden");
    shareStep2.classList.add("flex");
    document.getElementById("share-modal-desc").textContent = t(
      "ui_share_initial_format_label",
    );
  });

  shareCurrentBtn.addEventListener("click", () => {
    shareStateType = "current";
    shareStep1.classList.add("hidden");
    shareStep1.classList.remove("flex");
    shareStep2.classList.remove("hidden");
    shareStep2.classList.add("flex");
    document.getElementById("share-modal-desc").textContent = t(
      "ui_share_progress_format_label",
    );
  });

  shareBackBtn.addEventListener("click", () => {
    shareStep2.classList.add("hidden");
    shareStep2.classList.remove("flex");
    shareStep1.classList.remove("hidden");
    shareStep1.classList.add("flex");
    document.getElementById("share-modal-desc").textContent = t(
      "ui_share_target_prompt",
    );
  });

  shareCancelBtn.addEventListener("click", () => {
    shareModal.classList.add("hidden");
    shareModal.classList.remove("flex");
  });

  const generateShareLink = (mode) => {
    if (!initialPuzzleString) return;

    const baseUrl = window.location.origin + window.location.pathname;
    let url = baseUrl;

    if (shareStateType === "current") {
      url += `?state=${encodeURIComponent(encodeBoardState())}`;
    } else {
      const stringZeroes = initialPuzzleString.replace(/\./g, "0");
      url += `?puzzle=${stringZeroes}`;
    }

    if (mode === "solver") {
      url += "&mode=solver";
    }

    navigator.clipboard
      .writeText(url)
      .then(() => {
        showMessage(
          t(
            "ui_link_copied_status",
            mode === "solver"
              ? currentLang === "ko"
                ? "솔버"
                : "Solver"
              : currentLang === "ko"
                ? "플레이"
                : "Playing",
          ),
          "green",
        );
      })
      .catch((err) => {
        console.error("Copy failed:", err);
        showMessage(t("ui_link_copy_error"), "red");
      });

    shareModal.classList.add("hidden");
    shareModal.classList.remove("flex");
  };

  sharePlayingBtn.addEventListener("click", () => generateShareLink("playing"));
  shareSolverBtn.addEventListener("click", () => generateShareLink("solver"));

  document.querySelectorAll("[data-tooltip]").forEach(attachTooltipEvents);
  attachTooltipEvents(vagueHintBtn);
  attachTooltipEvents(shareBtn);
  attachTooltipEvents(prefBtn);
  document.addEventListener("click", () => {
    if (activeTooltipElement) {
      hideTooltip(activeTooltipElement);
      activeTooltipElement = null;
    }
  });
  const sticker = document.getElementById("year-sticker");
  if (sticker) {
    sticker.addEventListener("click", (e) => {
      e.stopPropagation();
      e.preventDefault();
      sticker.classList.add("sticker-falling");
      setTimeout(() => {
        sticker.classList.add("sticker-collapsed");
      }, 1200);
    });
  }
  document.addEventListener("mousemove", (e) => {
    if (currentMode === "draw" && drawingState && drawingState.start) {
      const gridRect = gridContainer.getBoundingClientRect();
      const borderLeft = gridContainer.clientLeft || 0;
      const borderTop = gridContainer.clientTop || 0;
      const innerWidth = gridContainer.clientWidth;
      const innerHeight = gridContainer.clientHeight;
      if (!innerWidth || !innerHeight) return;
      const relativeX = e.clientX - gridRect.left - borderLeft;
      const relativeY = e.clientY - gridRect.top - borderTop;
      const xPct = (relativeX / innerWidth) * 100;
      const yPct = (relativeY / innerHeight) * 100;
      drawingState.currentPos = { x: xPct, y: yPct };
      if (previewAnimationFrameId === null) {
        previewAnimationFrameId = requestAnimationFrame(() => {
          previewAnimationFrameId = null;
          updatePreview();
        });
      }
    }
  });

  // NEW: Solver Navigation Bindings
  document.getElementById("solver-prev-btn").addEventListener("click", () => {
    if (currentSolverStep > 0) {
      renderSolverStep(currentSolverStep - 1);
    } else {
      renderSolverStep(0); // Re-display the first summary message
    }
  });
  document.getElementById("solver-next-btn").addEventListener("click", () => {
    if (currentSolverStep < solverSteps.length - 1) {
      renderSolverStep(currentSolverStep + 1);
    } else {
      renderSolverStep(solverSteps.length - 1); // Re-display the final message
    }
  });
  document
    .getElementById("solver-view-all-btn")
    .addEventListener("click", () => {
      enterViewAllTechniquesMode();
    });

  document
    .getElementById("solver-back-from-all-btn")
    .addEventListener("click", () => {
      exitViewAllTechniquesMode();
    });
  document;

  // NEW: Solver First-Time Modal Bindings
  const solverFirstTimeModal = document.getElementById(
    "solver-first-time-modal",
  );
  const solverFirstTimeConfirmBtn = document.getElementById(
    "solver-first-time-confirm-btn",
  );
  const solverFirstTimeCancelBtn = document.getElementById(
    "solver-first-time-cancel-btn",
  );

  solverFirstTimeConfirmBtn.addEventListener("click", () => {
    solverFirstTimeModal.classList.add("hidden");
    solverFirstTimeModal.classList.remove("flex");
    hadUsedSolver = true;
    hadUsedHint = true; // Set hint flag to true so they lose the "Star"
    proceedToSolverMode();
  });

  solverFirstTimeCancelBtn.addEventListener("click", () => {
    solverFirstTimeModal.classList.add("hidden");
    solverFirstTimeModal.classList.remove("flex");
  });

  // NEW: Solver Modal Bindings
  document.getElementById("solver-cancel-btn").addEventListener("click", () => {
    const modal = document.getElementById("solver-confirm-modal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  });

  document
    .getElementById("solver-current-btn")
    .addEventListener("click", async () => {
      const modal = document.getElementById("solver-confirm-modal");
      modal.classList.add("hidden");
      modal.classList.remove("flex");

      if (lampEvaluationTimeout) clearTimeout(lampEvaluationTimeout);
      const evalId = ++currentEvaluationId;

      showMessage("Evaluating current state...", "blue");
      await evaluateBoardDifficulty({ waitForFrame: false });

      if (currentEvaluationId !== evalId) return;

      enterSolverModeUI();
    });

  document
    .getElementById("solver-beginning-btn")
    .addEventListener("click", async () => {
      const modal = document.getElementById("solver-confirm-modal");
      modal.classList.add("hidden");
      modal.classList.remove("flex");

      const originalState = cloneBoardState(boardState);
      const originalLines = JSON.parse(JSON.stringify(drawnLines));

      const backupLampTimes = JSON.parse(JSON.stringify(lampTimestamps));
      const backupPrevLamp = previousLampColor;
      const backupLastValid = lastValidLampColor;

      const backupHighlightState = highlightState;
      const backupHighlightedDigit = highlightedDigit;

      clearNonGivenCells();

      if (lampEvaluationTimeout) clearTimeout(lampEvaluationTimeout);
      const evalId = ++currentEvaluationId;

      showMessage(t("ui_eval_from_beginning_status"), "blue");
      // Start our own tracked evaluation & await it
      await evaluateBoardDifficulty({ waitForFrame: false });

      if (currentEvaluationId !== evalId) return;

      boardState = originalState;
      drawnLines = originalLines;

      lampTimestamps = backupLampTimes;
      previousLampColor = backupPrevLamp;
      lastValidLampColor = backupLastValid;

      highlightState = backupHighlightState;
      highlightedDigit = backupHighlightedDigit;

      enterSolverModeUI();
    });

  // --- Completion Share Modal Bindings ---
  const compShareModal = document.getElementById("completion-share-modal");
  const compDiscordBtn = document.getElementById("completion-discord-btn");
  const compPlainBtn = document.getElementById("completion-plain-btn");
  const compCancelBtn = document.getElementById("completion-cancel-btn");

  const handleCompletionCopy = (format) => {
    const shareText = generateCompletionText(format);
    navigator.clipboard
      .writeText(shareText)
      .then(() => {
        messageArea.innerHTML = "";
        messageArea.classList.remove(...MESSAGE_COLOR_CLASSES);
        messageArea.classList.add(...MESSAGE_COLORS.green.split(" "));

        const successText = document.createTextNode(
          t(
            "ui_format_copied_status",
            format === "discord"
              ? t("ui_msg_format_discord")
              : t("ui_msg_format_plain"),
          ),
        );
        messageArea.appendChild(successText);

        const copyAgainButton = document.createElement("button");
        copyAgainButton.textContent = t("ui_copy_again_btn");
        copyAgainButton.className = PUZZLE_ACTION_BUTTON_LOOK;
        copyAgainButton.onclick = () => {
          compShareModal.classList.remove("hidden");
          compShareModal.classList.add("flex");
        };
        messageArea.appendChild(copyAgainButton);
      })
      .catch((err) => {
        console.error("Failed to copy text: ", err);
        showMessage(t("ui_copy_text_error"), "red");
      });

    compShareModal.classList.add("hidden");
    compShareModal.classList.remove("flex");
  };

  compDiscordBtn.addEventListener("click", () =>
    handleCompletionCopy("discord"),
  );
  compPlainBtn.addEventListener("click", () => handleCompletionCopy("plain"));
  compCancelBtn.addEventListener("click", () => {
    compShareModal.classList.add("hidden");
    compShareModal.classList.remove("flex");
  });
}

function handleKeyDown(e) {
  const key = e.key;
  const key_lower = e.key.toLowerCase();
  const isCtrlOrCmd = e.ctrlKey || e.metaKey;

  if (isSolverLanguageRefreshInProgress && isSolverMode) {
    e.preventDefault();
    return;
  }

  // --- NEW: MODAL KEYBOARD SHORTCUTS ---
  const hintModal = document.getElementById("hint-confirm-modal");
  const solverFirstModal = document.getElementById("solver-first-time-modal");
  const solverConfModal = document.getElementById("solver-confirm-modal");
  const copyMod = document.getElementById("copy-modal");
  const shareMod = document.getElementById("share-modal");
  const compShareMod = document.getElementById("completion-share-modal");
  const resetMod = document.getElementById("reset-confirm-modal");
  const prefMod = document.getElementById("preferences-modal");
  const installHelpMod = document.getElementById("install-help-modal");
  const autoPencilMod = document.getElementById("autopencil-confirm-modal");

  const isHintOpen = hintModal && !hintModal.classList.contains("hidden");
  const isSolverFirstOpen =
    solverFirstModal && !solverFirstModal.classList.contains("hidden");
  const isSolverConfOpen =
    solverConfModal && !solverConfModal.classList.contains("hidden");
  const isCopyOpen = copyMod && !copyMod.classList.contains("hidden");
  const isShareOpen = shareMod && !shareMod.classList.contains("hidden");
  const isCompShareOpen =
    compShareMod && !compShareMod.classList.contains("hidden");
  const isResetOpen = resetMod && !resetMod.classList.contains("hidden");
  const isPrefOpen = prefMod && !prefMod.classList.contains("hidden");
  const isInstallHelpOpen =
    installHelpMod && !installHelpMod.classList.contains("hidden");
  const isAutoPencilOpen =
    autoPencilMod && !autoPencilMod.classList.contains("hidden");
  const isBatchRatingOpen = window.BatchRating?.isOpen() === true;

  // One predicate for every modal, so the key paths below cannot disagree
  // about whether a modal is open.
  const isAnyModalOpen =
    isHintOpen ||
    isSolverFirstOpen ||
    isSolverConfOpen ||
    isCopyOpen ||
    isShareOpen ||
    isCompShareOpen ||
    isResetOpen ||
    isPrefOpen ||
    isInstallHelpOpen ||
    isAutoPencilOpen ||
    isBatchRatingOpen;

  if (
    document.activeElement.tagName === "INPUT" ||
    document.activeElement.tagName === "TEXTAREA"
  ) {
    return;
  }

  if (!isAnyModalOpen && TLG.handleKey(e)) {
    e.preventDefault();
    return;
  }

  // --- NEW: PREFERENCES SHORTCUT ---
  if (isCtrlOrCmd && key === "," && !isBatchRatingOpen) {
    e.preventDefault();
    openPreferencesModal();
    return;
  }

  if (isSolverMode) {
    if (isViewAllTechniquesMode) {
      if ((key_lower === "b" || key_lower === "q") && !isCtrlOrCmd) {
        e.preventDefault();
        exitViewAllTechniquesMode();
        return;
      }
      if (key_lower === "a" && !isCtrlOrCmd && vatSelectedHint) {
        e.preventDefault();
        applyVatAndReevaluate();
        return;
      }
    } else {
      if (key_lower === "a" && !isCtrlOrCmd) {
        e.preventDefault();
        const vatBtn = document.getElementById("solver-view-all-btn");
        if (
          vatBtn &&
          !vatBtn.disabled &&
          !vatBtn.classList.contains("hidden")
        ) {
          enterViewAllTechniquesMode();
        }
        return;
      }
    }

    if (key_lower === "d" && !isCtrlOrCmd) {
      e.preventDefault();
      toggleTlgMode();
      return;
    }
    if (
      (key_lower === "s" || key_lower === "q" || key === "Escape") &&
      !isCtrlOrCmd
    ) {
      if (key === "Escape" && isViewAllTechniquesMode) {
        e.preventDefault();
        exitViewAllTechniquesMode();
        return;
      }
      e.preventDefault();
      exitSolverMode();
      return;
    }
    if (key === "ArrowLeft") {
      e.preventDefault();
      if (currentSolverStep > 0) {
        renderSolverStep(currentSolverStep - 1);
      } else {
        renderSolverStep(0); // Re-display the first summary message
      }
      return;
    }
    if (key === "ArrowRight") {
      e.preventDefault();
      if (currentSolverStep < solverSteps.length - 1) {
        renderSolverStep(currentSolverStep + 1);
      } else {
        renderSolverStep(solverSteps.length - 1); // Re-display the final message
      }
      return;
    }

    // --- NEW: Handle Ctrl+C / Cmd+C inside Solver/VAT Mode ---
    if (isCtrlOrCmd && key_lower === "c") {
      e.preventDefault();
      copyBoardShortcut(e.shiftKey);
      return;
    }

    // Disable all other shortcuts (except standard browser controls like copy/reload/inspect)
    if (!isCtrlOrCmd || !["c", "v", "r", "i"].includes(key_lower)) {
      e.preventDefault();
    }
    return;
  }

  if (isCtrlOrCmd && key_lower === "c" && !isAnyModalOpen) {
    e.preventDefault();
    copyBoardShortcut(e.shiftKey);
    return;
  }
  if (e.altKey && key_lower === "w") {
    e.preventDefault();
    if (!isClearStoragePending) {
      showMessage(
        "Press <span class='shortcut-highlight'>Alt+W</span> again to clear ALL saved data and the current board.",
        "orange",
      );
      isClearStoragePending = true;
      return;
    }
    // Actions on second press
    removeStored(localStorage, "sudokuSaves");
    removeStored(localStorage, "sudokuExperimentalMode");
    removeStored(localStorage, "sudokuLabDrawingMode");
    removeStored(localStorage, "sudokuAutoSingle");
    removeStored(localStorage, "sudokuDiscordGrid");
    clearUserBoard(); // Clears the current board state
    showMessage("All saved data cleared and board has been reset.", "green");
    isClearStoragePending = false; // Reset flag after completion
    return;
  }
  if (e.altKey && key_lower === "a") {
    e.preventDefault();
    arePencilsHidden = !arePencilsHidden;
    if (arePencilsHidden) {
      let message =
        "Pencil marks hidden. (Press <span class='shortcut-highlight'>Alt+A</span> to make visible)";
      // Force-switch from pencil to number mode if active
      if (currentMode === "pencil") {
        currentMode = "concrete";
        message += t("ui_switched_to_number_mode_action");
      }
      // Force-switch from candidate to cell coloring if active
      if (currentMode === "color" && coloringSubMode !== "cell") {
        coloringSubMode = "cell";
        message += t("ui_switched_to_cell_color_mode_action");
      }
      // Force-disable experimental mode if active
      if (isExperimentalMode || isLabDrawingMode) {
        isExperimentalMode = false;
        isLabDrawingMode = false;
        saveExperimentalModePreference();
        saveLabDrawingModePreference();
        message += t("ui_expt_mode_disabled_action");
      }
      showMessage(message, "gray");
      updateControls();
      updateButtonLabels();
      renderBoard();
    } else {
      showMessage(t("ui_pencil_marks_visible_action"), "gray");
      renderBoard();
    }
    return;
  }
  if (isCtrlOrCmd && key_lower === "z") {
    e.preventDefault();
    undo();
    return;
  }
  if (isCtrlOrCmd && key_lower === "y") {
    e.preventDefault();
    redo();
    return;
  }
  if (isCtrlOrCmd && key_lower === "e") {
    e.preventDefault();
    const solverButton = document.querySelector("#solver-link-container a");
    if (solverButton) {
      solverButton.click();
    }
    return;
  }

  if (isAnyModalOpen) {
    // 0. "Esc" to Escape/Cancel
    if (key === "Escape") {
      e.preventDefault();
      if (isHintOpen) document.getElementById("hint-cancel-btn").click();
      if (isSolverFirstOpen)
        document.getElementById("solver-first-time-cancel-btn").click();
      if (isSolverConfOpen)
        document.getElementById("solver-cancel-btn").click();
      if (isCopyOpen) document.getElementById("copy-cancel-btn").click();
      if (isShareOpen) document.getElementById("share-cancel-btn").click();
      if (isCompShareOpen)
        document.getElementById("completion-cancel-btn").click();
      if (isResetOpen) document.getElementById("reset-cancel-btn").click();
      if (isPrefOpen) document.getElementById("pref-cancel-btn").click();
      if (isInstallHelpOpen)
        document.getElementById("install-help-close-btn").click();
      if (isAutoPencilOpen)
        document.getElementById("autopencil-cancel-btn").click();
      if (isBatchRatingOpen) window.BatchRating.close();
      return;
    }

    // 1. "a" to confirm Auto-Pencil
    if (key_lower === "a" && e.shiftKey && isAutoPencilOpen) {
      e.preventDefault();
      document.getElementById("autopencil-confirm-btn").click();
      return;
    }

    // 2. "v" to confirm Hint
    if (key_lower === "v" && e.shiftKey && isHintOpen) {
      e.preventDefault();
      document.getElementById("hint-confirm-btn").click();
      return;
    }

    // 3. "s" to confirm Solver Mode
    if (key_lower === "s" && e.shiftKey) {
      if (isSolverFirstOpen) {
        e.preventDefault();
        document.getElementById("solver-first-time-confirm-btn").click();
        return;
      }
      if (isSolverConfOpen) {
        e.preventDefault();
        const currentBtn = document.getElementById("solver-current-btn");
        // If "Start from Current State" is available, select it. Otherwise, start from beginning.
        if (currentBtn && currentBtn.style.display !== "none") {
          currentBtn.click();
        } else {
          document.getElementById("solver-beginning-btn").click();
        }
        return;
      }
    }

    if (key_lower === "q" && e.shiftKey && isResetOpen) {
      e.preventDefault();
      document.getElementById("reset-confirm-btn").click();
      return;
    }

    // Block other background game shortcuts while these modals are open.
    return;
  }
  // --- END NEW MODAL KEYBOARD SHORTCUTS ---
  if (key === "Escape" && !candidateModal.classList.contains("hidden")) {
    candidateModal.classList.add("hidden");
    return;
  }
  if (!candidateModal.classList.contains("hidden")) {
    if (key >= "1" && key <= "9") {
      // Check if mode requires a cell selection first
      if (
        (currentMode === "concrete" || currentMode === "pencil") &&
        selectedCell.row === null
      )
        return;

      // Select the button explicitly by its number dataset regardless of visual order
      const numPadButton = numberPad.querySelector(
        `button[data-number="${key}"]`,
      );
      if (numPadButton) numPadButton.click();
    }
    return;
  }
  if (key.startsWith("Arrow")) {
    e.preventDefault();
    let { row, col } = selectedCell;
    if (row === null || col === null) {
      selectedCell = { row: 0, col: 0 };
    } else {
      if (key === "ArrowUp") {
        selectedCell.row = (row - 1 + 9) % 9;
      } else if (key === "ArrowDown") {
        selectedCell.row = (row + 1) % 9;
      } else if (key === "ArrowLeft") {
        selectedCell.col = (col - 1 + 9) % 9;
      } else if (key === "ArrowRight") {
        selectedCell.col = (col + 1) % 9;
      }
    }
    renderBoard();
    return;
  }
  if (key === "Enter") {
    if (selectedCell.row !== null) {
      const cellState = boardState[selectedCell.row][selectedCell.col];
      toggleHighlightForCell(cellState);
      onBoardUpdated(true);
    }
    return;
  }
  if (!isCtrlOrCmd && key === "Shift") {
    highlightedDigit = null;
    highlightState = 0;
    onBoardUpdated(true);
    return;
  }
  if (key === "Delete" || key === "Backspace") {
    e.preventDefault();
    if (selectedCell.row !== null) {
      const { row, col } = selectedCell;
      const cellState = boardState[row][col];
      if (
        !cellState.isGiven &&
        (cellState.value !== 0 || cellState.pencils.size > 0)
      ) {
        cellState.value = 0;
        cellState.pencils.clear();
        applyAutoSingles();
        saveState();
        onBoardUpdated();
      }
    }
    return;
  }
  if (key_lower === "z") {
    modeToggleButton.click();
    return;
  }
  if (key_lower === "x") {
    const drawBtn = modeSelector.querySelector('[data-mode="draw"]');
    if (drawBtn) drawBtn.click();
    return;
  }
  if (key_lower === "c") {
    colorButton.click();
    return;
  }
  if (key_lower === "d" && !isCtrlOrCmd) {
    toggleTlgMode();
    return;
  }
  if (key_lower === "v" && !isCtrlOrCmd) {
    vagueHintBtn.click();
    return;
  }
  if (key_lower === "a" && !isCtrlOrCmd && !e.altKey) {
    autoPencilBtn.click();
    return;
  }
  if (key_lower === "s" && !isCtrlOrCmd) {
    const toggleBtn = document.getElementById("toggle-solver-mode-btn");
    if (toggleBtn) toggleBtn.click();
    return;
  }
  if (key_lower === "e" && !isCtrlOrCmd) {
    clearColorsBtn.click();
    return;
  }
  if (key_lower === "q") {
    clearBtn.click();
    return;
  }
  if (key_lower === "w" && !e.altKey) {
    clearDrawBtn.click();
    return;
  }
  if (key === "0") {
    if (highlightState !== 2) {
      highlightedDigit = null;
      highlightState = 2;
    } else {
      // Toggle off if it was already active
      highlightedDigit = null;
      highlightState = 0;
    }
    renderBoard();
  }
  if (key >= "1" && key <= "9") {
    if (currentMode === "color" || currentMode === "draw") {
      const colorButtons = numberPad.querySelectorAll("button");
      const colorIndex = parseInt(key) - 1;
      if (colorButtons[colorIndex]) {
        colorButtons[colorIndex].click();
      }
    } else if (currentMode === "concrete" || currentMode === "pencil") {
      if (selectedCell.row === null) return;
      const numPadButton = numberPad.querySelector(
        `button[data-number="${key}"]`,
      );
      if (numPadButton) {
        numPadButton.click();
      }
    }
  }
}

function toggleCandidateMark(row, col, num) {
  if (!selectedColor) return;
  const cellState = boardState[row][col];
  if (cellState.value !== 0 || !cellState.pencils.has(num)) return;

  const marks =
    coloringSubMode === "circle"
      ? cellState.candCircles
      : cellState.candSlashes;
  const newColor = toggleColor(marks.get(num), selectedColor);
  if (newColor === null) marks.delete(num);
  else marks.set(num, newColor);

  saveState();
  renderBoard();
}

function handleCellClick(e) {
  if (isSolverMode) return;
  const cell = e.target.closest(".sudoku-cell");
  if (!cell) return;
  selectedCell.row = parseInt(cell.dataset.row);
  selectedCell.col = parseInt(cell.dataset.col);
  const cellState = boardState[selectedCell.row][selectedCell.col];
  const isMobile = window.innerWidth <= 550;
  let needsRenderOnly = false;
  if (currentMode === "color") {
    if (coloringSubMode === "cell" && selectedColor) {
      cellState.cellColor = toggleColor(cellState.cellColor, selectedColor);
      saveState();
      needsRenderOnly = true;
    } else if (coloringSubMode !== "cell") {
      if (cellState.value !== 0) {
        // Cell is concrete (has a value), apply highlighting logic
        if (highlightedDigit !== cellState.value) {
          highlightedDigit = cellState.value;
          highlightState = 1;
        } else {
          highlightedDigit = null;
          highlightState = 0;
        }
      } else if (
        coloringSubMode === "candidate" ||
        isMarkSubMode(coloringSubMode)
      ) {
        // On mobile with drawing controls off, candidate annotation uses a
        // popup so circle/cross matches the existing candidate-color flow.
        if (isMobile && !isLabDrawingMode) {
          showCandidatePopup(selectedCell.row, selectedCell.col);
        }
      }
      needsRenderOnly = true;
    }
  } else {
    toggleHighlightForCell(cellState);
    needsRenderOnly = true;
  }
  if (needsRenderOnly) {
    renderBoard();
  }
}

/**
 * Cycles the digit highlight from a cell: a bi-value cell with no highlight
 * switches to pair mode, a filled cell toggles its own digit on and off.
 */
function toggleHighlightForCell(cellState) {
  if (highlightState === 0 && cellState.pencils.size === 2) {
    highlightedDigit = null;
    highlightState = 2;
  } else if (cellState.value !== 0) {
    if (highlightedDigit !== cellState.value) {
      highlightedDigit = cellState.value;
      highlightState = 1;
    } else {
      highlightedDigit = null;
      highlightState = 0;
    }
  }
}

function setTlgMode(on) {
  if (on === (currentMode === "tlg")) return;
  if (on) {
    if (currentMode === "draw") {
      drawingState = null;
      updatePreview();
    }
    currentMode = "tlg";
    selectedColor = null;
    TLG.enter();
  } else {
    currentMode = "concrete";
    TLG.exit();
  }
  updateButtonLabels();
  updateControls();
  renderBoard();
}

function toggleTlgMode() {
  if (!document.getElementById("tlg-toggle-btn")) return;
  if (isSolverMode) {
    if (!isViewAllTechniquesMode || vatSelectedHint || TLG.isActive()) {
      TLG.toggleSolver();
    }
    return;
  }
  setTlgMode(currentMode !== "tlg");
}

/* REPLACE handleModeChange function */
function handleModeChange(e, reverse = false) {
  const clickedButton = e.target.closest("button");
  if (!clickedButton) return;

  // Allow Draw button, plus the existing ones
  const drawButton = modeSelector.querySelector('[data-mode="draw"]');
  if (
    clickedButton !== modeToggleButton &&
    clickedButton !== colorButton &&
    clickedButton !== drawButton
  ) {
    return;
  }

  e.stopPropagation();
  // Suppress the browser menu only when right-clicking a mode control.
  if (reverse) e.preventDefault();

  // --- Logic Checks (Guard Clauses) ---
  if (clickedButton === modeToggleButton) {
    const targetMode = currentMode === "concrete" ? "pencil" : "concrete";
    if (targetMode === "pencil" && arePencilsHidden) {
      showMessage(t("ui_hidden_marks_pencil_disabled_tip"), "orange");
      return;
    }
  }

  if (clickedButton === colorButton) {
    if (currentMode === "color") {
      const targetSubMode = reverse
        ? previousColorSubMode(coloringSubMode)
        : nextColorSubMode(coloringSubMode);
      if (targetSubMode !== "cell" && arePencilsHidden) {
        showMessage(t("ui_hidden_marks_cand_color_disabled_tip"), "orange");
        return;
      }
    }
  }

  const previousMode = currentMode;
  const wasUsingColorPad = previousMode === "color" || previousMode === "draw";

  // 1. Handle Draw Click
  if (clickedButton === drawButton) {
    if (currentMode !== "draw") {
      currentMode = "draw";
      drawSubMode = "solid";
      drawingState = null; // Reset only when newly entering draw mode
    } else {
      drawSubMode = drawSubMode === "solid" ? "dash" : "solid";
      // UPDATED: Update style AND instantly restore the saved color for the new sub-mode
      if (drawingState) {
        drawingState.style = drawSubMode;

        // Fetch the saved color for the newly toggled mode (or fallback to the first color)
        const restoredColor =
          lastUsedColors.draw[drawSubMode] || lineColorPalette[0];
        drawingState.color = restoredColor;

        updatePreview();
      }
    }
  }
  // 2. Handle Logic/Color Clicks (Switching AWAY from Draw)
  else if (
    clickedButton === modeToggleButton ||
    clickedButton === colorButton
  ) {
    if (currentMode === "draw") {
      drawingState = null;
      updatePreview(); // Ensure the preview line is cleared visually
    }
  }

  // 3. Handle Standard Mode Toggles
  if (clickedButton === modeToggleButton) {
    currentMode =
      currentMode === "concrete" || currentMode === "pencil"
        ? currentMode === "concrete"
          ? "pencil"
          : "concrete"
        : "concrete";
  } else if (clickedButton === colorButton) {
    if (currentMode !== "color") {
      currentMode = "color";
      coloringSubMode = "cell";
    } else {
      coloringSubMode = reverse
        ? previousColorSubMode(coloringSubMode)
        : nextColorSubMode(coloringSubMode);
    }
  }

  if (currentMode === "color" || currentMode === "draw") {
    let activePalette;
    let savedColor = null;

    if (currentMode === "draw") {
      activePalette = lineColorPalette;
      savedColor = lastUsedColors.draw[drawSubMode];
    } else {
      activePalette = isMarkSubMode(coloringSubMode)
        ? markColorPalette
        : coloringSubMode === "candidate"
          ? candidateColorPalette
          : cellColorPalette;
      savedColor = lastUsedColors.color[coloringSubMode];
    }

    // Use saved color if it exists; otherwise fallback to first color in palette
    if (savedColor) {
      selectedColor = savedColor;
    } else if (activePalette && activePalette.length > 0) {
      selectedColor = activePalette[0];
    }
  } else {
    selectedColor = null;
  }

  // --- UI Refresh Logic ---

  // Determine if we need to switch the pad (Number Pad <-> Color Palette)
  const isUsingColorPad = currentMode === "color" || currentMode === "draw";
  const padChanged = wasUsingColorPad !== isUsingColorPad;

  // Check if we need to rebuild controls (Switching palettes or sub-modes)
  const modeTypeChanged =
    (previousMode === "color" && currentMode === "draw") ||
    (previousMode === "draw" && currentMode === "color");
  const colorSubChanged =
    clickedButton === colorButton && currentMode === "color";
  const drawSubChanged = clickedButton === drawButton && currentMode === "draw";

  // If any mode/submode changed, rebuild controls to show correct palette & selection
  if (padChanged || modeTypeChanged || colorSubChanged || drawSubChanged) {
    updateControls();
  }

  // --- Visuals (Buttons & Tips) ---
  const isMobile = isTouchDevice();
  let tip = "";

  if (currentMode === "concrete") {
    tip = isMobile
      ? t("ui_highlight_number_tip_mobile")
      : t("ui_msg_121_desktop");
  } else if (currentMode === "pencil") {
    tip = isMobile ? t("ui_pencil_mark_tip_mobile") : t("ui_pencil_mark_tip");
  } else if (currentMode === "color") {
    if (coloringSubMode === "cell") {
      tip = isMobile ? t("ui_cell_color_tip_mobile") : t("ui_msg_124_desktop");
    } else if (coloringSubMode === "candidate") {
      tip =
        window.innerWidth <= 550
          ? t("ui_cand_color_select_tip_mobile")
          : isMobile
            ? t("ui_cand_color_tip_touch")
            : t("ui_cand_color_preview_tip");
    } else if (coloringSubMode === "circle") {
      tip = isMobile ? t("ui_msg_circle_tip_mobile") : t("ui_msg_circle_tip");
    } else {
      tip = isMobile ? t("ui_msg_slash_tip_mobile") : t("ui_msg_slash_tip");
    }
  } else if (currentMode === "draw") {
    tip = isMobile
      ? t(
          "ui_draw_tip_mobile",
          t(
            drawSubMode === "solid"
              ? "ui_solid_line_style"
              : "ui_dash_line_style",
          ),
        )
      : t(
          "ui_draw_tip",
          t(
            drawSubMode === "solid"
              ? "ui_solid_line_style"
              : "ui_dash_line_style",
          ),
        );
  } else if (currentMode === "tlg") {
    tip = t(isMobile ? "tlg_mode_tip_mobile" : "tlg_mode_tip");
  }
  showMessage(tip, "gray");

  // Clear any existing experimental tip timer so they don't overlap if the user clicks fast
  if (window.exptTipTimer) clearTimeout(window.exptTipTimer);

  if (isExperimentalMode || isLabDrawingMode) {
    window.exptTipTimer = setTimeout(() => {
      let exptTip = "";
      const actionTxt = isMobile
        ? t("ui_long_press_action")
        : t("ui_right_click_action");

      if (currentMode === "concrete") {
        if (isExperimentalMode) {
          exptTip = t("ui_expt_erase_cand_tip", actionTxt);
        }
      } else if (isLabDrawingMode) {
        if (currentMode === "draw" && drawSubMode === "solid") {
          exptTip = t("ui_expt_draw_dash_tip", actionTxt);
        } else if (currentMode === "color" && coloringSubMode === "cell") {
          exptTip = t("ui_expt_apply_cell_color_tip", actionTxt);
        } else if (
          currentMode === "color" &&
          coloringSubMode === "candidate"
        ) {
          exptTip = t("ui_expt_apply_cand_color_tip", actionTxt);
        }
      }

      if (exptTip) {
        showMessage(exptTip, "blue"); // Use blue to make the new feature stand out
      }
    }, 3500); // Wait 3.5 seconds before showing the advanced tip
  } else {
    // Keep the normal mode tip visible first, then introduce the optional
    // direct-candidate controls without interrupting the immediate action.
    window.exptTipTimer = setTimeout(() => {
      showMessage(t("ui_msg_experimental_mode_tip"), "blue");
    }, 3500);
  }

  // Reset Button Classes
  modeToggleButton.classList.remove("active", "active-green");
  colorButton.classList.remove(
    "active",
    "active-green",
    "active-red",
    "active-blue",
  );
  drawButton.classList.remove("active", "active-green");

  // Apply Active Class
  if (currentMode === "concrete") modeToggleButton.classList.add("active");
  else if (currentMode === "pencil")
    modeToggleButton.classList.add("active-green");
  else if (currentMode === "color") {
    if (coloringSubMode === "candidate")
      colorButton.classList.add("active-green");
    else if (coloringSubMode === "circle")
      colorButton.classList.add("active-blue");
    else if (coloringSubMode === "slash")
      colorButton.classList.add("active-red");
    else colorButton.classList.add("active");
  } else if (currentMode === "draw") {
    if (drawSubMode === "dash") {
      drawButton.classList.add("active-green");
    } else {
      drawButton.classList.add("active");
    }
  }

  renderBoard();
  updateButtonLabels();

  // Handle Mobile Tooltips
  if (isMobile) {
    if (activeTooltipElement) hideTooltip(activeTooltipElement);
    showTooltip(clickedButton);
    activeTooltipElement = clickedButton;
  } else {
    if (clickedButton.tooltipInstance) hideTooltip(clickedButton);
  }
}

function handleNumberPadClick(e) {
  const btn = e.target.closest("button");
  if (!btn) return;

  // Handle Color Selection (Color Mode OR Draw Mode)
  if (currentMode === "color" || currentMode === "draw") {
    const newColor = btn.dataset.color;

    if (currentMode === "draw") {
      // --- UPDATED: Save color to the active drawing style if overriding ---
      const activeStyle =
        drawingState && drawingState.style ? drawingState.style : drawSubMode;
      lastUsedColors.draw[activeStyle] = newColor;

      // Update the active drawing state color instantly
      if (drawingState) {
        drawingState.color = newColor;
        updatePreview();
      }
    } else {
      // Track previous color for both candidate and cell submodes
      if (
        coloringSubMode === "candidate" &&
        selectedColor &&
        selectedColor !== newColor
      ) {
        lastUsedColors.color.prevCandidate = selectedColor;
      } else if (
        coloringSubMode === "cell" &&
        selectedColor &&
        selectedColor !== newColor
      ) {
        lastUsedColors.color.prevCell = selectedColor;
      }
      lastUsedColors.color[coloringSubMode] = newColor;
    }

    selectedColor = newColor;

    // Visual update for buttons
    numberPad
      .querySelectorAll(".color-btn")
      .forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");

    // Immediate preview effect (only for Color mode)
    if (currentMode === "color" && currentlyHoveredElement) {
      const cell = currentlyHoveredElement.closest(".sudoku-cell");

      if (cell) {
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        const cellState = boardState[row][col];

        if (coloringSubMode === "cell") {
          if (currentlyHoveredElement.classList.contains("sudoku-cell")) {
            if (Array.isArray(cellState.cellColor)) {
              currentlyHoveredElement.style.backgroundImage = `linear-gradient(${selectedColor}, ${selectedColor})`;
            } else {
              currentlyHoveredElement.style.backgroundImage = "none";
              currentlyHoveredElement.style.backgroundColor = selectedColor;
            }
          }
        } else if (coloringSubMode === "candidate") {
          if (currentlyHoveredElement.classList.contains("pencil-mark")) {
            const num = parseInt(currentlyHoveredElement.dataset.num);
            const pColor = cellState.pencilColors.get(num);

            if (currentlyHoveredElement.classList.contains("cand-hl")) {
              applyCandidateHighlightColor(
                currentlyHoveredElement.parentElement,
                selectedColor,
              );
            } else if (Array.isArray(pColor)) {
              currentlyHoveredElement.style.backgroundImage = `linear-gradient(${selectedColor}, ${selectedColor})`;
            } else {
              currentlyHoveredElement.style.color = selectedColor;
            }
          }
        }
      }
    }
    return; // Exits the function early if a color was clicked
  }

  // Handle Number Input (Concrete / Pencil)
  const num = parseInt(btn.dataset.number);
  if (selectedCell.row !== null) {
    const { row, col } = selectedCell;
    const cellState = boardState[row][col];

    if (cellState.isGiven) {
      if (currentMode === "concrete" || currentMode === "pencil") {
        if (highlightedDigit !== num) {
          highlightedDigit = num;
          highlightState = 1;
        } else {
          highlightedDigit = null;
          highlightState = 0;
        }
        renderBoard();
      }
      return;
    }

    let changeMade = false;
    if (currentMode === "concrete") {
      const oldValue = cellState.value;
      const newValue = oldValue === num ? 0 : num;
      if (oldValue !== newValue) {
        cellState.value = newValue;
        if (newValue !== 0) {
          cellState.pencils.clear();
          autoEliminatePencils(row, col, newValue);
        }
        changeMade = true;
      }
    } else {
      if (cellState.value === 0) {
        if (cellState.pencils.has(num)) {
          cellState.pencils.delete(num);
        } else {
          cellState.pencils.add(num);
        }
        changeMade = true;
      } else if (currentMode === "pencil" && cellState.value === num) {
        cellState.value = 0;
        cellState.pencils.clear();
        cellState.pencils.add(num);
        changeMade = true;
      }
    }
    if (changeMade) {
      if (!timerInterval) startTimer(currentElapsedTime);
      applyAutoSingles();
      saveState();
      onBoardUpdated();
      checkCompletion();
    } else {
      renderBoard();
    }
  }
}

// --- Core App Logic ---

async function populateSelectors() {
  levelSelect.innerHTML = "";

  const blankOption = document.createElement("option");
  blankOption.value = "";
  blankOption.textContent = "";
  blankOption.hidden = true;
  levelSelect.appendChild(blankOption);

  for (let i = 0; i <= 11; i++) {
    const option = document.createElement("option");
    option.value = i;
    option.textContent = `${i} (${difficultyWords[i]})`;
    levelSelect.appendChild(option);
  }

  // FIX: Default back to Level 0 so normal daily loading works!
  levelSelect.value = "0";

  dateSelect.innerHTML = "";

  const today = new Date();
  const recentDates = [];
  for (let i = 0; i < 7; i++) {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60 * 1000;
    const kstOffset = 9 * 60 * 60 * 1000;
    const today = new Date(utc + kstOffset);
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    const dateNum = parseInt(`${yyyy}${mm}${dd}`);
    if (dateNum >= minDateNum) {
      recentDates.push({
        dateNum,
        label:
          i === 0
            ? t("date_today")
            : i === 1
              ? t("date_yesterday")
              : `${yyyy}-${mm}-${dd}`,
      });
    }
  }
  recentDates.sort((a, b) => b.dateNum - a.dateNum);
  recentDates.forEach(({ dateNum, label }) => {
    const option = document.createElement("option");
    option.value = dateNum;
    option.textContent = label;
    dateSelect.appendChild(option);
  });
  const customOption = document.createElement("option");
  customOption.value = "custom";
  customOption.textContent = t("ui_date_input_placeholder");
  dateSelect.appendChild(customOption);

  for (const mode of ["unlimited", "joc"]) {
    const option = document.createElement("option");
    option.value = mode;
    option.textContent = t(`ui_${mode}_option`);
    dateSelect.appendChild(option);
  }

  const dateBlankOption = document.createElement("option");
  dateBlankOption.value = "";
  dateBlankOption.textContent = t("ui_custom_option");
  dateBlankOption.hidden = true;
  dateSelect.appendChild(dateBlankOption);
}

async function loadSavedDailyPuzzle(date, level) {
  const allSaves = readAllSaves();
  if (!allSaves) return false;

  const savedGame = allSaves.find(
    (save) => isSaveRecord(save) && save.date === date && save.level === level,
  );
  if (!savedGame) return false;

  const puzzleData = {
    date,
    level,
    score: savedGame.difficultyScore || 0,
    puzzle: savedGame.puzzle,
  };

  puzzleStringInput.value = savedGame.puzzle;
  const loaded = await loadPuzzle(savedGame.puzzle, puzzleData);
  if (!loaded) return false;
  showMessage(t("ui_msg_156_offline"), "orange");
  return true;
}

async function findAndLoadSelectedPuzzle() {
  // The change event fires after the selectors point at the destination. Save
  // the board that is still on screen before anything clears or replaces it.
  // savePuzzleProgress uses activePuzzleIdentity, so this cannot target the
  // newly selected puzzle by mistake.
  flushScheduledPuzzleProgress();
  activePuzzleIdentity = null;

  const requestId = ++puzzleSelectionRequestId;
  puzzleLoadRequestId++;

  if (!levelSelect.value) {
    levelSelect.value = "0";
  }

  // File modes share selection and resume behavior, with separate saves.
  if (isFilePuzzleMode(dateSelect.value)) {
    const mode = dateSelect.value;
    const level = parseInt(levelSelect.value, 10);

    // CHECK FOR SAVED GAME
    const savedGame = (readAllSaves() || []).find(
      (s) => isSaveRecord(s) && s.date === mode && s.level === level,
    );

    if (savedGame) {
      // CLEAR BOARD VISUALS immediately
      initBoardState();
      renderBoard();
      const candidateModal = document.getElementById("candidate-modal");
      if (candidateModal) {
        candidateModal.classList.add("hidden");
      }

      const resumeSavedFilePuzzle = async () => {
        if (requestId !== puzzleSelectionRequestId) return;
        puzzleStringInput.value = savedGame.puzzle;
        const loaded = await loadPuzzle(savedGame.puzzle, {
          date: mode,
          level: level,
          score: 0,
          puzzle: savedGame.puzzle,
        });
        if (!loaded) return;
        if (typeof puzzleLevelEl !== "undefined" && puzzleLevelEl) {
          setPuzzleLevelLabel({ kind: mode, level });
        }
      };

      // Show Resume Modal
      const modal = document.getElementById("resume-modal");
      const resumeDesc = document.getElementById("resume-desc");
      const levelText = document.getElementById("resume-level-text");
      const resumeSuffix = document.getElementById("resume-desc-suffix");
      const resumeBtn = document.getElementById("resume-btn");
      const newGameBtn = document.getElementById("new-game-btn");

      if (resumeDesc) {
        resumeDesc.dataset.i18n = `modal_resume_desc_${mode}`;
        resumeDesc.textContent = t(resumeDesc.dataset.i18n);
      }

      if (levelText) {
        levelText.textContent = t("ui_difficulty_level_value", level);
        if (resumeSuffix) {
          if (currentLang === "ko" && [2, 4, 9].includes(level)) {
            resumeSuffix.textContent = t("modal_resume_desc_suffix_2");
          } else {
            resumeSuffix.textContent = t("modal_resume_desc_suffix");
          }
        }
      }

      if (modal) {
        modal.classList.remove("hidden");
        modal.classList.add("flex");
      } else {
        // Fallback: If no modal, just load the saved game automatically.
        await resumeSavedFilePuzzle();
        return;
      }

      // Define one-time handlers
      if (resumeBtn) {
        resumeBtn.onclick = (e) => {
          e.stopPropagation(); // STOP PROPAGATION
          modal.classList.add("hidden");
          modal.classList.remove("flex");
          resumeSavedFilePuzzle();
        };
      }

      if (newGameBtn) {
        newGameBtn.onclick = (e) => {
          e.stopPropagation(); // STOP PROPAGATION
          if (requestId !== puzzleSelectionRequestId) return;
          modal.classList.add("hidden");
          modal.classList.remove("flex");
          // Remove the old save since user chose New Game
          removeCurrentPuzzleSave({ date: mode, level });
          puzzleLoadRequestId++;
          fetchFilePuzzle(mode, level, ++puzzleSelectionRequestId);
        };
      }

      return; // Stop here, wait for user input
    }

    // No save found, fetch new immediately
    await fetchFilePuzzle(mode, level, requestId);
    return;
  }

  // 2. Handle Standard Date/Level Selection
  if (dateSelect.value === "custom" || dateSelect.value === "") {
    dateSelect.value = dateSelect.options[0].value;
  }

  const dateStr = dateSelect.value;
  let selectedLevel = parseInt(levelSelect.value, 10);
  const selectedDateInt = parseInt(dateStr, 10);
  const shouldFallbackLevel11 =
    selectedLevel === 11 && selectedDateInt <= level11DailyFallbackLastDate;

  if (shouldFallbackLevel11) {
    selectedLevel = 10;
    levelSelect.value = String(selectedLevel);
  }

  showMessage(t("ui_fetching_puzzle_status"), "blue");

  try {
    const response = await fetch(
      `https://json.sudoku.darksabun.club/ds_${dateStr}.json`,
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch puzzle data: ${response.status}`);
    }

    const dailyPuzzles = await response.json();
    if (requestId !== puzzleSelectionRequestId) return;
    const puzzle = dailyPuzzles.find((p) => p.level === selectedLevel);

    if (puzzle) {
      // Inject date into the object so loadPuzzle/save logic works correctly
      const puzzleData = { ...puzzle, date: selectedDateInt };

      const rawPuzzle = puzzleData.puzzle;
      const decompressedPuzzle = decompressPuzzleString(rawPuzzle);

      puzzleStringInput.value = decompressedPuzzle;
      const loaded = await loadPuzzle(decompressedPuzzle, puzzleData);
      if (!loaded) return;
      if (shouldFallbackLevel11) {
        showMessage(t("ui_msg_level_11_fallback"), "orange");
      }
    } else {
      throw new Error(t("ui_daily_level_not_found_error"));
    }
  } catch (err) {
    if (requestId !== puzzleSelectionRequestId) return;
    console.error(err);
    const loadedSavedPuzzle = await loadSavedDailyPuzzle(
      selectedDateInt,
      selectedLevel,
    );
    if (requestId !== puzzleSelectionRequestId) return;
    if (loadedSavedPuzzle) {
      if (shouldFallbackLevel11) {
        showMessage(t("ui_msg_level_11_fallback"), "orange");
      }
      return;
    }

    initBoardState();
    onBoardUpdated();
    showMessage(t("ui_daily_puzzle_not_found_error"), "red");
    setPuzzleLevelLabel(null);
    puzzleScoreEl.textContent = "";
    puzzleTimerEl.textContent = "";
    stopTimer();
    addSudokuCoachLink(null);
  }
}

/*
 * Each level in each file mode has its own cyclic traversal of the corresponding
 * puzzle file.  A step that is coprime to the number of puzzles visits every
 * line exactly once before repeating, instead of sampling with replacement.
 */
const FILE_SEQUENCE_STORAGE_KEYS = {
  unlimited: "sudokuUnlimitedSequences",
  joc: "sudokuJocSequences",
};
let filePuzzleLoadQueue = Promise.resolve();

function greatestCommonDivisor(a, b) {
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
}

function randomIntegerBelow(limit) {
  if (!Number.isInteger(limit) || limit <= 0) {
    throw new Error("Random integer limit must be positive.");
  }

  // Rejection sampling avoids the small modulo bias from a 32-bit value.
  if (globalThis.crypto?.getRandomValues) {
    const range = 0x100000000;
    const upperBound = range - (range % limit);
    const value = new Uint32Array(1);
    do {
      globalThis.crypto.getRandomValues(value);
    } while (value[0] >= upperBound);
    return value[0] % limit;
  }

  return Math.floor(Math.random() * limit);
}

function getFileSequenceStates(mode) {
  try {
    const stored = JSON.parse(
      readStoredText(localStorage, FILE_SEQUENCE_STORAGE_KEYS[mode]) || "{}",
    );
    return stored && typeof stored === "object" && !Array.isArray(stored)
      ? stored
      : {};
  } catch (error) {
    console.warn(`Failed to read ${mode} puzzle sequence state:`, error);
    return {};
  }
}

function saveFileSequenceState(mode, level, state) {
  const states = getFileSequenceStates(mode);
  states[String(level)] = state;
  writeStoredText(
    localStorage,
    FILE_SEQUENCE_STORAGE_KEYS[mode],
    JSON.stringify(states),
  );
}

async function fingerprintPuzzleFile(text) {
  if (globalThis.crypto?.subtle && typeof TextEncoder !== "undefined") {
    const bytes = new TextEncoder().encode(text);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");
  }

  // Kept only for browsers without Web Crypto; include the length as well.
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return `fnv1a-${text.length}-${(hash >>> 0).toString(16)}`;
}

function createFileSequenceState(fingerprint, puzzleCount) {
  if (puzzleCount < 2) {
    throw new Error("Puzzle file needs at least two puzzles.");
  }

  let step;
  do {
    // Choose from every valid step, not just those below sqrt(N). This gives
    // each device an independently shuffled full traversal of all N puzzles.
    step = randomIntegerBelow(puzzleCount - 1) + 1;
  } while (greatestCommonDivisor(step, puzzleCount) !== 1);

  return {
    fingerprint,
    puzzleCount,
    p: step,
    q: randomIntegerBelow(puzzleCount),
  };
}

function selectFilePuzzleIndex(mode, level, fingerprint, puzzleCount) {
  const previous = getFileSequenceStates(mode)[String(level)];
  const canContinue =
    previous &&
    previous.fingerprint === fingerprint &&
    previous.puzzleCount === puzzleCount &&
    Number.isInteger(previous.p) &&
    previous.p > 0 &&
    previous.p < puzzleCount &&
    greatestCommonDivisor(previous.p, puzzleCount) === 1 &&
    Number.isInteger(previous.q) &&
    previous.q >= 0 &&
    previous.q < puzzleCount;

  if (!canContinue) {
    return createFileSequenceState(fingerprint, puzzleCount);
  }

  return {
    ...previous,
    q: (previous.q + previous.p) % puzzleCount,
  };
}

/* Fetches a new file puzzle; saved games are handled before this runs. */
function fetchFilePuzzle(mode, level, requestId = puzzleSelectionRequestId) {
  // Serializing selection prevents rapid repeated calls from reading the same
  // saved q before either call has written its successor.
  filePuzzleLoadQueue = filePuzzleLoadQueue.then(() =>
    fetchAndLoadFilePuzzle(mode, level, requestId),
  );
  return filePuzzleLoadQueue;
}

async function fetchAndLoadFilePuzzle(mode, level, requestId) {
  if (requestId !== puzzleSelectionRequestId) return;
  const fileIndex = String(level).padStart(2, "0");

  const filename = `https://json.sudoku.darksabun.club/${mode}/Lv${fileIndex}.txt`;

  showMessage(t(`ui_fetching_${mode}_puzzle_status`, level), "blue");

  try {
    const response = await fetch(filename);
    if (requestId !== puzzleSelectionRequestId) return;
    if (!response.ok) throw new Error(`Failed to fetch ${filename}`);

    const text = await response.text();
    if (requestId !== puzzleSelectionRequestId) return;
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length === 0) throw new Error("Puzzle file is empty or invalid.");

    const fingerprint = await fingerprintPuzzleFile(text);
    if (requestId !== puzzleSelectionRequestId) return;
    const sequenceState = selectFilePuzzleIndex(
      mode,
      level,
      fingerprint,
      lines.length,
    );
    const rawString = lines[sequenceState.q];
    const puzzleStr = decompressPuzzleString(rawString);

    if (puzzleStr.length !== 81 || !/^[0-9.]+$/.test(puzzleStr))
      throw new Error(t("ui_puzzle_integrity_error"));

    puzzleStringInput.value = puzzleStr;

    const puzzleData = {
      date: mode,
      level: level,
      score: 0,
      puzzle: puzzleStr,
    };

    const loaded = await loadPuzzle(puzzleStr, puzzleData);
    if (!loaded) return;

    // Advance only after a successful load, including the one-cell proof.
    // The following selection advances this q by p modulo the file length.
    saveFileSequenceState(mode, level, sequenceState);
    setPuzzleLevelLabel({ kind: mode, level });
    showMessage(t(`ui_${mode}_puzzle_loaded`), "green");
  } catch (err) {
    if (requestId !== puzzleSelectionRequestId) return;
    console.error(err);
    showMessage(t(`ui_${mode}_puzzle_load_error`), "red");
    initBoardState();
    renderBoard();
  }
}

function checkCompletion() {
  if (!isBoardIdenticalToSolution()) return;
  if (validateBoard()) {
    savePuzzleTimer();
    if (!isCustomPuzzle) {
      messageArea.innerHTML = "";
      messageArea.className =
        "text-center text-sm font-semibold flex items-center justify-center gap-2 min-h-12 max-h-24 overflow-y-auto";
      const congratsText = document.createTextNode(
        t("ui_solved_share_prompt", hadUsedHint ? "" : " ★"),
      );
      const shareButton = document.createElement("button");
      shareButton.textContent = t("ui_share_btn");
      shareButton.className = PUZZLE_ACTION_BUTTON_LOOK;
      shareButton.onclick = () => {
        const compShareModal = document.getElementById(
          "completion-share-modal",
        );
        compShareModal.classList.remove("hidden");
        compShareModal.classList.add("flex");
      };
      messageArea.appendChild(congratsText);
      messageArea.appendChild(shareButton);
    } else {
      showMessage(
        t(
          onlyOneCellTarget ? "ui_only_one_cell_solved" : "ui_solved_status",
          hadUsedHint ? "" : " ★",
        ),
        "green",
      );
    }
    triggerSolveAnimation();
    stopTimer();
  }
}

function triggerSolveAnimation() {
  gridContainer.classList.add("is-solved");
  setTimeout(() => {
    gridContainer.classList.remove("is-solved");
  }, 2620);
}

function showCandidatePopup(row, col) {
  candidateGrid.innerHTML = "";
  const cellState = boardState[row][col];
  if (cellState.pencils.size === 0) return;
  const popupMode = coloringSubMode;
  const isCandidateColoring = popupMode === "candidate";
  const markerSet =
    popupMode === "circle"
      ? cellState.candCircles
      : popupMode === "slash"
        ? cellState.candSlashes
        : null;

  if (candidateModalTitle) {
    candidateModalTitle.textContent = isCandidateColoring
      ? t("modal_candidate_title")
      : popupMode === "circle"
        ? t("modal_circle_candidate_title")
        : t("modal_cross_candidate_title");
  }

  const orderA = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const orderB = [7, 8, 9, 4, 5, 6, 1, 2, 3];
  const currentOrder = candidatePopupFormat === "A" ? orderA : orderB;
  currentOrder.forEach((i) => {
    const btn = document.createElement("button");
    btn.textContent = i;
    btn.className =
      "p-3 border dark:border-gray-500 text-gray-800 dark:text-gray-50 dark:disabled:text-gray-50! bg-gray-50 dark:bg-slate-700 rounded-md";
    if (cellState.pencils.has(i)) {
      btn.classList.add("hover:bg-nc-border!");
      const existingColor = isCandidateColoring
        ? cellState.pencilColors.get(i)
        : markerSet?.get(i);
      if (existingColor) {
        if (Array.isArray(existingColor)) {
          btn.style.background = getGradientBackground(
            existingColor,
            "to bottom",
          );
        } else {
          btn.style.background = existingColor;
        }
      }

      btn.onclick = () => {
        if (isCandidateColoring) {
          const currentColor = cellState.pencilColors.get(i);
          // Process toggling array vs string transparently.
          const newColor = toggleColor(currentColor, selectedColor);

          if (newColor === null) {
            cellState.pencilColors.delete(i);
          } else {
            cellState.pencilColors.set(i, newColor);
          }

          saveState();
          candidateModal.classList.add("hidden");
          onBoardUpdated();
        } else {
          const currentMarkColor = markerSet.get(i);
          const newColor = toggleColor(currentMarkColor, selectedColor);

          if (newColor === null) {
            markerSet.delete(i);
          } else {
            markerSet.set(i, newColor);
          }

          saveState();
          candidateModal.classList.add("hidden");
          renderBoard();
        }
      };
    } else {
      btn.disabled = true;
    }
    candidateGrid.appendChild(btn);
  });
  candidateModal.classList.remove("hidden");
  candidateModal.classList.add("flex");
}

function clearNonGivenCells() {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (!boardState[r][c].isGiven) {
        boardState[r][c].value = 0;
        boardState[r][c].pencils.clear();
      }
    }
  }
}

function countEmptyCells() {
  let count = 0;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (boardState[r][c].value === 0) count++;
    }
  }
  return count;
}

function clearColorAnnotations() {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      boardState[r][c].cellColor = null;
      boardState[r][c].pencilColors.clear();
      boardState[r][c].candCircles.clear();
      boardState[r][c].candSlashes.clear();
    }
  }
}

function clearAllColors() {
  clearColorAnnotations();
  saveState();
  renderBoard();
  showMessage(t("ui_colors_erased_status"), "gray");
}

function clearAllDrawings() {
  drawnLines = [];
  drawingState = null;
  renderLines();
  saveState();
  showMessage(t("ui_msg_drawings_cleared"), "gray");
}

function clearAllAnnotations(e) {
  e.preventDefault();
  clearColorAnnotations();
  drawnLines = [];
  drawingState = null;
  saveState();
  renderBoard();
  renderLines();
  showMessage(t("ui_msg_annotations_cleared"), "gray");
}

function autoPencil(skipConfirm = false) {
  // 1. Show the modal if it's already been used and we haven't explicitly skipped confirmation
  if (hasUsedAutoPencil && skipConfirm !== true) {
    const modal = document.getElementById("autopencil-confirm-modal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    return;
  }

  // 2. Core Logic (Unchanged)
  if (!timerInterval) startTimer(currentElapsedTime);
  let emptyWithNoPencils = 0;
  if (!hasUsedAutoPencil) {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (
          boardState[r][c].value === 0 &&
          boardState[r][c].pencils.size === 0
        ) {
          emptyWithNoPencils++;
        }
      }
    }
  }
  const shouldSkipEval = !hasUsedAutoPencil && emptyWithNoPencils >= 4;
  const board = boardState.map((row) => row.map((cell) => cell.value));
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cellState = boardState[r][c];
      if (cellState.value === 0) {
        cellState.pencils.clear();
        for (let num = 1; num <= 9; num++) {
          if (isValid(board, r, c, num)) {
            cellState.pencils.add(num);
          }
        }
      }
    }
  }
  hasUsedAutoPencil = true;
  const cascaded = applyAutoSingles();
  saveState();
  if (shouldSkipEval && !cascaded) {
    renderBoard();
  } else {
    onBoardUpdated();
  }
  if (cascaded && isBoardIdenticalToSolution()) {
    isAutoPencilPending = false;
    checkCompletion();
    return;
  }

  showMessage(t("ui_auto_pencil_complete"), "green");
  isAutoPencilPending = false;

  const isMobile = isTouchDevice();
  const tip = isMobile
    ? t("ui_bivalue_highlight_tip_mobile")
    : t("ui_bivalue_highlight_tip");

  setTimeout(() => {
    showMessage(tip, "gray");
  }, 2000);
}

function hasIncorrectProgress() {
  if (currentLampColor === "black") return true;
  if (onlyOneCellTarget) {
    return !getPuzzleValidation(initialPuzzleString).isProgressValid(
      boardState.map((row) => row.map((cell) => cell.value)),
      boardState.map((row) => row.map((cell) => cell.pencils)),
    );
  }
  if (!solutionBoard) return false;
  return boardState.some((row, r) =>
    row.some((cell, c) =>
      cell.value !== 0
        ? cell.value !== solutionBoard[r][c]
        : cell.pencils.size > 0 && !cell.pencils.has(solutionBoard[r][c]),
    ),
  );
}

function applyAutoSingles() {
  if (
    !isAutoSingleMode ||
    !hasUsedAutoPencil ||
    isSolverMode ||
    TLG.isActive() ||
    hasIncorrectProgress()
  )
    return false;
  const board = boardState.map((row) => row.map((cell) => cell.value));
  const pencils = boardState.map((row) => row.map((cell) => cell.pencils));
  const singles = getActiveTechniques().filter(
    (tech) => tech.level === 0 && typeof tech.func === "function",
  );
  let changed = false;
  for (let progress = true; progress; ) {
    progress = false;
    for (const tech of singles) {
      const result = tech.func(board, pencils);
      if (!result.change) continue;
      if (result.type === "place") {
        board[result.r][result.c] = result.num;
        boardState[result.r][result.c].value = result.num;
        pencils[result.r][result.c].clear();
        autoEliminatePencils(result.r, result.c, result.num);
      } else if (result.type === "remove") {
        result.cells.forEach(({ r, c, num }) => pencils[r][c].delete(num));
      }
      changed = progress = true;
      break;
    }
  }
  return changed;
}

async function loadPuzzle(puzzleString, puzzleData = null) {
  const loadId = ++puzzleLoadRequestId;
  const parsedInput = parsePuzzleInput(puzzleString, isValid);
  if (!parsedInput) {
    showMessage(t("ui_invalid_puzzle_string_error"), "red");
    return false;
  }

  const libraryState = parsedInput.libraryState || null;
  puzzleString = parsedInput.source;

  flushScheduledPuzzleProgress();
  activePuzzleIdentity = null;
  if (!libraryState) {
    puzzleString = puzzleString.replace(/0/g, ".");

    const rawInput = puzzleString.replace(/\s/g, "");
    if (rawInput.length === 81 && /^[0-9.]+$/.test(rawInput)) {
      puzzleStringInput.value = formatPuzzleStringForInput(rawInput);
    }
  }

  // Force textbox height recalculation to trigger the new vertical scrollbar
  puzzleStringInput.style.height = "auto";
  puzzleStringInput.style.height = pxToRootRem(puzzleStringInput.scrollHeight);

  if (autoPencilTipTimer) clearTimeout(autoPencilTipTimer);
  if (copyTipTimer) clearTimeout(copyTipTimer);
  if (lampEvaluationTimeout) clearTimeout(lampEvaluationTimeout);

  // FORCE EXIT SOLVER MODE IF ACTIVE
  if (isSolverMode) {
    exitSolverMode();
  }

  techniqueResultCache.clear();
  techniqueSearchMs.clear();
  puzzleLoadStartMs = performance.now();
  vagueHintMessage = "";
  lampTimestamps = {};
  previousLampColor = null;

  currentEvaluationId++;

  document.querySelectorAll(".custom-tooltip").forEach((tooltip) => {
    tooltip.remove();
  });
  activeTooltipElement = null;

  const isFilePuzzle = puzzleData && isFilePuzzleMode(puzzleData.date);
  isCustomPuzzle = puzzleData === null || isFilePuzzle;

  isCustomDifficultyEvaluated = false;
  customScoreEvaluated = -1;
  isLoadingSavedGame = false;
  lastValidScore = 0;
  hadUsedHint = false;
  hadUsedSolver = false;

  // -- 1. Parse Puzzle String --
  const isMultiLine = puzzleString.includes("|") && puzzleString.includes("\n");
  let parsedGridCells = null;
  if (isMultiLine) {
    const lines = puzzleString.trim().split("\n");
    const dataRows = lines.filter((line) => line.trim().startsWith("|"));
    if (dataRows.length === 9) {
      const extractedCells = [];
      dataRows.forEach((row) => {
        const matches = row.match(/\d+/g);
        if (matches) extractedCells.push(...matches);
      });
      if (extractedCells.length === 81) parsedGridCells = extractedCells;
    }
  }

  initBoardState();
  drawnLines = [];
  drawingState = null;
  renderLines();
  TLG.onPuzzleLoaded();

  if (libraryState) {
    initialPuzzleString = libraryState.givens;
    for (let i = 0; i < 81; i++) {
      const cellState = boardState[Math.floor(i / 9)][i % 9];
      cellState.value = libraryState.values[i];
      cellState.isGiven = libraryState.givens[i] !== ".";
      libraryState.pencils[i].forEach((num) => cellState.pencils.add(num));
    }
  } else if (parsedGridCells) {
    const getPeers = (idx) => {
      const peers = new Set();
      const r = Math.floor(idx / 9);
      const c = idx % 9;
      const boxR = Math.floor(r / 3) * 3;
      const boxC = Math.floor(c / 3) * 3;
      for (let i = 0; i < 9; i++) {
        if (r * 9 + i !== idx) peers.add(r * 9 + i);
        if (i * 9 + c !== idx) peers.add(i * 9 + c);
      }
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const pIdx = (boxR + i) * 9 + (boxC + j);
          if (pIdx !== idx) peers.add(pIdx);
        }
      }
      return peers;
    };
    let normalizedPuzzleString = "";
    for (let i = 0; i < 81; i++) {
      const cellData = parsedGridCells[i];
      const row = Math.floor(i / 9);
      const col = i % 9;
      let isCandidate = false;
      if (cellData.length === 1) {
        const digit = cellData;
        const peers = getPeers(i);
        for (const peerIdx of peers) {
          const peerData = parsedGridCells[peerIdx];
          if (peerData.includes(digit)) {
            isCandidate = true;
            break;
          }
        }
      } else {
        isCandidate = true;
      }
      if (!isCandidate) {
        const num = parseInt(cellData, 10);
        boardState[row][col].value = num;
        boardState[row][col].isGiven = true;
        normalizedPuzzleString += num;
      } else {
        boardState[row][col].value = 0;
        boardState[row][col].isGiven = false;
        const candidates = cellData.split("").map((d) => parseInt(d, 10));
        candidates.forEach((c) => boardState[row][col].pencils.add(c));
        normalizedPuzzleString += ".";
      }
    }
    initialPuzzleString = normalizedPuzzleString;
  } else {
    const cleanString = puzzleString.replace(/\s/g, "");
    if (cleanString.length !== 81 || !/^[0-9\.]+$/.test(cleanString)) {
      showMessage(t("ui_invalid_puzzle_string_error"), "red");
      addSudokuCoachLink(null);
      return false;
    }
    initialPuzzleString = cleanString;
    for (let i = 0; i < 81; i++) {
      const char = cleanString[i];
      const row = Math.floor(i / 9);
      const col = i % 9;
      if (char >= "1" && char <= "9") {
        const num = parseInt(char, 10);
        boardState[row][col].value = num;
        boardState[row][col].isGiven = true;
      }
    }
  }

  let savedTime = 0;
  let wasSaveLoaded = false;

  const validity = getPuzzleValidation(initialPuzzleString);
  if (puzzleData?.date === "joc" && (!validity.isValid || !validity.target)) {
    showMessage(t("ui_puzzle_integrity_error"), "red");
    addSudokuCoachLink(null);
    return false;
  }
  onlyOneCellTarget = validity.target || null;
  applyUniquenessGuardianFamilies();
  solutionBoard = validity.solution || null;
  techniques._solution = validity.solution ? validity.solution.flat() : null;
  renderPuzzleModeMessage();

  if (onlyOneCellTarget) {
    await validity.precompute({
      isCancelled: () => loadId !== puzzleLoadRequestId,
    });
    if (loadId !== puzzleLoadRequestId) return false;
  }

  if (isCustomPuzzle) {
    if (!validity.isValid) {
      setTimeout(() => {
        if (loadId === puzzleLoadRequestId)
          showMessage(validity.message, "red");
      }, 750);
    }
  }

  if (puzzleData) {
    await evaluateBoardDifficulty({ waitForFrame: false, showProgress: true });
    if (loadId !== puzzleLoadRequestId) return false;

    // Retry once if the evaluation was interrupted or aborted.
    if (!isCustomDifficultyEvaluated) {
      currentEvaluationId++;
      await evaluateBoardDifficulty({
        waitForFrame: false,
        showProgress: true,
      });
      if (loadId !== puzzleLoadRequestId) return false;
    }
  }

  // From here on, board mutations and delayed saves belong to this exact
  // puzzle. Custom puzzles return null and intentionally remain unsaved.
  activePuzzleIdentity = createPuzzleIdentity(puzzleData, initialPuzzleString);
  // --- APPLY SAVED PROGRESS ---
  if (puzzleData) {
    // File modes construct puzzleData from the selected line or saved game.
    savedTime = applySavedProgress(puzzleData);
    if (savedTime > 0) {
      wasSaveLoaded = true;
      isLoadingSavedGame = true;
      showMessage(t("ui_saved_game_resumed"), "green");
      checkCompletion();
    }
  }

  highlightedDigit = null;
  highlightState = 0;

  selectedCell = { row: null, col: null };
  history = [];
  historyIndex = -1;
  historyCurrentSnapshot = null;
  if (!wasSaveLoaded) hasUsedAutoPencil = false;
  if (libraryState) hasUsedAutoPencil = true;
  isAutoPencilPending = false;
  isSolvePending = false;
  isClearStoragePending = false;
  puzzleInfoContainer.classList.remove("hidden");
  puzzleTimerEl.classList.remove("hidden");

  // UI Labels
  // UI Labels
  if (puzzleData) {
    // The JSON score is intentionally ignored.
    currentPuzzleScore = 0;

    setPuzzleLevelLabel({
      kind: isFilePuzzle ? puzzleData.date : "daily",
      level: puzzleData.level,
    });

    const customPrefsStar = hasCustomPreferences() ? "*" : "";
    puzzleScoreEl.textContent =
      customScoreEvaluated > 0
        ? `~${customScoreEvaluated}${customPrefsStar}`
        : "";

    levelSelect.value = puzzleData.level; // Keep dropdown synced
  } else {
    currentPuzzleScore = 0;
    setPuzzleLevelLabel(null);
    puzzleScoreEl.textContent = "";
    dateSelect.value = "";
    levelSelect.value = "";
  }

  renderBoard();
  renderLines();
  activatePuzzleTimer(puzzleData, savedTime);
  TLG.onBoardChanged();

  // Evaluate AGAIN to update the Lamp color based on current (potentially resumed) progress
  isLoadingSavedGame = false;
  await evaluateBoardDifficulty({ showProgress: true });
  if (loadId !== puzzleLoadRequestId) return false;

  saveState();

  const alreadySolved = isBoardIdenticalToSolution();

  if (savedTime > 0 && !timerInterval && !alreadySolved) {
    startTimer(savedTime);
  }

  addSudokuCoachLink(initialPuzzleString);

  if (isCustomPuzzle) {
    if (!isFilePuzzle && !wasSaveLoaded)
      showMessage(t("ui_custom_puzzle_loaded"), "green");
  } else if (!wasSaveLoaded && puzzleData) {
    showMessage(
      t(
        "ui_daily_puzzle_loaded",
        dateSelect.options[dateSelect.selectedIndex].text,
        puzzleData.level,
      ),
      "green",
    );
  }

  if (puzzleData && !isFilePuzzle) {
    setTimeout(() => {
      const tip = getLevelTips()[puzzleData.level];
      if (tip) showMessage(tip, "gray");
    }, 5000);
  }

  autoPencilTipTimer = setTimeout(() => {
    if (!hasUsedAutoPencil) {
      const isMobile = isTouchDevice();
      const tip = isMobile
        ? t("ui_auto_pencil_tip_mobile")
        : t("ui_msg_auto_pencil_tip_desktop");
      showMessage(tip, "gray");
    }
  }, 10000);

  copyTipTimer = setTimeout(() => {
    const isMobile = isTouchDevice();
    if (!isMobile) {
      // Detect if the user is on a Mac/iOS device
      const isMac = /Mac|iPod|iPhone|iPad/.test(navigator.userAgent);
      const modifierKey = isMac ? "Cmd" : "Ctrl";

      const tip = t("ui_msg_copy_tip_desktop", modifierKey);

      showMessage(tip, "gray");
    }
  }, 15000); // Shows 15 seconds after the puzzle loads (5s after the Auto-Pencil tip)

  // checkCompletion();
  if (IS_DEBUG_MODE) {
    console.log(
      t(
        "ui_load_completed_in_ms",
        (performance.now() - puzzleLoadStartMs).toFixed(2),
      ),
    );
  }
  return true;
}

function clearUserBoard() {
  // Clean up tooltips
  document.querySelectorAll(".custom-tooltip").forEach((tooltip) => {
    tooltip.remove();
  });
  activeTooltipElement = null;

  clearNonGivenCells();
  techniqueResultCache.clear();
  lampTimestamps = {};
  previousLampColor = null;
  vagueHintMessage = "";
  hasUsedAutoPencil = false;
  isAutoPencilPending = false;
  isSolvePending = false;
  isClearStoragePending = false;
  drawnLines = [];
  drawingState = null;
  renderLines();
  TLG.reset();
  saveState();
  onBoardUpdated(true);
  evaluateBoardDifficulty();
}
// --- ADD Progress Save/Load Functions ---

/**
 * Reads the saved-games array out of localStorage.
 * A failed/corrupt read blocks collection writes for the rest of this page
 * session. Otherwise a later successful read could overwrite progress that
 * was temporarily unavailable when the puzzle loaded.
 * @returns {?Array} The stored saves, [] when missing, or null on failure.
 */
let areSaveCollectionWritesBlocked = false;

function readAllSaves() {
  const result = readJsonArrayResult(localStorage, "sudokuSaves");
  if (!result.ok) {
    areSaveCollectionWritesBlocked = true;
    return null;
  }
  return result.value;
}

const isDigit = (value) => Number.isInteger(value) && value >= 1 && value <= 9;
const isCoordinate = (value) =>
  Number.isInteger(value) && value >= 0 && value <= 8;
const isPlainObject = (value) =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);
// Colours are stored as the palette strings the board paints with. Cell and
// candidate colours and markers stack, so those may also be an array of several.
const isColor = (value) => typeof value === "string";
const isColorStack = (value) =>
  isColor(value) ||
  (Array.isArray(value) && value.length > 0 && value.every(isColor));

/**
 * The shape a stored save must have before its fields are read. Guards every
 * lookup into the saves array, which can hold anything a past build, a failed
 * write or another tab left behind.
 */
function isSaveRecord(record) {
  if (!isPlainObject(record)) return false;
  const hasDate =
    isFilePuzzleMode(record.date) || Number.isInteger(record.date);
  return (
    hasDate &&
    Number.isInteger(record.level) &&
    typeof record.puzzle === "string"
  );
}

/** A line the board can actually draw: two candidate anchors inside the grid. */
function isUsableLine(line) {
  if (!isPlainObject(line)) return false;
  return (
    isCoordinate(line.r1) &&
    isCoordinate(line.c1) &&
    isCoordinate(line.r2) &&
    isCoordinate(line.c2) &&
    isDigit(line.n1) &&
    isDigit(line.n2)
  );
}

/** Candidate digits travel as a plain array. */
function parseDigitList(list) {
  if (list === undefined || list === null) return [];
  if (!Array.isArray(list)) return null;
  return list.every(isDigit) ? list : null;
}

/** Maps keyed by candidate digit travel as [digit, value] pairs. */
function parseDigitMap(entries, isValue) {
  if (entries === undefined || entries === null) return [];
  if (!Array.isArray(entries)) return null;
  for (const entry of entries) {
    if (!Array.isArray(entry) || entry.length !== 2) return null;
    if (!isDigit(entry[0]) || !isValue(entry[1])) return null;
  }
  return entries;
}

/** One stored cell as live values, or null when any part of it is unusable. */
function parseSavedCell(savedCell) {
  if (!isPlainObject(savedCell)) return null;

  const value =
    savedCell.v === undefined || savedCell.v === null ? 0 : savedCell.v;
  if (value !== 0 && !isDigit(value)) return null;

  const pencils = parseDigitList(savedCell.p);
  const pencilColors = parseDigitMap(savedCell.pc, isColorStack);
  const candCircles = parseDigitMap(savedCell.cr, isColorStack);
  const candSlashes = parseDigitMap(savedCell.sx, isColorStack);
  if (!pencils || !pencilColors || !candCircles || !candSlashes) return null;

  const cellColor =
    savedCell.cc === undefined || savedCell.cc === null ? null : savedCell.cc;
  if (cellColor !== null && !isColorStack(cellColor)) return null;

  return { value, pencils, cellColor, pencilColors, candCircles, candSlashes };
}

/**
 * Validates a whole record into the values the board needs. Returns null when
 * anything is unusable; touches no global state either way, so the caller can
 * decide to apply all of it or none of it.
 */
function parseSavedProgress(savedGame) {
  const progress = savedGame.progress;
  if (!Array.isArray(progress) || progress.length !== 81) return null;

  const cells = [];
  for (let i = 0; i < 81; i++) {
    const savedCell = progress[i];
    if (savedCell === null || savedCell === undefined) continue;
    const parsed = parseSavedCell(savedCell);
    if (!parsed) return null;
    cells.push([i, parsed]);
  }

  const givenMarks = [];
  if (savedGame.givenMarks !== undefined) {
    if (!Array.isArray(savedGame.givenMarks)) return null;
    for (const entry of savedGame.givenMarks) {
      if (!Array.isArray(entry) || entry.length !== 2) return null;
      const [index, marks] = entry;
      if (!Number.isInteger(index) || index < 0 || index > 80) return null;
      const parsed = parseSavedCell(marks);
      if (!parsed) return null;
      givenMarks.push([index, parsed]);
    }
  }

  return {
    cells,
    givenMarks,
    // A line the board cannot draw is dropped rather than failing the record;
    // it must not cost the user the numbers stored beside it.
    lines: Array.isArray(savedGame.lines)
      ? savedGame.lines.filter(isUsableLine)
      : [],
    // A record written before this flag existed is treated as hinted, which is
    // what the previous code did.
    usedHint:
      savedGame.usedHint !== undefined ? savedGame.usedHint === true : true,
    usedAutoPencil: savedGame.usedAutoPencil === true,
    lampTimes: isPlainObject(savedGame.lampTimes) ? savedGame.lampTimes : {},
    time:
      typeof savedGame.time === "number" && savedGame.time >= 0
        ? savedGame.time
        : 0,
  };
}

/**
 * Colours and markers the user put on given cells. These live outside
 * `progress`, which older builds read positionally and would take as an
 * instruction to clear the given's number.
 * @returns {Array} [cellIndex, marks] pairs, empty when nothing is marked.
 */
function serializeGivenMarks() {
  const marks = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = boardState[r][c];
      if (
        !cell.isGiven ||
        (cell.cellColor === null &&
          cell.pencilColors.size === 0 &&
          cell.candCircles.size === 0 &&
          cell.candSlashes.size === 0)
      ) {
        continue;
      }
      marks.push([
        r * 9 + c,
        {
          cc: cell.cellColor,
          pc: [...cell.pencilColors.entries()],
          cr: [...cell.candCircles.entries()],
          sx: [...cell.candSlashes.entries()],
        },
      ]);
    }
  }
  return marks;
}

/**
 * Converts the current user progress on the board into a serializable array.
 * @returns {Array} An array representing the user's inputs.
 */
function serializeProgress() {
  const progress = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = boardState[r][c];
      // We only need to save data for non-given cells
      if (cell.isGiven) {
        progress.push(null);
      } else {
        progress.push({
          v: cell.value,
          p: [...cell.pencils], // Convert Set to Array for JSON
          cc: cell.cellColor,
          pc: [...cell.pencilColors.entries()], // Convert Map to Array for JSON
          cr: [...cell.candCircles.entries()],
          sx: [...cell.candSlashes.entries()],
        });
      }
    }
  }
  return progress;
}

function schedulePuzzleProgressSave() {
  if (puzzleProgressSaveTimeout) {
    clearTimeout(puzzleProgressSaveTimeout);
  }

  puzzleProgressSaveTimeout = setTimeout(() => {
    puzzleProgressSaveTimeout = null;
    savePuzzleProgress();
  }, PUZZLE_PROGRESS_SAVE_DELAY_MS);
}

function flushScheduledPuzzleProgress() {
  if (!puzzleProgressSaveTimeout) return;

  clearTimeout(puzzleProgressSaveTimeout);
  puzzleProgressSaveTimeout = null;
  savePuzzleProgress();
}

function savePuzzleProgress() {
  if (puzzleProgressSaveTimeout) {
    clearTimeout(puzzleProgressSaveTimeout);
    puzzleProgressSaveTimeout = null;
  }

  if (isSolverMode) return;

  // The dropdowns may already point at the next puzzle while this board still
  // belongs to the previous one. Only the identity committed by loadPuzzle is
  // allowed to select a storage record.
  const saveIdentity = activePuzzleIdentity;
  if (
    !saveIdentity ||
    isSolvingViaButton ||
    initialPuzzleString !== saveIdentity.puzzle
  ) {
    return;
  }

  const selectedDate = saveIdentity.date;
  const selectedLevel = saveIdentity.level;

  // Lines and marks on given cells are user work too: every editable cell can
  // be bare while the board still carries the user's thinking.
  const givenMarks = serializeGivenMarks();
  const usableLines = drawnLines.filter(isUsableLine);
  let hasUserInput = usableLines.length > 0 || givenMarks.length > 0;
  for (let r = 0; r < 9 && !hasUserInput; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = boardState[r][c];
      if (!cell.isGiven) {
        if (
          cell.value !== 0 ||
          cell.pencils.size > 0 ||
          cell.cellColor !== null ||
          cell.pencilColors.size > 0 ||
          cell.candCircles.size > 0 ||
          cell.candSlashes.size > 0
        ) {
          hasUserInput = true;
          break;
        }
      }
    }
    if (hasUserInput) break;
  }

  const allSaves = readAllSaves();
  if (!allSaves || areSaveCollectionWritesBlocked) {
    notifyStorageWriteFailed();
    return;
  }

  // Find existing save for this specific Date + Level
  const existingSaveIndex = allSaves.findIndex(
    (s) =>
      isSaveRecord(s) && s.date === selectedDate && s.level === selectedLevel,
  );

  if (hasUserInput) {
    const currentSave = {
      date: selectedDate,
      level: selectedLevel,
      puzzle: saveIdentity.puzzle,
      progress: serializeProgress(),
      lines: usableLines,
      givenMarks,
      time: Math.max(0, Math.floor(currentElapsedTime)),
      lampTimes: lampTimestamps,
      usedHint: hadUsedHint,
      usedAutoPencil: hasUsedAutoPencil,
      difficultyScore: customScoreEvaluated > 0 ? customScoreEvaluated : 0,
    };

    if (existingSaveIndex > -1) {
      // Preserve difficultyScore if we already have it but current session lost it (edge case)
      if (
        currentSave.difficultyScore === 0 &&
        allSaves[existingSaveIndex].difficultyScore > 0
      ) {
        currentSave.difficultyScore =
          allSaves[existingSaveIndex].difficultyScore;
      }
      allSaves[existingSaveIndex] = currentSave; // Overwrite
    } else {
      allSaves.push(currentSave); // Add new
    }

    if (allSaves.length > 999) {
      allSaves.shift();
    }
  } else {
    // If board is empty (reset), remove the save
    if (existingSaveIndex > -1) {
      allSaves.splice(existingSaveIndex, 1);
    }
  }

  if (!writeStoredText(localStorage, "sudokuSaves", JSON.stringify(allSaves))) {
    notifyStorageWriteFailed();
  }
}

function removeCurrentPuzzleSave(identity = activePuzzleIdentity) {
  if (!identity) return;

  const selectedDate = identity.date;
  const selectedLevel = identity.level;
  if (
    (!isFilePuzzleMode(selectedDate) && !Number.isInteger(selectedDate)) ||
    !Number.isInteger(selectedLevel)
  ) {
    return;
  }

  const allSaves = readAllSaves();
  if (!allSaves || areSaveCollectionWritesBlocked) {
    notifyStorageWriteFailed();
    return;
  }

  const existingSaveIndex = allSaves.findIndex(
    (s) =>
      isSaveRecord(s) && s.date === selectedDate && s.level === selectedLevel,
  );

  if (existingSaveIndex > -1) {
    allSaves.splice(existingSaveIndex, 1);
    if (
      !writeStoredText(localStorage, "sudokuSaves", JSON.stringify(allSaves))
    ) {
      notifyStorageWriteFailed();
    }
  }
}

/**
 * Applies saved progress to the board state when a daily puzzle is loaded.
 * @param {object} puzzleData - The metadata for the daily puzzle being loaded.
 */
function applySavedProgress(puzzleData) {
  const allSaves = readAllSaves();
  if (!allSaves) return 0;

  const savedGameIndex = allSaves.findIndex(
    (s) =>
      isSaveRecord(s) &&
      s.date === puzzleData.date &&
      s.level === puzzleData.level,
  );
  if (savedGameIndex === -1) return 0;

  const savedGame = allSaves[savedGameIndex];

  // A record for a different puzzle under the same date and level is stale.
  // Checked before anything is applied: this used to run after the record's
  // lines and hint flag had already been put on the board.
  if (savedGame.puzzle !== decompressPuzzleString(puzzleData.puzzle)) {
    if (areSaveCollectionWritesBlocked) return 0;
    allSaves.splice(savedGameIndex, 1);
    if (
      !writeStoredText(localStorage, "sudokuSaves", JSON.stringify(allSaves))
    ) {
      notifyStorageWriteFailed();
    }
    return 0;
  }

  // The record becomes plain values first. Nothing reaches the board until all
  // of it has proved usable, so a corrupt entry cannot leave half of a previous
  // game behind.
  const restored = parseSavedProgress(savedGame);
  if (!restored) return 0;

  // A record keeps the hex of the theme it was written in. Colours from the
  // other theme move to the same slot of this one, as the theme toggle does for
  // the board on screen; left alone they paint the other theme's ramp and the
  // colour buttons can no longer toggle them off.
  const isDark = document.documentElement.classList.contains("dark");
  const otherPalettes = getThemePalettes(!isDark);
  const currentPalettes = getThemePalettes(isDark);
  const toCurrentTheme = (color, kind) =>
    mapColor(color, otherPalettes[kind], currentPalettes[kind]);
  const toCurrentThemeCandidates = (entries) =>
    new Map(
      entries.map(([digit, color]) => [
        digit,
        toCurrentTheme(color, "candidate"),
      ]),
    );

  for (const line of restored.lines) {
    line.color = toCurrentTheme(line.color, "line");
  }
  drawnLines = restored.lines;
  hadUsedHint = restored.usedHint;
  hasUsedAutoPencil = restored.usedAutoPencil;

  // CRITICAL: Restore lampTimestamps FIRST
  lampTimestamps = restored.lampTimes;

  // Restore the lamp visual state
  if (lampTimestamps && Object.keys(lampTimestamps).length > 0) {
    const order = ["red", "orange", "yellow", "green", "white"];
    let last = null;
    for (const c of order) {
      if (lampTimestamps[c] !== undefined) last = c;
    }
    if (last) {
      // Set both current and previous to the saved color
      // This prevents the "decrease" logic from triggering
      currentLampColor = last;
      previousLampColor = last;
      lastValidLampColor = last;

      // Update visual only
      difficultyLamp.classList.remove(
        "lamp-white",
        "lamp-green",
        "lamp-yellow",
        "lamp-orange",
        "lamp-red",
        "lamp-violet",
        "lamp-blue",
        "lamp-gray",
        "lamp-black",
        "lamp-magenta",
      );
      difficultyLamp.classList.add(`lamp-${last}`);

      const tooltips = {
        white: t("ui_easy_level_0"),
        green: t("ui_medium_level_1_2"),
        yellow: t("ui_hard_level_3_5"),
        orange: t("ui_unfair_level_6"),
        red: t("ui_extreme_level_7_8"),
        violet: t("ui_insane_level_9_10"),
        blue: t("ui_msg_165_2"),
        magenta: t("ui_unmeasured_level_12"),
      };
      let tooltipText = tooltips[last] || t("ui_difficulty_tooltip");
      if (isTouchDevice() && currentLang === "en")
        tooltipText = tooltipText.replace(t("ui_difficulty_level_term"), "Lv.");
      difficultyLamp.dataset.tooltip = tooltipText;
    }
  }

  for (const [index, cell] of restored.cells) {
    const currentCell = boardState[Math.floor(index / 9)][index % 9];
    // The puzzle owns the numbers in its given cells; a record never does.
    // Marks the user put on a given travel separately, below.
    if (currentCell.isGiven) continue;
    currentCell.value = cell.value;
    currentCell.pencils = new Set(cell.pencils);
    currentCell.cellColor = toCurrentTheme(cell.cellColor, "cell");
    currentCell.pencilColors = toCurrentThemeCandidates(cell.pencilColors);
    currentCell.candCircles = new Map(cell.candCircles);
    currentCell.candSlashes = new Map(cell.candSlashes);
  }

  for (const [index, marks] of restored.givenMarks) {
    const currentCell = boardState[Math.floor(index / 9)][index % 9];
    if (!currentCell.isGiven) continue;
    currentCell.cellColor = toCurrentTheme(marks.cellColor, "cell");
    currentCell.pencilColors = toCurrentThemeCandidates(marks.pencilColors);
    currentCell.candCircles = new Map(marks.candCircles);
    currentCell.candSlashes = new Map(marks.candSlashes);
  }

  showMessage(t("ui_saved_progress_loaded"), "green");
  return restored.time;
}

function validateBoard() {
  const board = boardState.map((row) => row.map((cell) => cell.value));
  const cells = gridContainer.querySelectorAll(".sudoku-cell");
  let allValid = true;
  cells.forEach((cell) => cell.classList.remove("invalid"));
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const num = board[r][c];
      if (num === 0 || boardState[r][c].isGiven) continue;
      board[r][c] = 0;
      if (!isValid(board, r, c, num)) {
        cells[r * 9 + c].classList.add("invalid");
        allValid = false;
      }
      board[r][c] = num;
    }
  }
  return allValid;
}

// Stored in rem so the height follows the root font size when the window is resized.
function pxToRootRem(px) {
  return `${px / parseFloat(getComputedStyle(document.documentElement).fontSize)}rem`;
}

function enterSolverModeUI() {
  if (solverSteps.length === 0) {
    showMessage(t("ui_eval_failed_or_busy_error"), "orange");
    return;
  }

  if (!isSolverMode) {
    timerWasRunningBeforeSolver = !!timerInterval;
    stopTimer();

    if (lampEvaluationTimeout) clearTimeout(lampEvaluationTimeout);
    if (typeof savePuzzleProgress === "function") savePuzzleProgress();

    document.querySelectorAll(".custom-tooltip").forEach((tooltip) => {
      tooltip.remove();
    });
    activeTooltipElement = null;

    userBoardSnapshot = cloneBoardState(boardState);
    userLinesSnapshot = JSON.parse(JSON.stringify(drawnLines));

    userHighlightStateSnapshot = highlightState;
    userHighlightedDigitSnapshot = highlightedDigit;
  }

  setTlgMode(false);
  isSolverMode = true;
  // The label below is drawn before renderSolverStep(0) and reads this index.
  currentSolverStep = 0;
  updateSolverToggleButton();
  renderPuzzleLevelLabel();

  document.getElementById("action-buttons-container").classList.add("hidden");
  document.getElementById("solver-bar-container").classList.remove("hidden");
  document.getElementById("solver-bar-container").classList.add("flex");

  // HIDE Top UI Elements
  document.getElementById("mode-selector").classList.add("hidden");
  document.getElementById("mode-selector").classList.remove("flex");
  document.getElementById("number-pad").classList.add("hidden");
  document.getElementById("number-pad").classList.remove("grid");

  puzzleStringInput.classList.add("solver-active-textarea");
  TLG.onEnterSolver();

  setupTimelineDragging();
  buildSolverTimeline();
  buildSolverSummary();
  renderSolverStep(0);
}

async function solve() {
  if (!initialPuzzleString) {
    showMessage(t("ui_initial_puzzle_missing_error"), "red");
    return;
  }

  // 1. Refuse entering solver mode if the puzzle does not have a unique solution
  if (currentLampColor === "gray") {
    showMessage(t("ui_non_unique_solver_unavailable"), "red");
    return;
  }

  const emptyCount = countEmptyCells();

  // If fully solved correctly: skip popups, do NOT lose star, and start from beginning
  if (isBoardIdenticalToSolution()) {
    const originalState = cloneBoardState(boardState);

    // Back up lamp state before the scratch evaluation overwrites it
    const backupLampTimes = JSON.parse(JSON.stringify(lampTimestamps));
    const backupPrevLamp = previousLampColor;
    const backupLastValid = lastValidLampColor;

    clearNonGivenCells();

    if (lampEvaluationTimeout) clearTimeout(lampEvaluationTimeout);
    const evalId = ++currentEvaluationId;

    showMessage(t("ui_eval_from_beginning_status"), "blue");
    await evaluateBoardDifficulty({ waitForFrame: false });

    if (currentEvaluationId !== evalId) return;

    // Restore lamp state so entering solver mode doesn't reflect scratch timestamps
    lampTimestamps = backupLampTimes;
    previousLampColor = backupPrevLamp;
    lastValidLampColor = backupLastValid;

    boardState = originalState;
    enterSolverModeUI();
    return;
  }

  // If nearly solved (<= 3 empty cells) but not fully correct/completed
  if (
    !onlyOneCellTarget &&
    emptyCount <= 3 &&
    currentLampColor !== "black"
  ) {
    showMessage(t("ui_nearly_complete_solver_disabled"), "orange");
    return;
  }

  // 2. First-time confirmation popup
  if (!hadUsedSolver) {
    const firstTimeModal = document.getElementById("solver-first-time-modal");
    firstTimeModal.classList.remove("hidden");
    firstTimeModal.classList.add("flex");
    return;
  }

  await proceedToSolverMode();
}

async function proceedToSolverMode() {
  // Check if any progress/drawings exist
  let hasUserInput = false;
  if (drawnLines.length > 0) hasUserInput = true;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = boardState[r][c];
      if (
        !cell.isGiven &&
        (cell.value !== 0 ||
          cell.pencils.size > 0 ||
          cell.cellColor !== null ||
          cell.pencilColors.size > 0 ||
          cell.candCircles.size > 0 ||
          cell.candSlashes.size > 0)
      ) {
        hasUserInput = true;
        break;
      }
    }
    if (hasUserInput) break;
  }

  // If blank, ensure a fresh evaluation is fully completed before proceeding
  if (!hasUserInput) {
    if (lampEvaluationTimeout) clearTimeout(lampEvaluationTimeout);
    const evalId = ++currentEvaluationId;

    showMessage(t("ui_evaluating_status"), "blue");
    await evaluateBoardDifficulty({ waitForFrame: false });

    if (currentEvaluationId !== evalId) return;

    enterSolverModeUI();
    return;
  }

  const modal = document.getElementById("solver-confirm-modal");
  const textEl = document.getElementById("solver-confirm-text");
  const currentBtn = document.getElementById("solver-current-btn");

  if (currentLampColor === "black") {
    textEl.innerHTML = t("ui_solver_restart_warning");
    currentBtn.style.display = "none"; // Hide 'Current State' option
  } else {
    textEl.innerHTML = t("ui_solver_start_state_prompt");
    currentBtn.style.display = "block";
  }

  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function exitSolverMode() {
  if (isViewAllTechniquesMode) {
    exitViewAllTechniquesMode(true); // Clean up VAT state first without rendering
  }
  isViewAllTechniquesMode = false;
  isSolverMode = false;
  vatSelectedHint = null;
  renderPuzzleLevelLabel();

  document
    .getElementById("action-buttons-container")
    .classList.remove("hidden");
  document.getElementById("solver-bar-container").classList.add("hidden");
  document.getElementById("solver-bar-container").classList.remove("flex");

  // SHOW Top UI Elements
  document.getElementById("mode-selector").classList.remove("hidden");
  document.getElementById("mode-selector").classList.add("flex");
  document.getElementById("number-pad").classList.remove("hidden");
  document.getElementById("number-pad").classList.add("grid");

  puzzleStringInput.classList.remove("solver-active-textarea");
  requestAnimationFrame(() => {
    puzzleStringInput.style.height = "auto";
    puzzleStringInput.style.height = pxToRootRem(puzzleStringInput.scrollHeight);
  });

  updateSolverToggleButton();

  // Restore exactly from the pre-solver snapshot
  if (userBoardSnapshot) {
    boardState = cloneBoardState(userBoardSnapshot);
    drawnLines = JSON.parse(JSON.stringify(userLinesSnapshot || []));
  }

  highlightState = userHighlightStateSnapshot;
  highlightedDigit = userHighlightedDigitSnapshot;

  showMessage(t("ui_solver_exited_status"), "gray");

  TLG.onExitSolver();
  onBoardUpdated();

  // Resume the timer if a puzzle is actively loaded
  if (!timerInterval && currentPuzzleKey && timerWasRunningBeforeSolver) {
    startTimer(currentElapsedTime);
  }
}

async function enterViewAllTechniquesMode({ preserveList = false } = {}) {
  if (!isSolverMode) return false;
  if (
    solverSteps.length === 0 ||
    currentSolverStep === 0 ||
    currentSolverStep === solverSteps.length - 1
  ) {
    return false;
  }

  const step = solverSteps[currentSolverStep];
  if (!step) return false;

  isViewAllTechniquesMode = true;
  vatSelectedHint = null;
  updateSolverToggleButton();

  // Hide solver controls, show back button
  document.getElementById("solver-prev-btn").classList.add("hidden");
  document.getElementById("solver-next-btn").classList.add("hidden");
  document.getElementById("solver-view-all-btn").classList.add("hidden");
  document.getElementById("solver-step-fraction").classList.add("hidden");
  document.getElementById("solver-timeline-wrapper").classList.add("hidden");

  document
    .getElementById("solver-back-from-all-btn")
    .classList.remove("hidden");

  const visibleList = document.getElementById("solver-summary-list");
  const renderList = preserveList ? document.createElement("div") : visibleList;
  if (!preserveList) visibleList.innerHTML = "";

  // Initialize VAT state tracking
  vatCurrentBoard = step.board;
  vatCurrentPencils = step.pencils;
  vatActionsByTechId = new Map();
  vatActiveTechniques = getActiveTechniques();
  vatMaxLevel = Math.max(...vatActiveTechniques.map((t) => t.level || 0));

  // Determine the level of the currently viewed technique
  const currentTech = vatActiveTechniques.find(
    (t) => t.id === step.techId || (!step.techId && t.name === step.techName),
  );
  const currentLevel = currentTech ? currentTech.level || 0 : 0;

  // Calculate occurrences for the title (e.g., Grouped AIC (13/100))
  const vatTextEl = document.getElementById("vat-mode-text");
  if (vatTextEl) {
    vatTextEl.classList.remove("hidden");

    // Dynamically insert the Search Level Button next to the text
    let searchBtn = document.getElementById("vat-search-next-btn");
    if (!searchBtn) {
      searchBtn = document.createElement("button");
      searchBtn.id = "vat-search-next-btn";
      searchBtn.className =
        "ml-auto px-2 py-1 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 shadow-sm transition-colors";
      vatTextEl.parentElement.style.display = "flex";
      vatTextEl.parentElement.style.alignItems = "center";
      vatTextEl.parentElement.appendChild(searchBtn);
    }
  }

  // Set the next level up
  vatNextLevel = currentLevel + 1;

  if (typeof window.resetComplexFishMemo === "function") {
    window.resetComplexFishMemo();
  }

  // Execute the initial search (Current Level + Eliminate Candidates).
  // During a language refresh, build offscreen and swap only when complete.
  const completed = await searchAndAppendVatLevel(currentLevel, true, {
    list: renderList,
  });
  if (preserveList && completed) {
    visibleList.replaceChildren(...renderList.childNodes);
  }
  return completed;
}

function exitViewAllTechniquesMode(skipRender = false) {
  vatSearchRunId++;

  isViewAllTechniquesMode = false;
  vatSelectedHint = null;
  updateSolverToggleButton();

  // Restore solver controls and hide VAT text
  document.getElementById("solver-prev-btn").classList.remove("hidden");
  document.getElementById("solver-next-btn").classList.remove("hidden");
  document.getElementById("solver-view-all-btn").classList.remove("hidden");

  document.getElementById("solver-back-from-all-btn").classList.add("hidden");
  document.getElementById("vat-mode-text").classList.add("hidden");

  document.getElementById("solver-step-fraction").classList.remove("hidden");
  document.getElementById("solver-timeline-wrapper").classList.remove("hidden");

  const searchBtn = document.getElementById("vat-search-next-btn");
  if (searchBtn) searchBtn.classList.add("hidden");

  // Restore normal solver summary
  if (!skipRender) {
    buildSolverSummary();
    renderSolverStep(currentSolverStep);
  }
}

async function refreshSolverAfterLanguageChange() {
  if (!isSolverMode || solverSteps.length === 0) return;

  const wasViewAllTechniquesMode = isViewAllTechniquesMode;
  const previousStepIndex = currentSolverStep;
  const baseStep = solverSteps[0];
  const solverBar = document.getElementById("solver-bar-container");
  const solverToggleBtn = document.getElementById("toggle-solver-mode-btn");
  const previousPointerEvents = solverBar?.style.pointerEvents || "";

  isSolverLanguageRefreshInProgress = true;
  if (solverBar) solverBar.style.pointerEvents = "none";
  if (solverToggleBtn) solverToggleBtn.disabled = true;

  if (wasViewAllTechniquesMode) {
    // Invalidate the old search without exposing the intermediate Solver UI.
    vatSearchRunId++;
    vatSelectedHint = null;

    markVatSearchButtonBusy(document.getElementById("vat-search-next-btn"));
  }

  try {
    const refreshId = ++currentEvaluationId;
    techniqueResultCache.clear();
    boardState = cloneToBoardState(baseStep.board, baseStep.pencils);

    await evaluateBoardDifficulty({ waitForFrame: false, force: true });
    if (refreshId !== currentEvaluationId) return;

    buildSolverTimeline();

    const targetStepIndex = Math.min(previousStepIndex, solverSteps.length - 1);

    if (wasViewAllTechniquesMode) {
      // Render and re-enter VAT in the same task, so the normal Solver list
      // is never painted between the old and newly localized VAT views.
      isViewAllTechniquesMode = false;
      renderSolverStep(targetStepIndex);
      await enterViewAllTechniquesMode({ preserveList: true });
    } else {
      buildSolverSummary();
      renderSolverStep(targetStepIndex);
    }
  } finally {
    isSolverLanguageRefreshInProgress = false;
    if (solverBar) solverBar.style.pointerEvents = previousPointerEvents;
    if (solverToggleBtn) solverToggleBtn.disabled = false;
  }
}

async function applyVatAndReevaluate() {
  if (!isViewAllTechniquesMode || !vatSelectedHint) return;

  // 0. Update base boardState to match the current solver step BEFORE applying the hint
  const currentStep = solverSteps[currentSolverStep];

  // FIX: Changed from currentStep.boardSnapshot to currentStep.board and currentStep.pencils
  if (currentStep && currentStep.board && currentStep.pencils) {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        boardState[r][c].value = currentStep.board[r][c];
        boardState[r][c].pencils = new Set(currentStep.pencils[r][c]);
      }
    }
  }

  // 1. Apply the hint to boardState
  const result = vatSelectedHint;
  if (result.type === "place") {
    boardState[result.r][result.c].value = result.num;
    boardState[result.r][result.c].pencils.clear();
    for (let i = 0; i < 9; i++) {
      boardState[result.r][i].pencils.delete(result.num);
      boardState[i][result.c].pencils.delete(result.num);
    }
    const boxR = Math.floor(result.r / 3) * 3,
      boxC = Math.floor(result.c / 3) * 3;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        boardState[boxR + i][boxC + j].pencils.delete(result.num);
  } else if (result.type === "remove") {
    result.cells.forEach(({ r, c, num }) =>
      boardState[r][c].pencils.delete(num),
    );
  }

  // 2. Clear current step drawings/colors
  clearColorAnnotations();
  drawnLines = [];
  drawingState = null;

  // 3. Reset VAT state without re-rendering old state
  exitViewAllTechniquesMode(true);
  currentSolverStep = 0;

  // 4. Re-evaluate
  if (lampEvaluationTimeout) clearTimeout(lampEvaluationTimeout);
  const evalId = ++currentEvaluationId;
  showMessage("Re-evaluating from new state...", "blue");

  techniqueResultCache.clear();

  // FIX: Pass force: true to bypass the early return in evaluateBoardDifficulty
  await evaluateBoardDifficulty({ waitForFrame: false, force: true });

  if (currentEvaluationId !== evalId) return;

  enterSolverModeUI();
}

// Inside sudoku_ui.js

/**
 * Groups Find-All results by technique and resulting action, so several chains
 * that eliminate the same candidates collapse into one expandable row.
 */
function collectVatHints(tech, results) {
  const found = Array.isArray(results)
    ? results
    : results && results.change
      ? [results]
      : [];
  const actionsOf = (result) =>
    result.type === "place"
      ? [`${result.r},${result.c}=${result.num}`]
      : (result.cells || []).map((cell) => `${cell.r},${cell.c},${cell.num}`);
  const lowerActions = SudokuTechniqueCatalog.getLowerIds(tech.id)
    .map((id) => vatActionsByTechId.get(id))
    .filter(Boolean);
  const isNew = (action) => !lowerActions.some((set) => set.has(action));

  if (!vatActionsByTechId.has(tech.id)) {
    vatActionsByTechId.set(tech.id, new Set());
  }
  const ownActions = vatActionsByTechId.get(tech.id);

  const hints = [];
  for (const result of found) {
    const actions = actionsOf(result);
    if (actions.length > 0 && !actions.some(isNew)) continue;
    for (const action of actions) ownActions.add(action);
    hints.push({ tech, result });
  }
  return hints;
}

function groupVatHints(hints) {
  const groupedHints = new Map();

  hints.forEach((item) => {
    // Format the action string to serve as part of the group key
    const actionStr = formatResultAction(item.result);
    const displayName = item.result.hint?.name || item.tech.name;

    const groupKey = `${item.tech.id || item.tech.name}::${displayName}::${actionStr}`;

    if (!groupedHints.has(groupKey)) {
      groupedHints.set(groupKey, {
        tech: item.tech,
        displayName,
        actionStr: actionStr,
        items: [],
      });
    }
    groupedHints.get(groupKey).items.push(item);
  });

  return groupedHints;
}

function renderVatSelectedHint(srcBoard, srcPencils) {
  boardState = cloneToBoardState(srcBoard, srcPencils);
  drawnLines = [];
  clearAllColors();
  if (vatSelectedHint) {
    if (!TLG.isActive()) techniques._applyResultVisuals(vatSelectedHint);
    showMessage(vatSelectedMessage, "blue");
  }
  renderBoard();
  renderLines();
  renderPuzzleLevelLabel();
  TLG.onSolverStepRendered();
}

/**
 * Renders the two-level View All Techniques accordion into `list`.
 * `getBoardSource` is read at click time and returns the [board, pencils] a
 * sub-row restores before painting its own visuals.
 */
function renderVatHintGroups(list, groupedHints, isDark, getBoardSource) {
  groupedHints.forEach((group) => {
    // --- LEVEL 1: Parent Group (Technique + Action) ---
    const parentRow = document.createElement("div");
    parentRow.className =
      "flex flex-col gap-0.5 p-1.5 border-b border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors";

    // Header container (always visible)
    const headerDiv = document.createElement("div");
    headerDiv.className = "flex justify-between items-center";

    // Tech & Action text
    const techInfoDiv = document.createElement("div");
    const techNameEl = document.createElement("div");
    techNameEl.className = "font-bold text-[0.75rem]";
    techNameEl.style.color = getThemeColor(group.tech.level);
    techNameEl.textContent = group.displayName;

    const actionEl = document.createElement("div");
    actionEl.className = "text-[0.6875rem] opacity-90";
    actionEl.textContent = group.actionStr;

    techInfoDiv.appendChild(techNameEl);
    techInfoDiv.appendChild(actionEl);

    // Accordion Toggle Icon
    const toggleIcon = document.createElement("div");
    toggleIcon.className = "text-[0.625rem] opacity-60";
    toggleIcon.textContent = `▼ (${group.items.length})`;

    headerDiv.appendChild(techInfoDiv);
    headerDiv.appendChild(toggleIcon);
    parentRow.appendChild(headerDiv);

    // --- LEVEL 2: Sub-list Container (Specific Chains/Paths) ---
    const subListContainer = document.createElement("div");
    subListContainer.className = "hidden flex-col gap-1 mt-1 pl-2 border-l-2";
    subListContainer.style.borderLeftColor = getThemeColor(group.tech.level);

    group.items.forEach((subItem, index) => {
      const childRow = document.createElement("div");
      childRow.className =
        "text-[0.625rem] opacity-85 p-1 rounded-[3px] cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors";

      // Hide items beyond the first 3
      if (index >= 3) {
        childRow.classList.add("hidden", "vat-extra-item");
      }

      // Show the specific chain detail, fallback to variation number
      const detail = subItem.result.hint?.detail || "";
      childRow.textContent = detail || `Path variation ${index + 1}`;

      // Click on sub-item applies visuals
      childRow.addEventListener("click", (e) => {
        e.stopPropagation(); // Prevent the parent click event from firing

        vatSelectedHint = subItem.result;
        vatSelectedMessage = `${group.displayName}: ${detail} => ${group.actionStr}`;
        updateSolverToggleButton();

        // Highlight active sub-row globally. Rows may have been built in a
        // detached container, so query the list that is actually on screen.
        const activeList = document.getElementById("solver-summary-list");
        Array.from(activeList.querySelectorAll(".active-sub-row")).forEach(
          (c) => {
            c.classList.remove("active-sub-row");
            c.style.backgroundColor = "transparent";
          },
        );

        childRow.classList.add("active-sub-row");
        childRow.style.backgroundColor = isDark
          ? "rgba(255,255,255,0.15)"
          : "rgba(0,0,0,0.08)";

        renderVatSelectedHint(...getBoardSource());
      });

      subListContainer.appendChild(childRow);
    });

    // Add Show More button if there are more than 3 items
    if (group.items.length > 3) {
      const showMoreBtn = document.createElement("div");
      showMoreBtn.className =
        "text-[0.625rem] p-1 rounded-[3px] cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-blue-600 dark:text-blue-400 font-semibold text-center";
      showMoreBtn.textContent = t(
        "ui_show_more_results",
        group.items.length - 3,
      );

      showMoreBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const extraItems = subListContainer.querySelectorAll(".vat-extra-item");
        extraItems.forEach((item) => {
          item.classList.remove("hidden");
        });
        showMoreBtn.remove(); // Remove the button after expanding
      });

      subListContainer.appendChild(showMoreBtn);
    }

    parentRow.appendChild(subListContainer);

    // Toggle logic for the Parent row
    parentRow.addEventListener("click", () => {
      const isHidden = subListContainer.classList.contains("hidden");
      subListContainer.classList.toggle("hidden", !isHidden);
      subListContainer.classList.toggle("flex", isHidden);
      toggleIcon.textContent = isHidden
        ? `▲ (${group.items.length})`
        : `▼ (${group.items.length})`;

      // Convenience: If there is only 1 path and we are opening it, auto-click it to show the visuals instantly
      if (isHidden && group.items.length === 1) {
        subListContainer.firstChild.click();
      }
    });

    list.appendChild(parentRow);
  });
}

/** Puts the VAT "search next level" button into its busy state. */
function markVatSearchButtonBusy(searchBtn) {
  if (!searchBtn) return;
  searchBtn.textContent = t("ui_preparing_search_status");
  searchBtn.disabled = true;
  searchBtn.classList.remove("hidden");
  searchBtn.classList.add("opacity-50", "cursor-wait");
}

async function buildViewAllTechniquesList(step) {
  const list = document.getElementById("solver-summary-list");
  list.innerHTML = ""; // Clear current summary

  const board = step.board;
  const pencils = step.pencils;
  const activeTechniques = getActiveTechniques();
  let allHints = [];
  vatActionsByTechId = new Map();

  // 1. Gather all hints from techniques
  for (const tech of activeTechniques) {
    if (typeof tech.func === "function") {
      // Pass true for the findAll parameter
      const results = getBlossomWorkerKind(tech.func)
        ? await runBlossomTechniqueInWorker(tech.func, board, pencils, true)
        : tech.func(board, pencils, true);

      allHints.push(...collectVatHints(tech, results));
    }
  }

  if (allHints.length === 0) {
    const msg = document.createElement("div");
    msg.className =
      "p-2 text-sm text-gray-500 dark:text-gray-300 italic text-center dark:hover:bg-gray-700";
    msg.textContent = t("ui_no_technique_for_state");
    list.appendChild(msg);
    return;
  }

  const isDark = document.documentElement.classList.contains("dark");

  // 2. First Level Grouping: Group by Technique Name + Action String
  const groupedHints = groupVatHints(allHints);

  // 3. Render the grouped Level 1 and Level 2 lists
  renderVatHintGroups(list, groupedHints, isDark, () => [board, pencils]);
}

async function searchAndAppendVatLevel(
  levelToSearch,
  includeEliminate = false,
  { list = document.getElementById("solver-summary-list") } = {},
) {
  const runId = ++vatSearchRunId;
  // 1. MOVE CALCULATION TO THE TOP
  const step = solverSteps[currentSolverStep];
  const currentTechIndex = vatActiveTechniques.findIndex(
    (t) => t.id === step.techId || (!step.techId && t.name === step.techName),
  );
  const currentLevel =
    currentTechIndex !== -1
      ? vatActiveTechniques[currentTechIndex].level || 0
      : 0;

  // Gather techniques matching the target level
  let techsToSearch = vatActiveTechniques.filter((t, index) => {
    if (t.level !== levelToSearch) return false;
    if (levelToSearch === currentLevel && index < currentTechIndex)
      return false;
    return true;
  });

  // Always prepend t("ui_eliminate_cands") if requested
  if (includeEliminate) {
    const elimTech = vatActiveTechniques.find(
      (tech) => tech.name === t("ui_eliminate_cands"),
    );
    if (elimTech && !techsToSearch.includes(elimTech)) {
      techsToSearch.unshift(elimTech);
    }
  }

  // 3. UPDATE UI BEFORE LOCKING THREAD
  const searchBtn = document.getElementById("vat-search-next-btn");
  markVatSearchButtonBusy(searchBtn);

  const vatTextEl = document.getElementById("vat-mode-text");
  if (vatTextEl) {
    vatTextEl.textContent = "";
  }

  const isDark = document.documentElement.classList.contains("dark");

  let newHints = [];

  // Run techniques one at a time.
  for (const tech of techsToSearch) {
    const shouldContinue = await updateVatSearchingButton(
      searchBtn,
      tech.name,
      runId,
    );

    // The user left VAT mode or another search replaced this one.
    if (!shouldContinue) {
      return false;
    }

    if (typeof tech.func !== "function") {
      continue;
    }

    try {
      // The button now visibly contains this exact technique name.
      const results = getBlossomWorkerKind(tech.func)
        ? await runBlossomTechniqueInWorker(
            tech.func,
            vatCurrentBoard,
            vatCurrentPencils,
            true,
          )
        : tech.func(vatCurrentBoard, vatCurrentPencils, true);

      if (runId !== vatSearchRunId || !isViewAllTechniquesMode) return false;

      newHints.push(...collectVatHints(tech, results));
    } catch (error) {
      console.error(`Find All failed in "${tech.name}":`, error);
    }
  }

  // Do not render stale results from an older search.
  if (runId !== vatSearchRunId || !isViewAllTechniquesMode) {
    return false;
  }

  // Render results
  if (newHints.length === 0 && list.children.length === 0) {
    const msg = document.createElement("div");
    msg.id = "vat-no-tech-msg";
    msg.className =
      "p-2 text-sm text-gray-500 dark:text-gray-300 italic text-center dark:hover:bg-gray-700";
    msg.textContent = t("ui_no_technique_found");
    list.appendChild(msg);
  } else if (newHints.length > 0) {
    const noMsg = list.querySelector("#vat-no-tech-msg");
    if (noMsg) noMsg.remove();

    // --- 1. First Level Grouping: Group by Technique Name + Action String ---
    const groupedHints = groupVatHints(newHints);

    // --- 2. Render the grouped Level 1 and Level 2 lists ---
    renderVatHintGroups(list, groupedHints, isDark, () => [
      vatCurrentBoard,
      vatCurrentPencils,
    ]);
  }

  // Update the UI Button for the next level search
  if (searchBtn) {
    searchBtn.disabled = false;
    searchBtn.classList.remove("opacity-50", "cursor-wait");

    if (vatNextLevel <= vatMaxLevel) {
      searchBtn.textContent = t("ui_search_level_btn", vatNextLevel);
      searchBtn.onclick = () => {
        const nextLvlToRun = vatNextLevel;
        vatNextLevel++;

        void searchAndAppendVatLevel(nextLvlToRun, true);
      };
      searchBtn.classList.remove("hidden");
    } else {
      // No more levels left to search
      searchBtn.classList.add("hidden");
    }
  }
  return true;
}

// Helper function using your existing preference logic
function getActiveTechniqueOrder() {
  return getActiveTechniques().map((tech) => tech.id);
}

function buildSolverTimeline() {
  const timeline = document.getElementById("solver-timeline");
  timeline.innerHTML = "";

  const isDarkMode = document.documentElement.classList.contains("dark");

  solverSteps.forEach((step) => {
    const segment = document.createElement("div");
    // Force CSS flex constraints so colors map uniformly
    segment.style.flex = "1 1 0%";
    segment.style.height = "100%";
    segment.style.minWidth = "0";

    let bgColor = isDarkMode ? "#111827" : "#000000";
    if (step.type === "step") {
      bgColor = getThemeColor(step.level);

      // --- UPDATED: Exceptions for Level 0 Timeline Bar in BOTH modes ---
      if (step.level === 0) {
        bgColor = isDarkMode ? "#4b5563" : "#e5e7eb";
      }
      // ------------------------------------------------------------------
    } else if (step.type === "done") {
      bgColor = "#22c55e"; // green
    } else if (step.type === "bruteforce")
      bgColor = "#ef4444"; // red
    else if (step.type === "summary") bgColor = "#6b7280"; // gray

    segment.style.backgroundColor = bgColor;
    timeline.appendChild(segment);
  });
}

/**
 * Writes the score readout, preferring the puzzle's published score, then the
 * locally evaluated one, and falling back to `fallback` when neither exists.
 */
function setPuzzleScoreText(suffix, fallback) {
  if (currentPuzzleScore > 0) {
    puzzleScoreEl.textContent = `~${currentPuzzleScore}${suffix}`;
  } else if (customScoreEvaluated > 0) {
    puzzleScoreEl.textContent = `~${customScoreEvaluated}${suffix}`;
  } else {
    puzzleScoreEl.textContent = fallback;
  }
}

function renderSolverStep(index) {
  if (isViewAllTechniquesMode) return;
  if (index < 0 || index >= solverSteps.length) return;
  currentSolverStep = index;
  const step = solverSteps[index];

  // UI Updates - Applying strict left padding for alignment
  const curStr = String(index + 1).padStart(3, " ");
  const totStr = String(solverSteps.length).padStart(2, " ");
  document.getElementById("solver-step-fraction").textContent =
    `${curStr}/ ${totStr}`;

  // Position the Focus Bar
  const focusBar = document.getElementById("solver-focus-bar");
  if (focusBar) {
    const percentage = ((index + 0.5) / solverSteps.length) * 100;
    focusBar.style.left = `${percentage}%`;
  }

  // Visually block the VAT (View All Techniques) button on first and last steps
  const vatBtn = document.getElementById("solver-view-all-btn");
  if (vatBtn) {
    if (index === 0 || index === solverSteps.length - 1) {
      vatBtn.disabled = true;
      vatBtn.classList.add("opacity-50", "cursor-not-allowed");
    } else {
      vatBtn.disabled = false;
      vatBtn.classList.remove("opacity-50", "cursor-not-allowed");
    }
  }

  // Highlight active segment visually
  const timeline = document.getElementById("solver-timeline");
  Array.from(timeline.children).forEach((child, i) => {
    if (i === index) {
      child.style.filter = "brightness(1.5)";
      child.style.opacity = "1";
    } else {
      child.style.filter = "none";
      child.style.opacity = "0.75";
    }
  });

  const list = document.getElementById("solver-summary-list");
  Array.from(list.children).forEach((row) => {
    const rowTechId = row.dataset.techId || row.dataset.tech;
    const stepTechId = step.techId || step.techName;
    if (rowTechId === stepTechId) {
      const isDark = document.documentElement.classList.contains("dark");

      // Apply highlight
      row.style.backgroundColor = isDark
        ? "rgba(255,255,255,0.15)"
        : "rgba(0,0,0,0.04)"; // Extremely faint, barely-there gray for light mode

      // Remove brightness filter in light mode to keep colored text (like yellow) pure and readable
      row.style.filter = isDark ? "brightness(1.2)" : "none";

      // Auto-scroll to center the row smoothly
      const listRect = list.getBoundingClientRect();
      const rowRect = row.getBoundingClientRect();

      // Add a small 5px buffer to prevent jittering boundaries
      if (
        rowRect.top < listRect.top + 5 ||
        rowRect.bottom > listRect.bottom - 5
      ) {
        // Calculate the exact scroll distance needed using viewport coordinates
        const distanceToCenter =
          rowRect.top - listRect.top - listRect.height / 2 + rowRect.height / 2;

        list.scrollBy({
          top: distanceToCenter,
          behavior: "smooth",
        });
      }
    } else {
      // Remove highlight from others
      row.style.backgroundColor = "transparent";
      row.style.filter = "none";
    }
  });
  // Apply Board State
  boardState = cloneToBoardState(step.board, step.pencils);
  drawnLines = [];
  drawingState = null;

  let msg = "";
  let msgColor = "blue";
  const star = hasCustomPreferences() ? "*" : "";

  if (step.type === "summary") {
    highlightedDigit = null;
    highlightState = 0;

    const isBruteForce =
      solverSteps[solverSteps.length - 1].type === "bruteforce";

    if (isBruteForce) {
      msg = t("ui_unknown_eval_result", star, star);
    } else {
      msg = t("ui_eval_result", step.level, star, step.score, star);
    }
    msgColor = "green";

    // Level 12 records no score, and a lone star would annotate nothing.
    setPuzzleScoreText(` (${lastValidScore}${star})`, "");
  } else if (step.type === "done") {
    msg = onlyOneCellTarget
      ? t("ui_only_one_cell_solved", "")
      : t("ui_puzzle_fully_solved");
    msgColor = "green";
    setPuzzleScoreText(` (0${star})`, `(0${star})`);
  } else if (step.type === "bruteforce") {
    msg = t(
      onlyOneCellTarget
        ? "ui_only_one_cell_fallback"
        : "ui_solver_fallback_solution",
    );
    msgColor = "red";
  } else if (step.type === "step") {
    const h = step.result.hint;

    const displayScore = step.cumulativeScore ?? lastValidScore;
    setPuzzleScoreText(` (${lastValidScore - displayScore}${star})`, "");

    const actionStr = formatResultAction(step.result);
    msg = `${h.name}: ${h.detail || ""} => ${actionStr}`;
    if (!TLG.isActive()) techniques._applyResultVisuals(step.result);
  }

  showMessage(msg, msgColor);
  renderBoard();
  renderLines();
  renderPuzzleLevelLabel();
  TLG.onSolverStepRendered();
}

function buildSolverSummary() {
  const list = document.getElementById("solver-summary-list");
  list.innerHTML = "";

  if (!list.dataset.dragSetup) {
    list.dataset.dragSetup = "true";
    list.style.overscrollBehavior = "contain";

    list.style.userSelect = "none";

    let isDraggingList = false;
    let startY, scrollTop;
    list.style.cursor = "grab";

    list.addEventListener("mousedown", (e) => {
      isDraggingList = true;
      list.style.cursor = "grabbing";
      startY = e.pageY - list.offsetTop;
      scrollTop = list.scrollTop;
    });
    window.addEventListener("mouseup", () => {
      isDraggingList = false;
      list.style.cursor = "grab";
    });
    window.addEventListener("mousemove", (e) => {
      if (!isDraggingList) return;
      e.preventDefault();
      const y = e.pageY - list.offsetTop;
      const walk = (y - startY) * 0.05; // DECREASED multiplier for significantly slower drag
      list.scrollTop = scrollTop - walk;
    });
  }

  const counts = {};
  solverSteps.forEach((step) => {
    if (step.type === "step") {
      const techId = step.techId || step.techName;
      if (!counts[techId]) {
        counts[techId] = {
          count: 0,
          name: step.techName,
          level: step.level,
          baseScore: step.score,
          rank: step.rank,
        };
      }
      counts[techId].count++;
    }
  });

  const sortedTechs = Object.keys(counts).sort(
    (a, b) => counts[a].rank - counts[b].rank,
  );
  let maxLevel = 0; // Fallback tracker

  sortedTechs.forEach((techId) => {
    const data = counts[techId];
    const tech = data.name;
    const totalScore = data.count * data.baseScore;
    if (data.level > maxLevel) maxLevel = data.level;
    const color = getThemeColor(data.level);

    // Main Container
    const row = document.createElement("div");
    row.dataset.techId = techId; // Stable tag for highlighting
    row.className =
      "flex items-center gap-2 py-0.5 px-1 rounded transition-[background-color,filter] duration-200 font-bold cursor-pointer text-[0.6875rem] tracking-[0.025em] whitespace-pre dark:hover:bg-gray-700!";

    row.addEventListener("click", () => {
      // 1. Find all indices where this technique was used
      const occurrences = [];
      solverSteps.forEach((step, index) => {
        if (step.type === "step" && (step.techId || step.techName) === techId) {
          occurrences.push(index);
        }
      });

      if (occurrences.length === 0) return;

      let targetIndex = occurrences[0]; // Default to the first occurrence

      // 2. If already focused on this technique, jump to the next one
      const currentStepObj = solverSteps[currentSolverStep];
      if (
        currentStepObj &&
        currentStepObj.type === "step" &&
        (currentStepObj.techId || currentStepObj.techName) === techId
      ) {
        const currentIndexInList = occurrences.indexOf(currentSolverStep);
        if (currentIndexInList !== -1) {
          // Cycle to the next occurrence, wrapping back to the start if at the end
          const nextIndex = (currentIndexInList + 1) % occurrences.length;
          targetIndex = occurrences[nextIndex];
        }
      }

      // 3. Move the solver
      renderSolverStep(targetIndex);
    });

    row.style.color = color;

    // 1. Fixed Width Count Multiplier
    const countEl = document.createElement("div");
    countEl.className = "font-fira w-8 text-right shrink-0 opacity-90";
    countEl.textContent = `${String(data.count).padStart(2, " ")}`;

    // 2. Separator Dot
    const dotEl = document.createElement("div");
    dotEl.className = "opacity-75 shrink-0";
    dotEl.textContent = "·";

    const useShortTech = window.innerWidth >= 880;

    const shortTech = tech
      .replace(/Almost Locked Set/g, "ALS")
      .replace(/Almost Hidden Set/g, "AHS")
      .replace(/Alternating Inference Chain/g, "AIC");

    // 3. Technique Name (Fluid Width)
    const nameEl = document.createElement("div");
    nameEl.className = "grow overflow-hidden text-ellipsis";
    nameEl.textContent = useShortTech ? shortTech : tech;

    // 4. Fixed Width Score String
    const scoreEl = document.createElement("div");
    scoreEl.className = "font-fira text-right shrink-0 opacity-90";
    const baseStr = String(data.baseScore).padStart(3, " ");
    const totalStr = String(totalScore).padStart(4, " "); // 4 digits for big numbers
    scoreEl.innerHTML = `<span class="opacity-50">${baseStr} = </span>${totalStr}`;

    row.appendChild(countEl);
    row.appendChild(dotEl);
    row.appendChild(nameEl);
    row.appendChild(scoreEl);
    list.appendChild(row);
  });
  const lastStep = solverSteps[solverSteps.length - 1];
  if (lastStep && lastStep.type === "bruteforce") {
    const isDarkMode = document.documentElement.classList.contains("dark");

    const row = document.createElement("div");
    row.dataset.techId = "bruteforce";
    row.className =
      "flex items-center gap-2 py-0.5 px-1 rounded transition-[background-color,filter] duration-200 font-bold cursor-pointer text-[#ef4444] text-[0.6875rem] tracking-[0.025em] whitespace-pre dark:hover:bg-gray-700!";

    // Clicking it jumps to the very last step
    row.addEventListener("click", () => {
      renderSolverStep(solverSteps.length - 1);
    });

    const countEl = document.createElement("div");
    countEl.className = "w-8 text-right shrink-0 opacity-90";
    countEl.textContent = ` 1`;

    const dotEl = document.createElement("div");
    dotEl.className = "opacity-75 shrink-0";
    dotEl.textContent = "·";

    const nameEl = document.createElement("div");
    nameEl.className = "grow overflow-hidden text-ellipsis";
    nameEl.textContent = t("ui_brute_force_name");

    const scoreEl = document.createElement("div");
    scoreEl.className =
      "font-fira grid grid-cols-[3ch_3ch_4ch] items-center text-right shrink-0 opacity-90";
    // Visually match the alignment of the standard score elements
    scoreEl.innerHTML = `<span class="flex justify-center opacity-50"><img class="block h-3 w-auto" src="sudoku/bruteforce.svg"></span><span class="text-center opacity-50">=</span><span class="flex justify-end"><img class="block h-3 w-auto" src="sudoku/bruteforce.svg"></span>`;

    row.appendChild(countEl);
    row.appendChild(dotEl);
    row.appendChild(nameEl);
    row.appendChild(scoreEl);
    list.appendChild(row);
  }
}

function cloneToBoardState(vBoard, vPencils) {
  const newState = createEmptyBoardState();

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      newState[r][c].value = vBoard[r][c];
      newState[r][c].pencils = new Set(vPencils[r][c]);
      const idx = r * 9 + c;
      const char = initialPuzzleString[idx];
      if (char >= "1" && char <= "9") {
        newState[r][c].isGiven = true;
      }
    }
  }
  return newState;
}

function setupTimelineDragging() {
  const wrapper = document.getElementById("solver-timeline-wrapper");
  if (!wrapper || wrapper.dataset.dragBound === "true") return;
  wrapper.dataset.dragBound = "true";

  let isDragging = false;

  const updateFromEvent = (e) => {
    const rect = wrapper.getBoundingClientRect();
    let clientX = e.touches ? e.touches[0].clientX : e.clientX;
    let x = clientX - rect.left;
    x = Math.max(0, Math.min(x, rect.width));

    const percentage = x / rect.width;
    let index = Math.floor(percentage * solverSteps.length);
    if (index >= solverSteps.length) index = solverSteps.length - 1;

    if (currentSolverStep !== index) {
      renderSolverStep(index);
    }
  };

  // Mouse events
  wrapper.addEventListener("mousedown", (e) => {
    isDragging = true;
    updateFromEvent(e);
  });
  window.addEventListener("mousemove", (e) => {
    if (isDragging) updateFromEvent(e);
  });
  window.addEventListener("mouseup", () => {
    isDragging = false;
  });

  // Touch events for mobile
  wrapper.addEventListener(
    "touchstart",
    (e) => {
      isDragging = true;
      updateFromEvent(e);
    },
    { passive: true },
  );
  window.addEventListener(
    "touchmove",
    (e) => {
      if (isDragging) updateFromEvent(e);
    },
    { passive: true },
  );
  window.addEventListener("touchend", () => {
    isDragging = false;
  });
}

const MESSAGE_COLORS = {
  red: "text-red-600 dark:text-[#f87171]",
  green: "text-green-600 dark:text-green-400",
  blue: "text-blue-500 dark:text-blue-300",
  gray: "text-gray-600 dark:text-gray-200",
  orange: "text-orange-500 dark:text-orange-400",
};
const MESSAGE_COLOR_CLASSES = Object.values(MESSAGE_COLORS).join(" ").split(" ");

function showMessage(text, color) {
  messageArea.innerHTML = "";
  messageArea.innerHTML = `<span>${text}</span>`;
  messageArea.classList.replace("text-sm", "text-xs");
  messageArea.classList.remove(...MESSAGE_COLOR_CLASSES);
  messageArea.classList.add(
    ...(MESSAGE_COLORS[color] || MESSAGE_COLORS.gray).split(" "),
  );
}

// A storage layer that refuses to record leaves the board intact but the
// progress unsaved. Say so, but not on every keystroke -- the writes are
// debounced per edit and a blocked storage stays blocked.
const STORAGE_FAILURE_NOTICE_INTERVAL_MS = 30000;
let lastStorageFailureNotice = 0;

function notifyStorageWriteFailed() {
  const now = Date.now();
  if (now - lastStorageFailureNotice < STORAGE_FAILURE_NOTICE_INTERVAL_MS) {
    return;
  }
  lastStorageFailureNotice = now;
  showMessage(t("ui_storage_write_failed"), "orange");
}

// --- SOLVER ENGINE PROGRESS READOUT ---
const SOLVER_PROGRESS_DELAY_MS = 40; // stay silent for fast evaluations
const SOLVER_PROGRESS_INTERVAL_MS = 120; // repaint cadence while solving
const SOLVER_PROGRESS_FRAME_TIMEOUT_MS = 50; // fallback when no frame comes

// Waiting on an animation frame is what actually gets the readout painted;
// a plain setTimeout only queues the next task, which the solver fills again
// right away. The timer is a safety net: a hidden tab never fires rAF.
function yieldForSolverProgress() {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, SOLVER_PROGRESS_FRAME_TIMEOUT_MS);
    requestAnimationFrame(() => {
      clearTimeout(timer);
      resolve();
    });
  });
}

function countRemainingCandidates(pencils) {
  let total = 0;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) total += pencils[r][c].size;
  }
  return total;
}

let solverProgressPrevHtml = null;
let solverProgressPrevClass = null;

function renderSolverProgress(remaining, total) {
  if (!messageArea.querySelector(".solver-progress")) {
    solverProgressPrevHtml = messageArea.innerHTML;
    solverProgressPrevClass = messageArea.className;
    messageArea.classList.remove(...MESSAGE_COLOR_CLASSES);
    messageArea.classList.add(...MESSAGE_COLORS.blue.split(" "));
  }
  messageArea.innerHTML =
    `<span class="solver-progress tabular-nums">` +
    t("solver_progress_remaining", remaining, total) +
    `</span>`;
}

function clearSolverProgress() {
  if (!messageArea.querySelector(".solver-progress")) return;
  // Put back whatever was showing before the readout took over.
  messageArea.innerHTML = solverProgressPrevHtml || "";
  if (solverProgressPrevClass !== null) {
    messageArea.className = solverProgressPrevClass;
  }
  solverProgressPrevHtml = null;
  solverProgressPrevClass = null;
}

function generateCompletionText(format = "discord") {
  const isDiscord = format === "discord";
  const title = isDiscord
    ? "[fsrs Daily Sudoku](https://fsrs.darksabun.club/sudoku.html)"
    : "fsrs Daily Sudoku";

  const dateVal = dateSelect.value;
  let puzzleDateStr = new Date().toISOString().slice(0, 10);
  if (dateVal && /^\d{8}$/.test(dateVal)) {
    puzzleDateStr = `${dateVal.slice(0, 4)}-${dateVal.slice(4, 6)}-${dateVal.slice(6, 8)}`;
  }

  const level = parseInt(levelSelect.value, 10);
  const levelWord = difficultyWords[level] || "Unknown";

  const levelInfo = [
    { emoji: isDiscord ? ":white_large_square:" : "⬜", color: "white" },
    { emoji: isDiscord ? ":green_square:" : "🟩", color: "green" },
    { emoji: isDiscord ? ":green_square:" : "🟩", color: "green" },
    { emoji: isDiscord ? ":yellow_square:" : "🟨", color: "yellow" },
    { emoji: isDiscord ? ":yellow_square:" : "🟨", color: "yellow" },
    { emoji: isDiscord ? ":yellow_square:" : "🟨", color: "yellow" },
    { emoji: isDiscord ? ":orange_square:" : "🟧", color: "orange" },
    { emoji: isDiscord ? ":red_square:" : "🟥", color: "red" },
    { emoji: isDiscord ? ":red_square:" : "🟥", color: "red" },
    { emoji: isDiscord ? ":purple_square:" : "🟪", color: "violet" },
    { emoji: isDiscord ? ":purple_square:" : "🟪", color: "violet" },
    { emoji: isDiscord ? ":blue_square:" : "🟦", color: "blue" },
  ];

  const colorHierarchy = {
    blue: 8,
    violet: 7,
    red: 6,
    orange: 5,
    yellow: 4,
    green: 3,
    white: 2,
  };

  const accomplishmentOrder = [
    { color: "violet", emoji: isDiscord ? ":purple_square:" : "🟪" },
    { color: "red", emoji: isDiscord ? ":red_square:" : "🟥" },
    { color: "orange", emoji: isDiscord ? ":orange_square:" : "🟧" },
    { color: "yellow", emoji: isDiscord ? ":yellow_square:" : "🟨" },
    { color: "green", emoji: isDiscord ? ":green_square:" : "🟩" },
    { color: "white", emoji: isDiscord ? ":white_large_square:" : "⬜" },
  ];

  const startingColor = levelInfo[level].color;
  const startingRank = colorHierarchy[startingColor] || 9;

  let levelStr = `${levelInfo[level].emoji} Level ${level} (${levelWord})`;

  // Append star if hints were never used
  if (!hadUsedHint) {
    levelStr += isDiscord ? " :star:" : " ⭐";
  }

  let timeDetails = "";
  for (const item of accomplishmentOrder) {
    const itemRank = colorHierarchy[item.color];
    if (itemRank < startingRank && lampTimestamps[item.color]) {
      let timeStr = formatTime(lampTimestamps[item.color]);
      if (isDiscord && timeStr.split(":").length > 2)
        timeStr = timeStr.replace(/:/g, "\\:");
      timeDetails += `\n${item.emoji} ${timeStr}`;
    }
  }

  let finalTimeStr = puzzleTimerEl.textContent;
  if (isDiscord && finalTimeStr.split(":").length > 2)
    finalTimeStr = finalTimeStr.replace(/:/g, "\\:");

  const checkEmoji = isDiscord ? ":ballot_box_with_check:" : "☑️";
  timeDetails += `\n${checkEmoji} ${finalTimeStr}`;

  let header = `${title} | ${puzzleDateStr}\n${levelStr}${timeDetails}\n`;

  // If format is plain text, append plain URL and return without grid
  if (!isDiscord) {
    header += `\nhttps://fsrs.darksabun.club/sudoku.html`;
    return header.trim();
  }
  if (!includeDiscordGrid) return header.trim();

  const digitMap = {
    1: ":one:",
    2: ":two:",
    3: ":three:",
    4: ":four:",
    5: ":five:",
    6: ":six:",
    7: ":seven:",
    8: ":eight:",
    9: ":nine:",
  };
  const emptySquare = ":blue_square:";
  let gridStr = "";
  for (let r = 0; r < 9; r++) {
    if (r > 0 && r % 3 === 0) gridStr += "\n";
    for (let c = 0; c < 9; c++) {
      if (c > 0 && c % 3 === 0) gridStr += " ";
      const char = initialPuzzleString[r * 9 + c];
      gridStr += digitMap[char] || emptySquare;
    }
    gridStr += "\n";
  }
  return header + "\n" + gridStr.trim();
}

/**
 * Formats milliseconds into a HH:MM:SS or MM:SS string.
 * @param {number} ms - The elapsed time in milliseconds.
 * @returns {string} The formatted time string.
 */
function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const formattedSeconds = String(seconds).padStart(2, "0");
  const formattedMinutes = String(minutes).padStart(2, "0");

  if (hours > 0) {
    const formattedHours = String(hours).padStart(2, "0");
    return `${formattedHours}:${formattedMinutes}:${formattedSeconds}`;
  } else {
    return `${formattedMinutes}:${formattedSeconds}`;
  }
}

function cloneBoardState(state) {
  return state.map((row) =>
    row.map((cell) => {
      // Create deep copies of arrays if multiple colors exist
      let clonedCellColor = cell.cellColor;
      if (Array.isArray(cell.cellColor)) clonedCellColor = [...cell.cellColor];

      let clonedPencilColors = new Map();
      cell.pencilColors.forEach((color, digit) => {
        clonedPencilColors.set(
          digit,
          Array.isArray(color) ? [...color] : color,
        );
      });

      return {
        value: cell.value,
        isGiven: cell.isGiven,
        pencils: new Set(cell.pencils),
        cellColor: clonedCellColor,
        pencilColors: clonedPencilColors,
        candCircles: new Map(cell.candCircles),
        candSlashes: new Map(cell.candSlashes),
      };
    }),
  );
}

function cloneDrawnLines(lines) {
  return lines.map((line) => ({ ...line }));
}

function cloneHistoryCell(cell) {
  const pencilColors = new Map();
  cell.pencilColors.forEach((color, digit) => {
    pencilColors.set(digit, Array.isArray(color) ? [...color] : color);
  });

  return {
    value: cell.value,
    isGiven: cell.isGiven,
    pencils: new Set(cell.pencils),
    cellColor: Array.isArray(cell.cellColor)
      ? [...cell.cellColor]
      : cell.cellColor,
    pencilColors,
    candCircles: new Map(cell.candCircles),
    candSlashes: new Map(cell.candSlashes),
  };
}

function areHistoryMarksEqual(a, b) {
  if (a.size !== b.size) return false;
  for (const [digit, color] of a) {
    if (!areHistoryColorsEqual(b.get(digit), color)) return false;
  }
  return true;
}

function areHistoryColorsEqual(a, b) {
  if (a === b) return true;
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
    return false;
  }
  return a.every((color, index) => color === b[index]);
}

function areHistoryCellsEqual(a, b) {
  if (a.value !== b.value || a.isGiven !== b.isGiven) return false;
  if (!areHistoryColorsEqual(a.cellColor, b.cellColor)) return false;
  if (a.pencils.size !== b.pencils.size) return false;
  for (const pencil of a.pencils) {
    if (!b.pencils.has(pencil)) return false;
  }
  if (a.pencilColors.size !== b.pencilColors.size) return false;
  for (const [digit, color] of a.pencilColors) {
    if (!areHistoryColorsEqual(color, b.pencilColors.get(digit))) return false;
  }
  if (!areHistoryMarksEqual(a.candCircles, b.candCircles)) return false;
  if (!areHistoryMarksEqual(a.candSlashes, b.candSlashes)) return false;
  return true;
}

function areHistoryLinesEqual(a, b) {
  return (
    a.r1 === b.r1 &&
    a.c1 === b.c1 &&
    a.n1 === b.n1 &&
    a.r2 === b.r2 &&
    a.c2 === b.c2 &&
    a.n2 === b.n2 &&
    a.color === b.color &&
    a.style === b.style
  );
}

function createHistorySnapshot() {
  return {
    boardState: cloneBoardState(boardState),
    drawnLines: cloneDrawnLines(drawnLines),
  };
}

function cloneHistorySnapshot(snapshot) {
  return {
    boardState: cloneBoardState(snapshot.boardState),
    drawnLines: cloneDrawnLines(snapshot.drawnLines),
  };
}

function createBoardChanges(before, after) {
  const changes = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (!areHistoryCellsEqual(before[r][c], after[r][c])) {
        changes.push({
          r,
          c,
          before: cloneHistoryCell(before[r][c]),
          after: cloneHistoryCell(after[r][c]),
        });
      }
    }
  }
  return changes;
}

function createLinePatch(before, after) {
  const sharedLength = Math.min(before.length, after.length);
  let prefixLength = 0;
  while (
    prefixLength < sharedLength &&
    areHistoryLinesEqual(before[prefixLength], after[prefixLength])
  ) {
    prefixLength++;
  }

  let suffixLength = 0;
  while (
    suffixLength < sharedLength - prefixLength &&
    areHistoryLinesEqual(
      before[before.length - 1 - suffixLength],
      after[after.length - 1 - suffixLength],
    )
  ) {
    suffixLength++;
  }

  const removed = before.slice(prefixLength, before.length - suffixLength);
  const added = after.slice(prefixLength, after.length - suffixLength);
  if (removed.length === 0 && added.length === 0) return null;

  return {
    index: prefixLength,
    removed: cloneDrawnLines(removed),
    added: cloneDrawnLines(added),
  };
}

function applyHistoryEntryToState(state, entry, direction) {
  const useBefore = direction === "undo";
  for (const change of entry.boardChanges || []) {
    state.boardState[change.r][change.c] = cloneHistoryCell(
      useBefore ? change.before : change.after,
    );
  }

  if (entry.linePatch) {
    const removed = useBefore ? entry.linePatch.added : entry.linePatch.removed;
    const added = useBefore ? entry.linePatch.removed : entry.linePatch.added;
    state.drawnLines.splice(
      entry.linePatch.index,
      removed.length,
      ...cloneDrawnLines(added),
    );
  }
}

function rebuildHistorySnapshot(targetIndex) {
  let checkpointIndex = targetIndex;
  while (checkpointIndex >= 0 && !history[checkpointIndex]?.checkpoint) {
    checkpointIndex--;
  }
  if (checkpointIndex < 0) return createHistorySnapshot();

  const snapshot = cloneHistorySnapshot(history[checkpointIndex].checkpoint);
  for (let i = checkpointIndex + 1; i <= targetIndex; i++) {
    applyHistoryEntryToState(snapshot, history[i], "redo");
  }
  return snapshot;
}

function getHistoryEntryDescription(entry) {
  let actionDesc = t("ui_undo_no_visible_changes");
  if (entry.boardChanges?.length) {
    const before = createEmptyBoardState();
    const after = createEmptyBoardState();
    for (const change of entry.boardChanges) {
      before[change.r][change.c] = change.before;
      after[change.r][change.c] = change.after;
    }
    actionDesc = getDiffDescription(before, after);
  }

  const lineDesc = entry.linePatch
    ? getLineDiffDescription(entry.linePatch.removed, entry.linePatch.added)
    : null;
  if (actionDesc === t("ui_undo_no_visible_changes") && lineDesc)
    return lineDesc;
  return lineDesc ? `${actionDesc}, ${lineDesc}` : actionDesc;
}

function captureHistoryEvaluationState() {
  return {
    lampColor: currentLampColor,
    lampLevel: currentLampLevel,
    vagueHint: vagueHintMessage,
    previousLampColor: previousLampColor,
    lastValidLampColor: lastValidLampColor,
    lampTimestamps: JSON.parse(JSON.stringify(lampTimestamps)),

    // Store both the numeric value and exact displayed text.
    lastValidScore: lastValidScore,
    scoreText: puzzleScoreEl.textContent,
  };
}

function saveState() {
  // Keep line removals caused by number/candidate changes in the same history step.
  pruneInvalidLines();

  if (historyIndex < history.length - 1) {
    history.length = historyIndex + 1;
  }

  const nextIndex = historyIndex + 1;
  const boardChanges = historyCurrentSnapshot
    ? createBoardChanges(historyCurrentSnapshot.boardState, boardState)
    : [];
  const linePatch = historyCurrentSnapshot
    ? createLinePatch(historyCurrentSnapshot.drawnLines, drawnLines)
    : null;
  const nextSnapshot = historyCurrentSnapshot || createHistorySnapshot();

  if (historyCurrentSnapshot) {
    applyHistoryEntryToState(
      nextSnapshot,
      { boardChanges, linePatch },
      "redo",
    );
  }

  const entry = {
    boardChanges,
    linePatch,
    checkpoint:
      !historyCurrentSnapshot || nextIndex % HISTORY_CHECKPOINT_INTERVAL === 0
        ? cloneHistorySnapshot(nextSnapshot)
        : null,
    ...captureHistoryEvaluationState(),
  };

  history.push(entry);
  historyIndex = nextIndex;
  historyCurrentSnapshot = nextSnapshot;
  updateUndoRedoButtons();
  schedulePuzzleProgressSave();
}

function onBoardUpdated(skipEvaluation = false) {
  pruneInvalidLines();

  // Cancel evaluations already in progress.
  currentEvaluationId++;

  renderBoard();
  renderLines();
  TLG.onBoardChanged();

  const isBoardValid = validateBoard();

  if (!isBoardValid) {
    updateLamp("black", { record: false });

    // Invalid boards do not call evaluateBoardDifficulty(),
    // so update the current history entry here.
    syncCurrentHistoryEvaluationState(currentEvaluationId);
  }

  // Important: clear this before the skipEvaluation return.
  if (lampEvaluationTimeout) {
    clearTimeout(lampEvaluationTimeout);
    lampEvaluationTimeout = null;
  }

  if (skipEvaluation || !isBoardValid) return;

  const scheduledEvaluationId = currentEvaluationId;

  lampEvaluationTimeout = setTimeout(() => {
    lampEvaluationTimeout = null;

    if (scheduledEvaluationId === currentEvaluationId) {
      evaluateBoardDifficulty();
    }
  }, 200);
}

/**
 * Stops the active timer interval.
 */
function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

/**
 * Resets global timer variables and clears the display.
 */
function resetTimerState() {
  stopTimer();
  startTime = null;
  currentElapsedTime = 0;
  puzzleTimerEl.textContent = "00:00";
}

/**
 * Starts the timer, continuing from a given initial time.
 * @param {number} initialMs - The time to start from, in milliseconds.
 */
function startTimer(initialMs = 0) {
  stopTimer(); // Ensure no other timers are running.

  // Ensure initialMs is a valid number.
  if (typeof initialMs !== "number" || initialMs < 0) {
    initialMs = 0;
  }

  // Set the start time relative to the elapsed time to ensure continuity.
  startTime = Date.now() - initialMs;
  currentElapsedTime = initialMs;
  puzzleTimerEl.textContent = formatTime(initialMs);

  // Create a new interval to update the timer every second.
  timerInterval = setInterval(() => {
    const elapsedMs = Date.now() - startTime;
    currentElapsedTime = elapsedMs;
    puzzleTimerEl.textContent = formatTime(elapsedMs);
  }, 1000);
}

/**
 * Saves the current timer's elapsed time into an in-session cache
 * before switching to a new puzzle.
 */
function savePuzzleTimer() {
  // If a puzzle was active, stop its timer and save its state.
  if (currentPuzzleKey) {
    stopTimer();
    puzzleTimers[currentPuzzleKey] = currentElapsedTime;
  }
}

/**
 * Loads the timer for the current puzzle. It prioritizes in-session saved
 * time, falling back to time saved in localStorage.
 * @param {number} savedTimeFromStorage - The elapsed time loaded from localStorage.
 */
function loadPuzzleTimer(savedTimeFromStorage) {
  resetTimerState();

  // Prioritize the time saved during the current session.
  const inSessionTime = puzzleTimers[currentPuzzleKey];

  // If we have an in-session time, use it; otherwise, use the time from storage.
  const timeToStart =
    typeof inSessionTime === "number" ? inSessionTime : savedTimeFromStorage;

  // MODIFIED: Set time but DO NOT start the interval automatically
  currentElapsedTime = timeToStart > 0 ? timeToStart : 0;
  puzzleTimerEl.textContent = formatTime(currentElapsedTime);
}

function activatePuzzleTimer(puzzleData, savedTime) {
  savePuzzleTimer();
  currentPuzzleKey = puzzleData
    ? `${puzzleData.date}-${puzzleData.level}`
    : null;

  // A file-mode level can serve many different puzzles. Its old timer must not
  // carry over when no saved progress was restored for the new puzzle.
  if (isFilePuzzleMode(puzzleData?.date) && savedTime === 0) {
    delete puzzleTimers[currentPuzzleKey];
  }

  loadPuzzleTimer(savedTime);
}

function syncCurrentHistoryEvaluationState(
  expectedEvaluationId = currentEvaluationId,
) {
  if (expectedEvaluationId !== currentEvaluationId) return;

  if (
    typeof history === "undefined" ||
    typeof historyIndex !== "number" ||
    historyIndex < 0
  ) {
    return;
  }

  const entry = history[historyIndex];
  if (!entry) return;

  // Prevent temporary solver boards from modifying playing-mode history.
  if (!historyCurrentSnapshot) {
    historyCurrentSnapshot = rebuildHistorySnapshot(historyIndex);
  }
  if (hasLogicChanged(historyCurrentSnapshot.boardState, boardState)) return;

  Object.assign(entry, captureHistoryEvaluationState());
}

function restoreHistoryEvaluationState(entry) {
  vagueHintMessage = entry.vagueHint ?? "";

  lampTimestamps = JSON.parse(JSON.stringify(entry.lampTimestamps || {}));

  previousLampColor = entry.previousLampColor ?? null;

  lastValidLampColor =
    entry.lastValidLampColor ?? entry.lampColor ?? lastValidLampColor;

  if (Number.isFinite(entry.lastValidScore)) {
    lastValidScore = entry.lastValidScore;
  }

  // Restore the exact text that was displayed after evaluation.
  if (typeof entry.scoreText === "string") {
    puzzleScoreEl.textContent = entry.scoreText;
  }

  updateLamp(entry.lampColor || "white", {
    record: false,
    level: entry.lampLevel ?? null,
  });
}

function hasLogicChanged(stateA, stateB) {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cellA = stateA[r][c];
      const cellB = stateB[r][c];
      // 1. Check Concrete Values
      if (cellA.value !== cellB.value) return true;
      // 2. Check Pencil Marks (Size and Content)
      if (cellA.pencils.size !== cellB.pencils.size) return true;
      for (const p of cellA.pencils) {
        if (!cellB.pencils.has(p)) return true;
      }
    }
  }
  return false;
}

/**
 * Walks one entry backward ("undo") or forward ("redo") through the history.
 * Undo replays the entry it is leaving; redo replays the entry it moves onto.
 */
function applyHistoryStep(direction, messageKey) {
  const isUndo = direction === "undo";
  const entry = history[isUndo ? historyIndex : historyIndex + 1];
  const finalDesc = getHistoryEntryDescription(entry);

  if (!historyCurrentSnapshot) {
    historyCurrentSnapshot = rebuildHistorySnapshot(historyIndex);
  }

  applyHistoryEntryToState({ boardState, drawnLines }, entry, direction);
  applyHistoryEntryToState(historyCurrentSnapshot, entry, direction);

  // Move through history.
  historyIndex += isUndo ? -1 : 1;

  // Restore the score, lamp, hint, and evaluation metadata
  // stored in this history entry.
  restoreHistoryEvaluationState(history[historyIndex]);

  // Render and validate only.
  // The stored evaluation result must be displayed without reevaluation.
  onBoardUpdated(true);

  updateUndoRedoButtons();
  schedulePuzzleProgressSave();

  showMessage(t(messageKey, finalDesc), "gray");
}

function undo() {
  if (historyIndex <= 0) return;
  applyHistoryStep("undo", "ui_undo_action");
}

function redo() {
  if (historyIndex >= history.length - 1) return;
  applyHistoryStep("redo", "ui_redo_action");
}

function updateUndoRedoButtons() {
  undoBtn.disabled = historyIndex <= 0;
  redoBtn.disabled = historyIndex >= history.length - 1;
}

// --- ADD 'Experimental Mode' Preference Functions ---
/**
 * Saves the current state of isExperimentalMode to localStorage.
 */
function saveExperimentalModePreference() {
  // Still a JSON boolean, so a build without this change reads it unchanged.
  if (
    !writeStoredText(
      localStorage,
      "sudokuExperimentalMode",
      JSON.stringify(isExperimentalMode),
    )
  ) {
    notifyStorageWriteFailed();
  }
}

function loadDisplayModePreference() {
  candidatePopupFormat = readStoredEnum(
    localStorage,
    "sudokuDisplayFormat",
    ["A", "B"],
    candidatePopupFormat,
  );
}

function loadHighlightModePreference() {
  highlightMode = readStoredEnum(
    localStorage,
    "sudokuHighlightMode",
    ["cell", "candidate"],
    highlightMode,
  );
}

/**
 * Loads the experimental mode preference from localStorage on startup. This
 * runs before the puzzle loads, so it must not be able to stop startup: a
 * setting that is missing, corrupt or of the wrong type falls back instead.
 */
function loadExperimentalModePreference() {
  isExperimentalMode = readStoredBoolean(
    localStorage,
    "sudokuExperimentalMode",
    isExperimentalMode,
  );
}

function saveLabDrawingModePreference() {
  if (
    !writeStoredText(
      localStorage,
      "sudokuLabDrawingMode",
      JSON.stringify(isLabDrawingMode),
    )
  ) {
    notifyStorageWriteFailed();
  }
}

function loadLabDrawingModePreference() {
  isLabDrawingMode = readStoredBoolean(
    localStorage,
    "sudokuLabDrawingMode",
    isExperimentalMode,
  );
}

function saveAutoSingleModePreference() {
  if (
    !writeStoredText(
      localStorage,
      "sudokuAutoSingle",
      JSON.stringify(isAutoSingleMode),
    )
  ) {
    notifyStorageWriteFailed();
  }
}

function loadAutoSingleModePreference() {
  isAutoSingleMode = readStoredBoolean(
    localStorage,
    "sudokuAutoSingle",
    isAutoSingleMode,
  );
}

function saveDiscordGridPreference() {
  if (
    !writeStoredText(
      localStorage,
      "sudokuDiscordGrid",
      JSON.stringify(includeDiscordGrid),
    )
  ) {
    notifyStorageWriteFailed();
  }
}

function loadDiscordGridPreference() {
  includeDiscordGrid = readStoredBoolean(
    localStorage,
    "sudokuDiscordGrid",
    includeDiscordGrid,
  );
}

function readTechniquePreferences() {
  return readJsonArray(localStorage, "sudokuTechniquePrefs");
}

// --- Solver logic preferences (HLS in AHS, DOF 2 fish in chains) ---
/**
 * Hands the switches to the engine. The AIC cache holds graphs built under
 * the previous switches, so it is dropped with them.
 */
const UNIQUENESS_GUARDIAN_FAMILIES = {
  ui_UR: "UR",
  ui_UL: "UL",
  ui_EUR: "EUR",
  ui_UET: "UET",
  ui_BUG_plus_n: "BUG",
};

/**
 * A deadly pattern serves the chains as a strong link only while its own
 * technique is in use: switched on, and the puzzle has a unique solution.
 */
function applyUniquenessGuardianFamilies() {
  if (typeof techniques === "undefined") return;
  const active = new Set(getActiveTechniques().map((tech) => tech.id));
  const off = Object.keys(UNIQUENESS_GUARDIAN_FAMILIES)
    .filter((id) => !active.has(id))
    .map((id) => UNIQUENESS_GUARDIAN_FAMILIES[id]);
  if (off.join() === techniques._aicOffGuardianFamilies.join()) return;
  techniques._aicOffGuardianFamilies = off;
  techniques._releaseAICCache();
  techniqueResultCache.clear();
}

function applySolverLogicPreferences() {
  if (typeof techniques === "undefined") return;
  techniques._ahsUseHls = useAhsHls;
  techniques._aicUseDof2Fish = useDof2Fish;
  techniques._advancedDetail = useAdvancedDetail;
  techniques._releaseAICCache();
  applyUniquenessGuardianFamilies();
}

function loadSolverLogicPreferences() {
  useAhsHls = readStoredBoolean(localStorage, "sudokuUseAhsHls", useAhsHls);
  useDof2Fish = readStoredBoolean(
    localStorage,
    "sudokuUseDof2Fish",
    useDof2Fish,
  );
  useAdvancedDetail = readStoredBoolean(
    localStorage,
    "sudokuAdvancedDetail",
    useAdvancedDetail,
  );
  applySolverLogicPreferences();
}

function saveSolverLogicPreferences() {
  const wroteHls = writeStoredText(
    localStorage,
    "sudokuUseAhsHls",
    JSON.stringify(useAhsHls),
  );
  const wroteFish = writeStoredText(
    localStorage,
    "sudokuUseDof2Fish",
    JSON.stringify(useDof2Fish),
  );
  const wroteDetail = writeStoredText(
    localStorage,
    "sudokuAdvancedDetail",
    JSON.stringify(useAdvancedDetail),
  );
  if (!wroteHls || !wroteFish || !wroteDetail) notifyStorageWriteFailed();
  applySolverLogicPreferences();
}

// --- Difficulty Evaluation Logic ---
const getThemeColor = (level) => {
  // Check if browser is in dark mode
  const isDarkMode = document.documentElement.classList.contains("dark");

  const palette = isDarkMode ? PALETTES.dark : PALETTES.light;

  // Return color or fallback
  return palette[level] || palette[0];
};
/**
 * Generates a fast 32-bit hash of the current board state.
 * Inputs: Concrete values and candidate bitmasks.
 */
function getBoardStateHash(board, pencils) {
  let h = 0x811c9dc5 | 0;
  for (let i = 0; i < 81; i++) {
    const r = (i / 9) | 0;
    const c = i % 9;
    const val = board[r][c];
    let mask = 0;

    if (val === 0) {
      // Encode candidates as a bitmask
      const p = pencils[r][c];
      if (p.size > 0) {
        for (const n of p) mask |= 1 << n;
      }
    } else {
      // Concrete value: Shift to separate from masks and set high bit
      mask = (val << 12) | 0x80000000;
    }

    // FNV-1a mixing
    h = Math.imul(h ^ mask, 0x01000193);
  }
  return h;
}

async function evaluateBoardDifficulty(opts = {}) {
  try {
    // OCR/library imports can already contain placements and eliminations.
    // Establish the initial score from the clues before evaluating that progress.
    if (
      !isCustomDifficultyEvaluated &&
      boardState.some((row) =>
        row.some(
          (cell) => (!cell.isGiven && cell.value !== 0) || cell.pencils.size > 0,
        ),
      )
    ) {
      const evaluationId = currentEvaluationId;
      await runBoardDifficultyEvaluation({ ...opts, fromInitial: true });
      if (evaluationId !== currentEvaluationId) return;
    }
    return await runBoardDifficultyEvaluation(opts);
  } finally {
    techniques._releaseAICCache();
    if (opts.showProgress) clearSolverProgress();
  }
}

function getEvaluationPencils(board) {
  let emptyCount = 0;
  let emptyWithNoPencils = 0;
  for (const row of board) {
    for (const cell of row) {
      if (cell.value === 0) {
        emptyCount++;
        if (cell.pencils.size === 0) emptyWithNoPencils++;
      }
    }
  }
  // Preserve the existing convention for unentered or incomplete pencil notes.
  if (emptyCount <= 3 || emptyWithNoPencils >= 4)
    return calculateAllPencils(board);
  return board.map((row) => row.map((cell) => new Set(cell.pencils)));
}

async function runBoardDifficultyEvaluation(opts = {}) {
  const {
    waitForFrame = true,
    force = false,
    showProgress = false,
    fromInitial = false,
  } = opts;
  if (isSolverMode && !force) return;

  const techniqueOrder = getActiveTechniques();

  _activeTechniqueOrder = techniqueOrder;

  // 1. Capture the ID of this specific run
  const myEvaluationId = currentEvaluationId;

  if (waitForFrame) {
    // Yield immediately to let UI render any pending changes
    await new Promise(requestAnimationFrame);

    // Abort if a new update happened while we were waiting
    if (myEvaluationId !== currentEvaluationId) return;
  }

  vagueHintMessage = "";
  if (!initialPuzzleString || !solutionBoard) {
    updateLamp("gray");
    syncCurrentHistoryEvaluationState(myEvaluationId);
    return;
  }

  // Validity follows from the givens alone, so it does not change while the
  // board is being played and is answered from the cache isRatablePuzzle owns.
  if (!isRatablePuzzle(initialPuzzleString)) {
    updateLamp("gray");
    syncCurrentHistoryEvaluationState(myEvaluationId);
    return;
  }
  const validity = getPuzzleValidation(initialPuzzleString);
  techniques._solution = validity.solution ? validity.solution.flat() : null;
  // An edit can schedule an evaluation while puzzle loading is still yielding.
  // Wait for complete masks before comparing progress or displaying a result.
  if (onlyOneCellTarget && !validity.isPrecomputed()) {
    await validity.precompute({
      isCancelled: () => myEvaluationId !== currentEvaluationId,
    });
    if (myEvaluationId !== currentEvaluationId) return;
  }
  const currentBoardForEval = fromInitial
    ? puzzleStringToGrid(initialPuzzleString).map((row) =>
        row.map((value) => ({ value, pencils: new Set() })),
      )
    : cloneBoardState(boardState);
  const emptyCount = currentBoardForEval
    .flat()
    .filter((cell) => cell.value === 0).length;
  const startingPencils = getEvaluationPencils(currentBoardForEval);
  const virtualBoard = currentBoardForEval.map((row) =>
    row.map((cell) => cell.value),
  );
  // Every original completion must remain possible, not just one witness.
  const isVariantProgressValid = onlyOneCellTarget
    ? validity.isProgressValid
    : null;
  if (
    isVariantProgressValid &&
    !isVariantProgressValid(virtualBoard, startingPencils)
  ) {
    updateLamp("black");
    vagueHintMessage = "";
    currentHintData = null;
    solverSteps = [];
    syncCurrentHistoryEvaluationState(myEvaluationId);
    return;
  }
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      // Wrong digit entered, or the solution's candidate pencilled away.
      const contradicted =
        !onlyOneCellTarget &&
        (virtualBoard[r][c] !== 0
          ? virtualBoard[r][c] !== solutionBoard[r][c]
          : startingPencils[r][c].size > 0 &&
            !startingPencils[r][c].has(solutionBoard[r][c]));
      if (contradicted) {
        updateLamp("black");
        vagueHintMessage = "";
        syncCurrentHistoryEvaluationState(myEvaluationId);
        return;
      }
    }
  }
  const star = hasCustomPreferences() ? "*" : "";
  if (!onlyOneCellTarget && emptyCount <= 3) {
    updateLamp("white", { level: 0 });
    vagueHintMessage = t("ui_FH");
    currentHintData = null;
    solverSteps = [];

    lastValidScore = 4 * emptyCount;

    // The normal solving loop is skipped for <= 3 empty cells,
    // so capture the browser score here.
    if (!isCustomDifficultyEvaluated) {
      if (isCustomPuzzle && !isFilePuzzleMode(dateSelect.value)) {
        setPuzzleLevelLabel({ kind: "custom", level: 0 });
      }

      customScoreEvaluated = lastValidScore;
      isCustomDifficultyEvaluated = true;
    }

    setPuzzleScoreText(
      ` (${lastValidScore}${star})`,
      `(${lastValidScore}${star})`,
    );

    syncCurrentHistoryEvaluationState(myEvaluationId);
    return;
  }

  let initialHasEmptyNoCand = false;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (virtualBoard[r][c] === 0 && startingPencils[r][c].size === 0) {
        initialHasEmptyNoCand = true;
        break;
      }
    }
    if (initialHasEmptyNoCand) break;
  }

  let maxDifficulty = 0;
  const solveStartTime = performance.now();
  const progressTotalCandidates = showProgress
    ? countRemainingCandidates(startingPencils)
    : 0;
  let lastProgressPaint = solveStartTime;
  if (IS_DEBUG_MODE) {
    console.clear();
    console.log(t("ui_starting_new_difficulty_eval"));
    console.log(t("ui_initial_board_state_0_empty"));
    console.table(virtualBoard);
  }

  // NEW: INITIALIZE SOLVER STEPS CAPTURE
  if (myEvaluationId !== currentEvaluationId) return;
  solverSteps = [];
  const cloneVirtualBoard = (vb) => vb.map((r) => [...r]);
  const cloneVirtualPencils = (vp) => vp.map((r) => r.map((c) => new Set(c)));
  solverSteps.push({
    type: "summary",
    board: cloneVirtualBoard(virtualBoard),
    pencils: cloneVirtualPencils(startingPencils),
    score: 0,
    level: 0,
  });
  // --- ASYNC SOLVING LOOP ---
  let evaluatedScore = 0;
  let progressMade = true;
  let lastYieldTime = performance.now();
  while (progressMade) {
    // A. NON-BLOCKING CHECK
    // If more than 12ms have passed since the last frame, yield to the browser
    if (performance.now() - lastYieldTime > 12) {
      if (waitForFrame) {
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
      // Cancellation check applies regardless of waitForFrame
      if (myEvaluationId !== currentEvaluationId) return;
      lastYieldTime = performance.now();
    }

    const isSolved = isPuzzleGoalReached(virtualBoard);
    if (isSolved) break;

    progressMade = false;

    for (const tech of techniqueOrder) {
      // [OPTIMIZATION] Compute hash for the current board state
      const currentHash =
        tech.level > 3
          ? getBoardStateHash(virtualBoard, startingPencils)
          : null;
      // console.log(currentHash);
      const cacheKey = currentHash ? `${currentHash}_${tech.id}` : null;

      let result;

      // Check Cache
      if (cacheKey && techniqueResultCache.has(cacheKey)) {
        result = techniqueResultCache.get(cacheKey);
        // console.log(`Used cache ${tech.name}`);
      } else {
        // Report the technique about to run, then yield so the browser can
        // paint the progress before this (possibly long) search blocks.
        // A hidden tab paints nothing and clamps timers, so skip it there.
        if (showProgress && document.visibilityState === "visible") {
          const nowMs = performance.now();
          if (
            nowMs - solveStartTime > SOLVER_PROGRESS_DELAY_MS &&
            nowMs - lastProgressPaint > SOLVER_PROGRESS_INTERVAL_MS
          ) {
            renderSolverProgress(
              countRemainingCandidates(startingPencils),
              progressTotalCandidates,
            );
            await yieldForSolverProgress();
            if (myEvaluationId !== currentEvaluationId) return;
            lastProgressPaint = performance.now();
            lastYieldTime = lastProgressPaint;
          }
        }
        // Run Technique
        const searchStart = IS_DEBUG_MODE ? performance.now() : 0;
        result = getBlossomWorkerKind(tech.func)
          ? await runBlossomTechniqueInWorker(
              tech.func,
              virtualBoard,
              startingPencils,
            )
          : tech.func(virtualBoard, startingPencils);
        if (IS_DEBUG_MODE) {
          techniqueSearchMs.set(
            tech.name,
            (techniqueSearchMs.get(tech.name) || 0) +
              (performance.now() - searchStart),
          );
        }
        if (myEvaluationId !== currentEvaluationId) return;
        // Store in Cache (if safe)
        if (cacheKey) techniqueResultCache.set(cacheKey, result);
      }
      if (result.change) {
        // NEW: CAPTURE STEP STATE BEFORE APPLYING TO BOARD
        solverSteps.push({
          type: "step",
          techId: tech.id,
          techName: tech.name,
          level: tech.level,
          score: tech.score,
          cumulativeScore: evaluatedScore,
          rank: techniqueOrder.indexOf(tech),
          result: result,
          board: cloneVirtualBoard(virtualBoard),
          pencils: cloneVirtualPencils(startingPencils),
        });
        evaluatedScore += tech.score;
        if (IS_DEBUG_MODE) {
          const logColor = getThemeColor(tech.level);
          console.groupCollapsed(
            `%cLv.${tech.level.toString().padStart(2)} ${result.hint.name.padEnd(36)} (+${tech.score.toString().padStart(3)}, ${evaluatedScore.toString().padStart(4)})`,
            `color: ${logColor}; font-weight: bold;`,
          );

          if (result.hint.mainInfo) console.log(result.hint.mainInfo);
          if (result.hint.detail) console.log(result.hint.detail);

          if (result.type === "place") {
            console.log(`  r${result.r + 1}c${result.c + 1}=${result.num}`);
          } else if (result.type === "remove") {
            console.log(t("ui_remove_cands"));
            result.cells.forEach(({ r, c, num }) => {
              console.log(`  - r${r + 1}c${c + 1}<>${num}`);
            });
          }
        }
        if (!vagueHintMessage) {
          vagueHintMessage = tech.name;
          currentHintData = result;
          hintClickCount = 0;
        }
        maxDifficulty = Math.max(maxDifficulty, tech.level);
        if (result.type === "place") {
          virtualBoard[result.r][result.c] = result.num;
          startingPencils[result.r][result.c].clear();
          for (let i = 0; i < 9; i++) {
            startingPencils[result.r][i].delete(result.num);
            startingPencils[i][result.c].delete(result.num);
          }
          const boxR = Math.floor(result.r / 3) * 3,
            boxC = Math.floor(result.c / 3) * 3;
          for (let i = 0; i < 3; i++)
            for (let j = 0; j < 3; j++)
              startingPencils[boxR + i][boxC + j].delete(result.num);
        } else if (result.type === "remove") {
          result.cells.forEach(({ r, c, num }) =>
            startingPencils[r][c].delete(num),
          );
        }
        if (IS_DEBUG_MODE) {
          logBoardState(virtualBoard, startingPencils);
          console.groupEnd();
        }
        progressMade = true;
        break;
      }
    }
  }
  if (waitForFrame && myEvaluationId !== currentEvaluationId) return;
  // Apply the same rule to the solver's deductions, including the step that
  // reaches the target. A surviving completion alone cannot justify a step.
  if (
    isVariantProgressValid &&
    !isVariantProgressValid(virtualBoard, startingPencils)
  ) {
    updateLamp("black");
    vagueHintMessage = "";
    currentHintData = null;
    solverSteps = [];
    syncCurrentHistoryEvaluationState(myEvaluationId);
    return;
  }
  const isSolved = isPuzzleGoalReached(virtualBoard);
  if (isSolved) {
    lastValidScore = evaluatedScore;

    // NEW: CAPTURE SOLVED STATE
    solverSteps[0].score = evaluatedScore;
    solverSteps[0].level = maxDifficulty;
    solverSteps.push({
      type: "done",
      board: cloneVirtualBoard(virtualBoard),
      pencils: cloneVirtualPencils(startingPencils),
    });

    if (IS_DEBUG_MODE) {
      console.log(t("ui_level_score", maxDifficulty, evaluatedScore));
    }

    const star = hasCustomPreferences() ? "*" : "";

    if (currentPuzzleScore > 0) {
      // Legacy/pre-evaluated score path, if ever explicitly used elsewhere.
      puzzleScoreEl.textContent = `~${currentPuzzleScore} (${evaluatedScore}${star})`;
    } else {
      // Capture the first successful browser evaluation as the initial score.
      // This now applies to daily, unlimited, and custom puzzles.
      if (!isCustomDifficultyEvaluated) {
        // Only user-entered custom puzzles should have their level label replaced.
        // Daily puzzles keep the level supplied by the daily JSON metadata.
        if (isCustomPuzzle && !isFilePuzzleMode(dateSelect.value)) {
          setPuzzleLevelLabel({ kind: "custom", level: maxDifficulty });
        }

        customScoreEvaluated = evaluatedScore;
        isCustomDifficultyEvaluated = true;
      }

      if (customScoreEvaluated > 0) {
        puzzleScoreEl.textContent = `~${customScoreEvaluated} (${evaluatedScore}${star})`;
      } else {
        puzzleScoreEl.textContent = `(${evaluatedScore}${star})`;
      }
    }
    if (previousLampColor === "black") {
      previousLampColor = null;
    }
    // Pass exact level to updateLamp
    if (maxDifficulty === 0) updateLamp("white", { level: 0 });
    else if (maxDifficulty <= 2) updateLamp("green", { level: maxDifficulty });
    else if (maxDifficulty <= 5) updateLamp("yellow", { level: maxDifficulty });
    else if (maxDifficulty <= 6) updateLamp("orange", { level: maxDifficulty });
    else if (maxDifficulty <= 8) updateLamp("red", { level: maxDifficulty });
    else if (maxDifficulty <= 10)
      updateLamp("violet", { level: maxDifficulty });
    else if (maxDifficulty === 11) updateLamp("blue", { level: maxDifficulty });
    else updateLamp("magenta", { level: maxDifficulty });
  } else {
    evaluatedScore = -1;

    // NEW: CAPTURE BRUTE FORCE STATE
    solverSteps[0].score = lastValidScore;
    solverSteps[0].level = maxDifficulty;
    const fallback = onlyOneCellTarget
      ? validity.getFinalState()
      : {
          board: solutionBoard.map((r) => [...r]),
          pencils: Array.from({ length: 9 }, () =>
            Array.from({ length: 9 }, () => new Set()),
          ),
        };
    if (myEvaluationId !== currentEvaluationId) return;
    solverSteps.push({
      type: "bruteforce",
      techName: "bruteforce",
      board: fallback.board,
      pencils: fallback.pencils,
    });
    if (currentPuzzleScore > 0) {
      puzzleScoreEl.textContent = `~${currentPuzzleScore}`;
    } else {
      puzzleScoreEl.textContent = "";
    }

    if (!isCustomDifficultyEvaluated) {
      // Do not overwrite the JSON level label for daily puzzles.
      if (isCustomPuzzle && !isFilePuzzleMode(dateSelect.value)) {
        setPuzzleLevelLabel({ kind: "bruteforce", level: 12 });
      }

      isCustomDifficultyEvaluated = true;
    }

    // === Final magenta detection ===
    let foundBug = false;
    for (let r = 0; !onlyOneCellTarget && r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        // If the cell is unsolved in virtualBoard
        if (virtualBoard[r][c] === 0) {
          // Check if the solution candidate was removed from the pencils
          if (!startingPencils[r][c].has(solutionBoard[r][c])) {
            foundBug = true;
            break;
          }
        }
      }
      if (foundBug) break;
    }

    if (foundBug) {
      updateLamp("black");
      vagueHintMessage = "";

      const star = hasCustomPreferences() ? "*" : "";
      const scoreSuffix =
        lastValidScore > 0 ? ` (${lastValidScore}${star})` : "";

      if (currentPuzzleScore > 0) {
        puzzleScoreEl.textContent = `~${currentPuzzleScore}${scoreSuffix}`;
      } else if (customScoreEvaluated > 0) {
        puzzleScoreEl.textContent = `~${customScoreEvaluated}${scoreSuffix}`;
      } else if (lastValidScore > 0) {
        puzzleScoreEl.textContent = scoreSuffix;
      }
    } else {
      updateLamp("magenta", { level: 12 });
    }
  }
  if (IS_DEBUG_MODE) {
    console.log(t("ui_technique_search_times"));
    [...techniqueSearchMs]
      .sort((a, b) => b[1] - a[1])
      .forEach(([name, ms]) => console.log(`  ${name} (${ms.toFixed(1)} ms)`));
    console.log("-----------------------------------------------");
  }
  syncCurrentHistoryEvaluationState(myEvaluationId);
}

const getUniquenessTechniques = () =>
  SudokuTechniqueCatalog.getUniquenessNames(t);
const getMandatoryTechniques = () =>
  SudokuTechniqueCatalog.getMandatoryNames(t);

function orderMandatoryTechniquesFirst(techniques) {
  const mandatoryNames = getMandatoryTechniques();
  const mandatorySet = new Set(mandatoryNames);
  const mandatoryTechniques = mandatoryNames
    .map((name) => techniques.find((technique) => technique.name === name))
    .filter(Boolean);

  return [
    ...mandatoryTechniques,
    ...techniques.filter((technique) => !mandatorySet.has(technique.name)),
  ];
}
const getTechniqueHierarchies = () =>
  SudokuTechniqueCatalog.getHierarchyNames(t);

function getDefaultTechniques() {
  return SudokuTechniqueCatalog.createDefaultTechniques(techniques, t).map(
    (tech) =>
      tech.id === "ui_AHS_W_Wing"
        ? { ...tech, defaultEnabled: useAhsHls }
        : tech,
  );
}

function findTechniqueForPreference(pref, defaults) {
  if (pref.id) {
    const matchedById = defaults.find((tech) => tech.id === pref.id);
    if (matchedById) return matchedById;

    const matchedByAlias = defaults.find((tech) =>
      tech.aliases?.includes(pref.id),
    );
    if (matchedByAlias) return matchedByAlias;
  }

  return defaults.find(
    (tech) =>
      tech.name === pref.name ||
      Object.values(TRANSLATIONS).some(
        (translations) => translations[tech.nameKey] === pref.name,
      ),
  );
}

/**
 * Whether the environment differs from the defaults (the "*" badge): a
 * customised technique list, or a solver switch that changes what the
 * techniques find.
 */
function hasCustomPreferences() {
  return useAhsHls || useDof2Fish || hasCustomTechniquePreferences();
}

/** Whether the saved technique list differs from the defaults. */
function hasCustomTechniquePreferences() {
  const savedPrefs = readStoredText(localStorage, "sudokuTechniquePrefs");
  if (!savedPrefs) return false;

  try {
    const defaults = getDefaultTechniques();
    const active = getActiveTechniques({ forPuzzle: false });
    const defaultActive = defaults.filter((t) => t.defaultEnabled);

    // 1. Check if the number of active techniques changed (toggled on/off)
    if (active.length !== defaultActive.length) return true;

    // 2. Check if the order or difficulty levels changed
    for (let i = 0; i < active.length; i++) {
      if (active[i].id !== defaultActive[i].id) return true;

      const orig = defaults.find((t) => t.id === active[i].id);
      if (orig && orig.level !== active[i].level) return true;
      if (orig && orig.score !== active[i].score) return true;
    }
    return false;
  } catch (e) {
    return false;
  }
}

/**
 * Splices techniques shipped after the user last saved their preferences into
 * the slot the defaults define, rather than appending them at the end. The
 * anchor is the nearest preceding default the list already holds, so a dragged
 * order survives while a new technique still lands among its peers instead of
 * running last - behind every Level 10/11 search.
 * @param {Array<{id: string}>} list - Saved-order list, spliced in place.
 * @param {Array<{id: string}>} defaults - getDefaultTechniques(), file order.
 * @param {Set<string>} knownIds - Ids the saved preferences already covered.
 * @param {function(Object): ?Object} buildEntry - Entry to splice, or null.
 */
function insertMissingDefaultsInOrder(list, defaults, knownIds, buildEntry) {
  defaults.forEach((tech, defaultIndex) => {
    if (knownIds.has(tech.id)) return;
    const entry = buildEntry(tech);
    if (!entry) return;

    let insertAt = 0;
    for (let i = defaultIndex - 1; i >= 0; i--) {
      const anchor = list.findIndex((item) => item.id === defaults[i].id);
      if (anchor !== -1) {
        insertAt = anchor + 1;
        break;
      }
    }
    list.splice(insertAt, 0, entry);
  });
}

function getActiveTechniques({ forPuzzle = true } = {}) {
  const defaults = getDefaultTechniques();
  const orderForPuzzle = (list) =>
    orderMandatoryTechniquesFirst(
      forPuzzle && onlyOneCellTarget
        ? list.filter((tech) => !getUniquenessTechniques().includes(tech.name))
        : list,
    );
  const hasSavedPrefs =
    readStoredText(localStorage, "sudokuTechniquePrefs") !== null;
  const savedPrefs = readTechniquePreferences();

  if (!hasSavedPrefs) {
    return orderForPuzzle(defaults.filter((t) => t.defaultEnabled));
  }

  const active = [];
  const savedTechniqueIds = new Set();
  savedPrefs.forEach((p) => {
    const tech = findTechniqueForPreference(p, defaults);
    if (tech) savedTechniqueIds.add(tech.id);
    if (tech && active.includes(tech)) return;
    if (tech && (p.enabled || getMandatoryTechniques().includes(tech.name))) {
      // Overwrite the level property if the user dragged it elsewhere
      if (p.level !== undefined) tech.level = p.level;
      // Overwrite score if user customized it
      if (p.score !== undefined) tech.score = p.score;
      active.push(tech);
    }
  });

  // Catch any new features pushed in a codebase update
  insertMissingDefaultsInOrder(active, defaults, savedTechniqueIds, (tech) =>
    tech.defaultEnabled ? tech : null,
  );
  return orderForPuzzle(active);
}

// Scans the DOM list top-to-bottom to calculate which level section an item is currently under
function updateListLabels() {
  const container = document.getElementById("technique-list-container");
  let currentLevel = 0;
  const seenEnabled = new Set(); // Track enabled techniques ordered above

  Array.from(container.children).forEach((child) => {
    if (child.classList.contains("sortable-level-header")) {
      currentLevel = parseInt(child.dataset.level, 10);
    } else if (child.classList.contains("sortable-item")) {
      const techName = child.dataset.name;
      const origLevel = parseInt(child.dataset.origLevel, 10);
      child.dataset.currentLevel = currentLevel; // Update dataset state

      const levelSpan = child.querySelector(".tech-level-text");
      const scoreInput = child.querySelector(".tech-score-input");
      const cb = child.querySelector(".tech-checkbox");
      const isMandatory = child.classList.contains("locked-item");

      // --- HIERARCHY LOGIC ---
      let shouldDisable = false;
      if (!isMandatory) {
        for (const chain of getTechniqueHierarchies()) {
          const myIdx = chain.indexOf(techName);
          if (myIdx !== -1) {
            // Check if any higher technique in this chain was already seen and enabled
            for (let i = myIdx + 1; i < chain.length; i++) {
              if (seenEnabled.has(chain[i])) {
                shouldDisable = true;
                break;
              }
            }
          }
          if (shouldDisable) break;
        }

        if (shouldDisable) {
          cb.checked = false;
          cb.disabled = true;
          child.style.opacity = "0.6";
          cb.title =
            "Disabled by a higher-hierarchy technique ordered above it.";
        } else {
          cb.disabled = false;
          child.style.opacity = "1";
          cb.title = "";
        }
      }

      // Add to seen set ONLY if it ends up checked/enabled
      if (cb.checked) {
        seenEnabled.add(techName);
      }
      // --- END HIERARCHY LOGIC ---

      const origScore = parseInt(scoreInput.dataset.defaultScore, 10);

      let currentScore = origScore;
      if (scoreInput.value.trim() !== "") {
        currentScore = parseInt(scoreInput.value, 10);
        if (isNaN(currentScore)) currentScore = origScore;
      }

      const levelText =
        currentLevel !== origLevel
          ? `Lv.${origLevel}→${currentLevel}`
          : `Lv.${origLevel}`;
      const scoreText = currentScore !== origScore ? `, ${origScore}→` : ``;

      levelSpan.textContent = `(${levelText}${scoreText})`;

      if (currentLevel !== origLevel || currentScore !== origScore) {
        levelSpan.classList.add(
          "text-orange-600",
          "dark:text-orange-400",
          "font-bold",
        );
        levelSpan.classList.remove(
          "text-gray-500",
          "dark:text-gray-300",
          "font-normal",
        );
      } else {
        levelSpan.classList.remove(
          "text-orange-600",
          "dark:text-orange-400",
          "font-bold",
        );
        levelSpan.classList.add(
          "text-gray-500",
          "dark:text-gray-300",
          "font-normal",
        );
      }
    }
  });

  // Re-sync the Uniqueness master toggle in case a uniqueness technique was force-disabled
  const uniqToggles = document.querySelectorAll(".uniqueness-cb");
  const masterToggle = document.getElementById("toggle-uniqueness-btn");
  if (masterToggle && uniqToggles.length > 0) {
    masterToggle.checked = Array.from(uniqToggles).every((cb) => cb.checked);
  }
}

function getTechniqueListScrollTop(scrollContainer, listContainer) {
  const scrollRect = scrollContainer.getBoundingClientRect();
  const listRect = listContainer.getBoundingClientRect();
  return listRect.top - scrollRect.top + scrollContainer.scrollTop;
}

// Shows one preferences sheet. A page without the tab row keeps every
// setting on a single sheet, so there is nothing to switch.
function setPreferencesTab(name) {
  document.querySelectorAll("[data-pref-tab]").forEach((tab) => {
    const isSelected = tab.dataset.prefTab === name;
    tab.setAttribute("aria-selected", String(isSelected));
    document
      .getElementById(tab.getAttribute("aria-controls"))
      ?.classList.toggle("hidden", !isSelected);
  });
  const scrollContainer = document.getElementById(
    "preferences-scroll-container",
  );
  if (scrollContainer) scrollContainer.scrollTop = 0;
}

function openPreferencesModal() {
  const modal = document.getElementById("preferences-modal");
  const scrollContainer = document.getElementById(
    "preferences-scroll-container",
  );
  const listContainer = document.getElementById("technique-list-container");
  listContainer.innerHTML = "";
  ensureDifficultyEnginePreference();
  document.getElementById("display-mode-select").value = candidatePopupFormat;
  const highlightModeSelect = document.getElementById("highlight-mode-select");
  if (highlightModeSelect) highlightModeSelect.value = highlightMode;
  document.getElementById("experimental-mode-toggle").checked =
    isExperimentalMode;
  // These rows may be missing from an older page; skip them then.
  const labDrawingToggle = document.getElementById("lab-drawing-toggle");
  if (labDrawingToggle) labDrawingToggle.checked = isLabDrawingMode;
  const autoSingleToggle = document.getElementById("auto-single-toggle");
  if (autoSingleToggle) autoSingleToggle.checked = isAutoSingleMode;
  const discordGridToggle = document.getElementById("discord-grid-toggle");
  if (discordGridToggle) discordGridToggle.checked = includeDiscordGrid;
  const ahsHlsToggle = document.getElementById("ahs-hls-toggle");
  if (ahsHlsToggle) {
    ahsHlsToggle.checked = useAhsHls;
    // Sync only on a user change; opening the dialog preserves manual overrides.
    ahsHlsToggle.onchange = () => {
      const wingToggle = listContainer.querySelector(
        '[data-tech-id="ui_AHS_W_Wing"] .tech-checkbox',
      );
      wingToggle.checked = ahsHlsToggle.checked;
      updateListLabels();
    };
  }
  const dof2FishToggle = document.getElementById("dof2-fish-toggle");
  if (dof2FishToggle) dof2FishToggle.checked = useDof2Fish;
  const advancedDetailToggle = document.getElementById(
    "advanced-detail-toggle",
  );
  if (advancedDetailToggle) advancedDetailToggle.checked = useAdvancedDetail;
  setPreferencesTab("general");

  // Native overscroll handles bounce and momentum perfectly
  scrollContainer.scrollTop = 0;
  scrollContainer.style.scrollBehavior = "auto";

  // --- Edge Auto-Scroll during Drag & Drop ---
  let dragScrollAnimation = null;
  let currentDragY = 0;
  let dragMinScrollTop = 0;
  let techniqueListScrollTop = 0;

  const startDragScroll = () => {
    if (dragScrollAnimation) return;
    const scrollStep = () => {
      const rect = scrollContainer.getBoundingClientRect();
      const edgeSize = 45; // Height of the auto-scroll trigger zone (px)

      // Decrease this number to make the maximum scroll speed slower
      const maxSpeed = 8;

      let scrollAmount = 0;
      if (currentDragY > 0) {
        if (currentDragY < rect.top + edgeSize) {
          // Accelerate as you move closer to (or past) the top edge
          const intensity =
            Math.max(0, rect.top + edgeSize - currentDragY) / edgeSize;
          scrollAmount = -Math.ceil(intensity * maxSpeed);
        } else if (currentDragY > rect.bottom - edgeSize) {
          // Accelerate as you move closer to (or past) the bottom edge
          const intensity =
            Math.max(0, currentDragY - (rect.bottom - edgeSize)) / edgeSize;
          scrollAmount = Math.ceil(intensity * maxSpeed);
        }
      }

      // Once techniques fill the scroll region, keep the settings hidden for
      // the remainder of this drag—even if they were visible at drag start.
      if (scrollContainer.scrollTop >= techniqueListScrollTop) {
        dragMinScrollTop = techniqueListScrollTop;
      }

      if (scrollContainer.scrollTop < dragMinScrollTop) {
        scrollContainer.scrollTop = dragMinScrollTop;
      }

      if (scrollAmount !== 0) {
        scrollContainer.scrollTop = Math.max(
          dragMinScrollTop,
          scrollContainer.scrollTop + scrollAmount,
        );

        // Dynamically re-evaluate item placement as the list scrolls
        const afterElement = getDragAfterElement(listContainer, currentDragY);
        const dragging = document.querySelector(".dragging");
        if (dragging) {
          if (afterElement == null) listContainer.appendChild(dragging);
          else listContainer.insertBefore(dragging, afterElement);
        }
      }
      dragScrollAnimation = requestAnimationFrame(scrollStep);
    };
    dragScrollAnimation = requestAnimationFrame(scrollStep);
  };

  const stopDragScroll = () => {
    if (dragScrollAnimation) {
      cancelAnimationFrame(dragScrollAnimation);
      dragScrollAnimation = null;
    }
  };

  const defaultTechs = getDefaultTechniques();
  const savedPrefs = readTechniquePreferences();

  let currentOrder = [];
  if (savedPrefs.length > 0) {
    savedPrefs.forEach((p) => {
      const tech = findTechniqueForPreference(p, defaultTechs);
      if (tech) {
        const row = {
          ...tech,
          enabled: p.enabled,
          origLevel: tech.level,
          level: p.level !== undefined ? p.level : tech.level,
          origScore: tech.score,
          currentScore: p.score !== undefined ? p.score : tech.score,
        };
        const existingIndex = currentOrder.findIndex(
          (item) => item.id === tech.id,
        );
        if (existingIndex === -1) currentOrder.push(row);
        else if (!currentOrder[existingIndex].enabled && row.enabled) {
          currentOrder[existingIndex] = row;
        }
      }
    });
    insertMissingDefaultsInOrder(
      currentOrder,
      defaultTechs,
      new Set(currentOrder.map((c) => c.id)),
      defaultPrefRow,
    );
  } else {
    currentOrder = defaultTechs.map(defaultPrefRow);
  }

  // Mandatory techniques form the fixed boundary at the top of the list.
  currentOrder = orderMandatoryTechniquesFirst(currentOrder);

  // 1. Build Static Level Headers
  const headers = [];
  for (let i = 0; i <= 12; i++) {
    const header = document.createElement("div");
    header.className =
      "sortable-level-header mt-4 mb-1 text-[0.95rem] font-bold uppercase text-gray-500 dark:text-gray-300 border-b border-nc-border dark:border-gray-600 pb-1";
    header.dataset.level = i;
    header.textContent = `Level ${i}`;
    listContainer.appendChild(header);
    headers.push(header);
  }

  // 2. Slot items under their current level headers
  currentOrder.forEach((tech) => {
    const item = document.createElement("div");

    const isMandatory = getMandatoryTechniques().includes(tech.name);
    const isUniqueness = getUniquenessTechniques().includes(tech.name);

    item.className = `sortable-item bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-50 border border-gray-200 dark:border-gray-700 rounded-md py-1 px-2 flex justify-between items-center shadow-sm mt-1 transition-[background-color] duration-150 ease-[ease] ${isMandatory ? "locked-item" : ""}`;
    item.draggable = !isMandatory;
    item.dataset.techId = tech.id;
    item.dataset.name = tech.name;
    item.dataset.origLevel = tech.origLevel;
    item.dataset.currentLevel = tech.level;

    item.innerHTML = `
      <div class="flex items-center gap-2 w-full min-w-0 pointer-events-none">
        <span class="shrink-0 text-gray-400 cursor-grab active:cursor-grabbing select-none ${isMandatory ? "opacity-25" : "hover:text-gray-600 dark:hover:text-gray-300"} px-1 text-sm pointer-events-auto">≡</span>
        <input type="checkbox" class="tech-checkbox pointer-events-auto shrink-0 w-3.5 h-3.5 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 ${isUniqueness ? "uniqueness-cb" : ""}"
          ${tech.enabled || isMandatory ? "checked" : ""}
          ${isMandatory ? "disabled" : ""}
        >
        <div class="flex flex-row justify-between w-full min-w-0 items-center gap-1">
          <span class="text-[0.8125rem] font-medium truncate ${isMandatory ? "opacity-50" : ""}" title="${tech.name}">
            ${tech.name}
          </span>
          <div class="flex items-center gap-1 shrink-0 pointer-events-auto">
            <span class="tech-level-text text-[0.6875rem] text-gray-500 dark:text-gray-300 font-normal whitespace-nowrap">
              (Lv.${tech.origLevel})
            </span>
            <input type="text" inputmode="numeric" maxlength="4"
              class="tech-score-input w-12 text-[0.6875rem] text-right rounded-md border border-nc-border dark:border-gray-600 bg-nc-header text-nc-tx dark:text-gray-100 px-1 py-0 leading-tight pointer-events-auto"
              data-default-score="${tech.origScore}"
              value="${tech.currentScore}"
              title="${t("ui_default_score_tooltip", tech.origScore)}"
            >
          </div>
        </div>
      </div>
    `;

    // Sanitize score input: non-negative integer only; snap to default on failure
    const scoreInput = item.querySelector(".tech-score-input");
    const cb = item.querySelector(".tech-checkbox"); // Grab the checkbox

    // Dynamically update visuals while the user types
    scoreInput.addEventListener("input", () => {
      updateListLabels();
    });

    // Trigger the hierarchy validation upon checking/unchecking
    cb.addEventListener("change", () => {
      updateListLabels();
    });

    scoreInput.addEventListener("blur", () => {
      const parsed = parseInt(scoreInput.value, 10);
      if (!Number.isInteger(parsed) || parsed < 0) {
        scoreInput.value = scoreInput.dataset.defaultScore;
      } else {
        scoreInput.value = parsed; // strip whitespace/leading zeros
      }
      updateListLabels(); // update again after sanitizing
    });

    // Prevent drag from firing when typing in the input
    // Prevent drag from firing when typing in the input
    scoreInput.addEventListener("mousedown", (e) => e.stopPropagation());
    scoreInput.addEventListener("dragstart", (e) => e.stopPropagation());
    // Drop it in right before the *next* level header
    const targetLevel = parseInt(item.dataset.currentLevel, 10);
    if (targetLevel < 12)
      listContainer.insertBefore(item, headers[targetLevel + 1]);
    else listContainer.appendChild(item);

    // Drag behavior
    item.addEventListener("dragstart", (e) => {
      item.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
      techniqueListScrollTop = getTechniqueListScrollTop(
        scrollContainer,
        listContainer,
      );
      dragMinScrollTop = Math.min(
        scrollContainer.scrollTop,
        techniqueListScrollTop,
      );
      startDragScroll(); // <-- Start auto-scrolling engine
    });
    item.addEventListener("dragend", () => {
      item.classList.remove("dragging");
      updateListLabels(); // Visually recalculate level overrides!
      stopDragScroll(); // <-- Stop auto-scrolling engine
      currentDragY = 0;
    });
  });

  updateListLabels(); // Run instantly to colorize any pre-existing overrides

  // Uniqueness Toggles Setup
  const uniqToggles = document.querySelectorAll(".uniqueness-cb");
  const masterToggle = document.getElementById("toggle-uniqueness-btn");
  const updateMaster = () =>
    (masterToggle.checked = Array.from(uniqToggles).every((cb) => cb.checked));
  updateMaster();
  masterToggle.onchange = (e) =>
    uniqToggles.forEach((cb) => (cb.checked = e.target.checked));
  uniqToggles.forEach((cb) => cb.addEventListener("change", updateMaster));

  // Drag over
  listContainer.ondragover = (e) => {
    e.preventDefault();
    currentDragY = e.clientY; // <-- Track mouse/touch Y position for auto-scroll

    const afterElement = getDragAfterElement(listContainer, e.clientY);
    const dragging = document.querySelector(".dragging");
    if (afterElement == null) listContainer.appendChild(dragging);
    else listContainer.insertBefore(dragging, afterElement);
  };

  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

/** A preferences row for a technique the user has never customized. */
function defaultPrefRow(tech) {
  return {
    ...tech,
    enabled: tech.defaultEnabled,
    origLevel: tech.level,
    origScore: tech.score,
    currentScore: tech.score,
  };
}

function getDragAfterElement(container, y) {
  // Allow evaluating headers and draggable items to drop correctly in between segments
  let draggableElements = [
    ...container.querySelectorAll(
      ".sortable-item:not(.dragging):not(.locked-item), .sortable-level-header",
    ),
  ];

  // Nothing may be inserted before the two mandatory techniques.
  const lockedItems = [...container.querySelectorAll(".locked-item")];
  const lastLockedItem = lockedItems.at(-1);
  if (lastLockedItem) {
    const children = [...container.children];
    const boundaryIndex = children.indexOf(lastLockedItem);
    draggableElements = draggableElements.filter(
      (element) => children.indexOf(element) > boundaryIndex,
    );
  }

  return draggableElements.reduce(
    (closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      if (offset < 0 && offset > closest.offset)
        return { offset: offset, element: child };
      else return closest;
    },
    { offset: Number.NEGATIVE_INFINITY },
  ).element;
}

// Bind Button Listeners
document.addEventListener("DOMContentLoaded", () => {
  // Boot the Blossom workers now so their startup overlaps the analysis
  // that runs before the first Blossom call.
  warmBlossomWorkers();
  globalThis.SudokuImageImport?.init();

  // --- TABS ---
  document.querySelectorAll("[data-pref-tab]").forEach((tab) => {
    tab.addEventListener("click", () => setPreferencesTab(tab.dataset.prefTab));
  });

  // --- SAVE BUTTON ---
  document
    .getElementById("pref-save-btn")
    .addEventListener("click", async () => {
      const items = document.querySelectorAll(".sortable-item");
      const prefs = orderMandatoryTechniquesFirst(
        Array.from(items).map((item) => {
          const defaultScore = parseInt(
            item.querySelector(".tech-score-input").dataset.defaultScore,
            10,
          );
          const parsedScore = parseInt(
            item.querySelector(".tech-score-input").value,
            10,
          );
          const score =
            Number.isInteger(parsedScore) && parsedScore >= 0
              ? parsedScore
              : defaultScore;
          return {
            id: item.dataset.techId,
            name: item.dataset.name,
            enabled: item.querySelector("input[type='checkbox']").checked,
            level: parseInt(item.dataset.currentLevel, 10),
            score: score,
          };
        }),
      );

      // 1. Save the exact dragged order and toggle states to local cache
      writeStoredText(
        localStorage,
        "sudokuTechniquePrefs",
        JSON.stringify(prefs),
      ) || notifyStorageWriteFailed();
      const difficultyEngine = document.getElementById(
        "difficulty-engine-select",
      )?.value;
      if (difficultyEngines.has(difficultyEngine)) {
        writeStoredText(
          localStorage,
          difficultyEngineStorageKey,
          difficultyEngine,
        ) || notifyStorageWriteFailed();
      }
      const displayMode = document.getElementById("display-mode-select").value;
      if (displayMode === "A" || displayMode === "B") {
        candidatePopupFormat = displayMode;
        writeStoredText(
          localStorage,
          "sudokuDisplayFormat",
          candidatePopupFormat,
        ) || notifyStorageWriteFailed();
      }
      const selectedHighlightMode = document.getElementById(
        "highlight-mode-select",
      )?.value;
      if (
        selectedHighlightMode === "cell" ||
        selectedHighlightMode === "candidate"
      ) {
        highlightMode = selectedHighlightMode;
        writeStoredText(localStorage, "sudokuHighlightMode", highlightMode) ||
          notifyStorageWriteFailed();
      }
      isExperimentalMode =
        document.getElementById("experimental-mode-toggle").checked &&
        !arePencilsHidden;
      saveExperimentalModePreference();
      const labDrawingToggle = document.getElementById("lab-drawing-toggle");
      isLabDrawingMode = labDrawingToggle
        ? labDrawingToggle.checked && !arePencilsHidden
        : isExperimentalMode;
      saveLabDrawingModePreference();
      const autoSingleToggle = document.getElementById("auto-single-toggle");
      if (autoSingleToggle) {
        const wasAutoSingleMode = isAutoSingleMode;
        isAutoSingleMode = autoSingleToggle.checked;
        saveAutoSingleModePreference();
        if (!wasAutoSingleMode && applyAutoSingles()) {
          saveState();
          checkCompletion();
        }
      }
      const discordGridToggle = document.getElementById("discord-grid-toggle");
      if (discordGridToggle) {
        includeDiscordGrid = discordGridToggle.checked;
        saveDiscordGridPreference();
      }
      const ahsHlsToggle = document.getElementById("ahs-hls-toggle");
      if (ahsHlsToggle) useAhsHls = ahsHlsToggle.checked;
      const dof2FishToggle = document.getElementById("dof2-fish-toggle");
      if (dof2FishToggle) useDof2Fish = dof2FishToggle.checked;
      const advancedDetailToggle = document.getElementById(
        "advanced-detail-toggle",
      );
      if (advancedDetailToggle) {
        useAdvancedDetail = advancedDetailToggle.checked;
      }
      saveSolverLogicPreferences();
      updateControls();
      renderPuzzleLevelLabel();
      renderBoard();
      invalidateCandidateGeometry();
      renderLines();

      // 2. Close the modal
      document.getElementById("preferences-modal").classList.add("hidden");
      document.getElementById("preferences-modal").classList.remove("flex");

      // 3. Safely exit solver mode if it's open (prevents timeline glitches with new rules)
      if (typeof isSolverMode !== "undefined" && isSolverMode) {
        exitSolverMode();
      }

      // 4. Wipe the old technique cache so the new order isn't bypassed
      if (typeof techniqueResultCache !== "undefined") {
        techniqueResultCache.clear();
      }

      // 5. Force a fresh "Refresh/Re-evaluation" of the board
      currentEvaluationId++;
      showMessage(t("ui_prefs_saved_reeval_status"), "blue");

      await evaluateBoardDifficulty({ waitForFrame: false });

      showMessage(t("ui_board_eval_updated_status"), "green");
    });

  // --- CANCEL BUTTON ---
  document.getElementById("pref-cancel-btn").addEventListener("click", () => {
    document.getElementById("preferences-modal").classList.add("hidden");
    document.getElementById("preferences-modal").classList.remove("flex");
  });

  document
    .getElementById("batch-rating-open-btn")
    ?.addEventListener("click", () => {
      document.getElementById("preferences-modal").classList.add("hidden");
      document.getElementById("preferences-modal").classList.remove("flex");
      window.BatchRating?.open();
    });

  // --- DEFAULT BUTTON ---
  // --- DEFAULT BUTTON ---
  document
    .getElementById("pref-default-btn")
    .addEventListener("click", async () => {
      const activeTab = document.querySelector(
        '[data-pref-tab][aria-selected="true"]',
      );
      const activePanel =
        activeTab &&
        document.getElementById(activeTab.getAttribute("aria-controls"));
      const resetsGroup = (controlId) =>
        !activePanel ||
        activePanel.contains(document.getElementById(controlId));
      const resetsTechniques = resetsGroup("technique-list-container");

      if (resetsGroup("display-mode-select")) {
        removeStored(localStorage, difficultyEngineStorageKey);
        candidatePopupFormat = "A";
        writeStoredText(
          localStorage,
          "sudokuDisplayFormat",
          candidatePopupFormat,
        ) || notifyStorageWriteFailed();
        highlightMode = "cell";
        writeStoredText(localStorage, "sudokuHighlightMode", highlightMode) ||
          notifyStorageWriteFailed();
      }
      if (resetsGroup("experimental-mode-toggle")) {
        isExperimentalMode = false;
        isLabDrawingMode = false;
        saveExperimentalModePreference();
        saveLabDrawingModePreference();
      }
      if (resetsGroup("auto-single-toggle")) {
        isAutoSingleMode = false;
        saveAutoSingleModePreference();
      }
      if (resetsGroup("discord-grid-toggle")) {
        includeDiscordGrid = false;
        saveDiscordGridPreference();
      }
      if (resetsTechniques) {
        removeStored(localStorage, "sudokuTechniquePrefs");
        useAhsHls = false;
        useDof2Fish = false;
        saveSolverLogicPreferences();
      }
      if (resetsGroup("advanced-detail-toggle")) {
        useAdvancedDetail = false;
        saveSolverLogicPreferences();
        // Steps already found keep the notation they were written in.
        if (isSolverMode) exitSolverMode();
        techniqueResultCache.clear();
      }

      updateControls();
      renderPuzzleLevelLabel();
      renderBoard();
      invalidateCandidateGeometry();
      renderLines();

      document.getElementById("preferences-modal").classList.add("hidden");
      document.getElementById("preferences-modal").classList.remove("flex");

      if (!resetsTechniques) {
        showMessage(t("ui_defaults_restored_status"), "green");
        return;
      }

      // 5. Safely exit solver mode and wipe cache
      if (typeof isSolverMode !== "undefined" && isSolverMode) exitSolverMode();
      if (typeof techniqueResultCache !== "undefined") {
        techniqueResultCache.clear();
      }

      // 6. Force a fresh "Refresh/Re-evaluation" using defaults
      currentEvaluationId++;
      showMessage(t("ui_defaults_restored_reeval_status"), "blue");

      await evaluateBoardDifficulty({ waitForFrame: false });

      showMessage(t("ui_defaults_restored_status"), "green");
    });
});

// --- ASCII Grid Generation ---
function generateAsciiGrid() {
  const board = boardState.map((row) => row.map((cell) => cell.value));
  const pencils = boardState.map((row) => row.map((cell) => cell.pencils));

  // Helper: Check if a number exists in Row, Col, or Box
  const isValueInvalid = (r, c, num) => {
    // Check Row
    for (let k = 0; k < 9; k++) {
      if (board[r][k] === num) return true;
    }
    // Check Col
    for (let k = 0; k < 9; k++) {
      if (board[k][c] === num) return true;
    }
    // Check Box
    const startR = Math.floor(r / 3) * 3;
    const startC = Math.floor(c / 3) * 3;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (board[startR + i][startC + j] === num) return true;
      }
    }
    return false;
  };

  // 1. Generate all cell strings and find max width per column
  const cellStrings = Array(9)
    .fill(null)
    .map(() => Array(9).fill(""));
  const colWidths = Array(9).fill(0);

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      let s = "";

      if (board[r][c] !== 0) {
        // Case A: Concrete Value
        s = board[r][c].toString();
      } else if (pencils[r][c].size > 0) {
        // Case B: User-entered Pencil Marks
        s = [...pencils[r][c]].sort().join("");
      } else {
        // Case C: Empty Cell -> Calculate all valid candidates
        const validCandidates = [];
        for (let n = 1; n <= 9; n++) {
          if (!isValueInvalid(r, c, n)) {
            validCandidates.push(n);
          }
        }
        s = validCandidates.join("");
      }

      cellStrings[r][c] = s;

      // Update dynamic column width
      if (s.length > colWidths[c]) {
        colWidths[c] = s.length;
      }
    }
  }

  // 2. Helper to generate separator lines
  const makeLine = (left, mid, cross, right, fill) => {
    let line = left;
    for (let b = 0; b < 3; b++) {
      let boxLen = 0;
      for (let i = 0; i < 3; i++) {
        const c = b * 3 + i;
        boxLen += 1 + colWidths[c];
      }
      line += fill.repeat(boxLen);
      if (b < 2) line += cross;
    }
    line += right + "\n";
    return line;
  };

  let output = "";
  output += makeLine(".", ".", ".", ".", "-"); // Top

  for (let r = 0; r < 9; r++) {
    let rowStr = "|";
    for (let c = 0; c < 9; c++) {
      rowStr += " " + cellStrings[r][c].padEnd(colWidths[c], " ");
      if (c === 2 || c === 5) {
        rowStr += "|";
      }
    }
    rowStr += "|\n";
    output += rowStr;

    if (r === 2 || r === 5) {
      output += makeLine(":", "+", "+", ":", "-"); // Mid
    }
  }

  output += makeLine("'", "'", "'", "'", "-"); // Bot
  return output;
}

/**
 * Snapshots the board as a YZF/HoDoKu library string,
 * `:0000:x:<board>:<eliminations>::`. Givens stay bare, user-placed values
 * carry a `+`, and every legal candidate a cell no longer holds is listed as a
 * `<digit><row><col>` elimination. Cells without pencil marks keep their legal
 * candidates, matching how generateAsciiGrid() reads them.
 */
function generateLibraryString() {
  const board = boardState.map((row) => row.map((cell) => cell.value));
  let boardPart = "";
  const eliminations = [];

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = boardState[r][c];
      if (cell.value !== 0) {
        boardPart += cell.isGiven ? String(cell.value) : `+${cell.value}`;
        continue;
      }
      boardPart += ".";
      if (cell.pencils.size === 0) continue;
      for (let num = 1; num <= 9; num++) {
        if (isValid(board, r, c, num) && !cell.pencils.has(num)) {
          eliminations.push(`${num}${r + 1}${c + 1}`);
        }
      }
    }
  }

  return `:0000:x:${boardPart}:${eliminations.join(" ")}::`;
}

// --- Image Grid Generation ---
/**
 * Writes text to the clipboard and toasts either the caller's success message
 * or the shared failure message.
 */
function copyTextToClipboard(text, successKey) {
  navigator.clipboard
    .writeText(text)
    .then(() => {
      showMessage(t(successKey), "green");
    })
    .catch((err) => {
      console.error("Copy failed:", err);
      showMessage(t("ui_copy_initial_grid_error"), "red");
    });
}

/** Ctrl+C copies the grid as text, Ctrl+Shift+C as an image. */
function copyBoardShortcut(asImage) {
  if (asImage) copyGridAsImage();
  else copyTextToClipboard(generateAsciiGrid(), "ui_ascii_board_copied");
}

function copyGridAsImage() {
  copyCanvasToClipboard(renderGridImage(900));
}

function renderGridImage(size) {
  const cellSize = size / 9;

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  // 1. Fill Background (Always White)
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, size, size);

  // --- NEW HELPER: Force Light Mode Colors ---
  const isDark = document.documentElement.classList.contains("dark");
  const getLightColor = (color, type) => {
    // If not in dark mode or color is missing, use as-is
    if (!color || !isDark) return color;

    let darkPal, lightPal;
    if (type === "cell") {
      darkPal = typeof colorPalette800 !== "undefined" ? colorPalette800 : [];
      lightPal = typeof colorPalette300 !== "undefined" ? colorPalette300 : [];
    } else if (type === "candidate") {
      darkPal = typeof colorPalette400 !== "undefined" ? colorPalette400 : [];
      lightPal = typeof colorPalette600 !== "undefined" ? colorPalette600 : [];
    } else if (type === "line") {
      darkPal = typeof colorPalette600 !== "undefined" ? colorPalette600 : [];
      lightPal = typeof colorPalette450 !== "undefined" ? colorPalette450 : [];
    } else {
      return color;
    }

    const idx = darkPal.indexOf(color);
    return idx !== -1 && lightPal[idx] ? lightPal[idx] : color;
  };

  // 2. Fill Colored Cells (Support Array stripes)
  ctx.globalAlpha = 0.4;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = boardState[r][c];
      if (cell.cellColor) {
        if (Array.isArray(cell.cellColor)) {
          const colors = cell.cellColor.map((col) =>
            getLightColor(col, "cell"),
          );
          const stripeWidth = cellSize / colors.length;
          colors.forEach((color, i) => {
            ctx.fillStyle = color;
            ctx.fillRect(
              c * cellSize + i * stripeWidth,
              r * cellSize,
              stripeWidth,
              cellSize,
            );
          });
        } else {
          ctx.fillStyle = getLightColor(cell.cellColor, "cell");
          ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
        }
      }
    }
  }
  ctx.globalAlpha = 1.0;

  // 3. Draw Grid Lines (Hardcoded to dark colors for white background)
  for (let i = 0; i <= 9; i++) {
    const isMajor = i % 3 === 0;
    ctx.beginPath();
    ctx.moveTo(i * cellSize, 0);
    ctx.lineTo(i * cellSize, size);
    ctx.lineWidth = isMajor ? 4 : 1.5;
    ctx.strokeStyle = isMajor ? "#111827" : "#9ca3af";
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * cellSize);
    ctx.lineTo(size, i * cellSize);
    ctx.lineWidth = isMajor ? 4 : 1.5;
    ctx.strokeStyle = isMajor ? "#111827" : "#9ca3af";
    ctx.stroke();
  }

  // Redraw outer border to ensure it isn't clipped
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#111827";
  ctx.strokeRect(0, 0, size, size);

  // Helper for candidate coordinates
  const format =
    typeof candidatePopupFormat !== "undefined" ? candidatePopupFormat : "A";
  const skewed = typeof TLG !== "undefined" && TLG.isActive();
  const getCandCoords = (r, c, n) => {
    const order =
      format === "A"
        ? [1, 2, 3, 4, 5, 6, 7, 8, 9]
        : [7, 8, 9, 4, 5, 6, 1, 2, 3];
    const slot = candidateSlotPoint(order.indexOf(n), skewed);
    return { x: (c + slot.x) * cellSize, y: (r + slot.y) * cellSize };
  };

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // 4. Draw Lines First (Behind Candidates)

  const tlgModel =
    typeof TLG !== "undefined" && TLG.isActive() ? TLG.buildModel() : null;
  const shownLines = tlgModel ? [] : drawnLines;
  shownLines.forEach((line) => {
    // --- ADDED: Set transparency dynamically based on line style ---
    ctx.globalAlpha = line.style === "dash" ? 0.5 : 0.6;

    const start = getCandCoords(line.r1, line.c1, line.n1);
    const end = getCandCoords(line.r2, line.c2, line.n2);

    const radiusVal = line.style === "solid" ? 14 : 10;

    let x1 = start.x,
      y1 = start.y,
      x2 = end.x,
      y2 = end.y;
    const dx = x2 - x1,
      dy = y2 - y1;
    const originalLen = Math.sqrt(dx * dx + dy * dy);

    // Shorten the endpoints so they don't overlap the numbers
    if (originalLen > radiusVal * 2) {
      x1 += (dx / originalLen) * radiusVal;
      y1 += (dy / originalLen) * radiusVal;
      x2 -= (dx / originalLen) * radiusVal;
      y2 -= (dy / originalLen) * radiusVal;
    }

    ctx.beginPath();
    ctx.moveTo(x1, y1);

    if (line.style === "dash") {
      // Calculate current vector and length after shortening
      const cDx = x2 - x1;
      const cDy = y2 - y1;
      const cLen = Math.sqrt(cDx * cDx + cDy * cDy);

      // Find the midpoint
      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2;

      // Calculate perpendicular (normal) vector
      let nx = -cDy / cLen;
      let ny = cDx / cLen;

      // --- NEW: Enforce consistent curve direction ---
      // This prevents parallel lines drawn in opposite directions from intersecting
      if (ny < 0 || (ny === 0 && nx < 0)) {
        nx = -nx;
        ny = -ny;
      }

      // --- NEW: Cap the intensity of the curve ---
      // Uses 12% of length (down from 15%) and caps the maximum bow distance to 45px
      const curveOffset = Math.min(cLen * 0.12, 45);

      let cpX = midX + nx * curveOffset;
      let cpY = midY + ny * curveOffset;

      const safeMargin = 15;
      if (
        cpX < safeMargin ||
        cpX > size - safeMargin ||
        cpY < safeMargin ||
        cpY > size - safeMargin
      ) {
        // If the curve bows outward past the edge, flip the normal vector to bow inward
        cpX = midX - nx * curveOffset;
        cpY = midY - ny * curveOffset;
      }

      // Draw curved line
      ctx.quadraticCurveTo(cpX, cpY, x2, y2);
    } else {
      // Draw straight line for solid
      ctx.lineTo(x2, y2);
    }

    ctx.strokeStyle = getLightColor(line.color, "line"); // Apply Light Mode Color
    ctx.lineWidth = line.style === "solid" ? 6 : 4;
    ctx.setLineDash(line.style === "dash" ? [12, 12] : []);
    ctx.lineCap = "round";
    ctx.stroke();
  });

  // Reset opacity back to 100% for text rendering
  ctx.globalAlpha = 1.0;
  const tlgCoord = (m) => getCandCoords(m.r, m.c, m.n);
  if (tlgModel) TLGRenderer.renderCanvasSets(ctx, tlgModel, tlgCoord, size / 100);
  const tlgCandColors = new Map();
  for (const m of (tlgModel && tlgModel.alsCands) || []) {
    const colors = m.exportColors;
    tlgCandColors.set(m.r * 81 + m.c * 9 + m.n, colors.length === 1 ? colors[0] : colors);
  }
  // 5. Draw Numbers and Candidates
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = boardState[r][c];

      if (cell.value !== 0) {
        // Concrete Numbers
        ctx.font = cell.isGiven ? "600 60px sans-serif" : "400 60px sans-serif";
        ctx.fillStyle = cell.isGiven ? "#111827" : "#4a6da7"; // Dark colors for white BG
        ctx.fillText(
          cell.value,
          c * cellSize + cellSize / 2,
          r * cellSize + cellSize / 2 + 4,
        );
      } else if (cell.pencils.size > 0) {
        // Pencil Marks (Support Array gradients)
        ctx.font = `700 ${skewed ? Math.round(24 * TLG_CANDIDATE_SCALE) : 24}px sans-serif`;
        for (let n of cell.pencils) {
          const coords = getCandCoords(r, c, n);
          let candColor = cell.pencilColors.has(n)
            ? cell.pencilColors.get(n)
            : "#6b7280";
          if (tlgCandColors.has(r * 81 + c * 9 + n)) {
            candColor = tlgCandColors.get(r * 81 + c * 9 + n);
          }

          if (Array.isArray(candColor)) {
            const textWidth = ctx.measureText(n).width;
            const grad = ctx.createLinearGradient(
              coords.x - textWidth / 2,
              coords.y,
              coords.x + textWidth / 2,
              coords.y,
            );
            const colors = candColor.map((col) =>
              getLightColor(col, "candidate"),
            );
            const step = 1 / colors.length;
            colors.forEach((color, i) => {
              grad.addColorStop(i * step, color);
              grad.addColorStop((i + 1) * step, color);
            });
            ctx.fillStyle = grad;
          } else {
            ctx.fillStyle = getLightColor(candColor, "candidate");
          }
          ctx.fillText(n, coords.x, coords.y + 2);

          const circleColor = cell.candCircles.get(n);
          const slashColor = cell.candSlashes.get(n);
          if (!tlgModel && (circleColor || slashColor)) {
            const markR = (cellSize / 3) * 0.42;
            ctx.lineWidth = 2.5;
            ctx.setLineDash([]);
            ctx.lineCap = "round";
            if (Array.isArray(circleColor)) {
              ctx.lineCap = "butt";
              const step = (Math.PI * 2) / circleColor.length;
              circleColor.forEach((color, i) => {
                ctx.strokeStyle = color;
                ctx.beginPath();
                ctx.arc(
                  coords.x,
                  coords.y,
                  markR,
                  Math.PI + step * i,
                  Math.PI + step * (i + 1),
                );
                ctx.stroke();
              });
              ctx.lineCap = "round";
            } else if (circleColor) {
              ctx.strokeStyle = circleColor;
              ctx.beginPath();
              ctx.arc(coords.x, coords.y, markR, 0, Math.PI * 2);
              ctx.stroke();
            }
            if (Array.isArray(slashColor)) {
              ctx.lineCap = "butt";
              const d = markR * 0.72;
              const n = slashColor.length;
              slashColor.forEach((color, i) => {
                const t1 = -d + (2 * d * i) / n;
                const t2 = -d + (2 * d * (i + 1)) / n;
                ctx.strokeStyle = color;
                ctx.beginPath();
                ctx.moveTo(coords.x + t1, coords.y + t1);
                ctx.lineTo(coords.x + t2, coords.y + t2);
                ctx.moveTo(coords.x - t1, coords.y + t1);
                ctx.lineTo(coords.x - t2, coords.y + t2);
                ctx.stroke();
              });
            } else if (slashColor) {
              ctx.strokeStyle = slashColor;
              const d = markR * 0.72;
              ctx.beginPath();
              ctx.moveTo(coords.x - d, coords.y - d);
              ctx.lineTo(coords.x + d, coords.y + d);
              ctx.moveTo(coords.x - d, coords.y + d);
              ctx.lineTo(coords.x + d, coords.y - d);
              ctx.stroke();
            }
          }
        }
      }
    }
  }

  if (tlgModel) {
    ctx.font = `700 ${skewed ? Math.round(24 * TLG_CANDIDATE_SCALE) : 24}px sans-serif`;
    ctx.fillStyle = TLGRenderer.EXPORT_COLORS.cannibal;
    for (const m of tlgModel.missingCands) {
      const coords = getCandCoords(m.r, m.c, m.n);
      ctx.fillText(m.n, coords.x, coords.y + 2);
    }
    TLGRenderer.renderCanvasBadges(ctx, tlgModel, tlgCoord, size / 100);
  }
  return canvas;
}

function copyCanvasToClipboard(canvas) {
  try {
    canvas.toBlob((blob) => {
      if (!blob) {
        showMessage(t("ui_image_generation_error"), "red");
        return;
      }
      const item = new ClipboardItem({ "image/png": blob });
      navigator.clipboard
        .write([item])
        .then(() => {
          showMessage(t("ui_image_copied_status"), "green");
        })
        .catch((err) => {
          console.error("Clipboard write failed:", err);
          showMessage(t("ui_clipboard_permission_error"), "red");
        });
    }, "image/png");
  } catch (err) {
    console.error("Canvas toBlob failed:", err);
    showMessage(t("ui_image_copy_error"), "red");
  }
}

/**
 * specific helper to map hex codes to "[Color N]" format
 */
function getColorName(hex) {
  if (!hex) return t("ui_color_mode_btn_mobile");

  // Group palettes to make the search logic scalable
  const palettes = [
    colorPalette300,
    colorPalette400,
    colorPalette500,
    colorPalette450,
    colorPalette600,
    // colorPalette700,
    colorPalette800,
  ];

  // Check each palette and return immediately if found
  for (const palette of palettes) {
    const idx = palette.indexOf(hex);
    if (idx !== -1) {
      return t("ui_color_indexed_name", idx + 1);
    }
  }

  return t("ui_custom_color");
}

/**
 * Compares two board states and returns a detailed string description.
 */
function formatLineLabel(l) {
  if (!l) return "";
  const connector = l.style === "solid" ? "=" : "-";
  return `(${l.n1})r${l.r1 + 1}c${l.c1 + 1}${connector}(${l.n2})r${l.r2 + 1}c${l.c2 + 1}`;
}

function getLineDiffDescription(before, after) {
  if (!before) before = [];
  if (!after) after = [];

  // Helper to check if two lines are the "same" (coordinates & props)
  // We check both directions (A->B and B->A) just in case
  const isSameLine = (a, b) => {
    const forward =
      a.r1 === b.r1 &&
      a.c1 === b.c1 &&
      a.n1 === b.n1 &&
      a.r2 === b.r2 &&
      a.c2 === b.c2 &&
      a.n2 === b.n2;
    const backward =
      a.r1 === b.r2 &&
      a.c1 === b.c2 &&
      a.n1 === b.n2 &&
      a.r2 === b.r1 &&
      a.c2 === b.c1 &&
      a.n2 === b.n1;

    // For exact match, style and color must also match
    return (forward || backward) && a.color === b.color && a.style === b.style;
  };

  // Case 1: Line Added
  if (after.length > before.length) {
    // Find the line in 'after' that isn't in 'before'
    const added = after.find((a) => !before.some((b) => isSameLine(a, b)));
    if (added) return t("ui_line_added_detail", formatLineLabel(added));
    return t("ui_line_added");
  }

  // Case 2: Line Removed
  if (before.length > after.length) {
    // Find the line in 'before' that isn't in 'after'
    const removed = before.find((b) => !after.some((a) => isSameLine(a, b)));
    if (removed) return t("ui_line_removed_detail", formatLineLabel(removed));
    return t("ui_line_removed");
  }

  // Case 3: Line Modified (Style/Color change)
  // We look for a line that has the same coordinates but different style/color
  if (JSON.stringify(before) !== JSON.stringify(after)) {
    const changed = after.find((a) => {
      // Find the "same coordinate" line in the 'before' array
      const match = before.find(
        (b) =>
          (a.r1 === b.r1 &&
            a.c1 === b.c1 &&
            a.n1 === b.n1 &&
            a.r2 === b.r2 &&
            a.c2 === b.c2 &&
            a.n2 === b.n2) ||
          (a.r1 === b.r2 &&
            a.c1 === b.c2 &&
            a.n1 === b.n2 &&
            a.r2 === b.r1 &&
            a.c2 === b.c1 &&
            a.n2 === b.n1),
      );
      // If found, check if properties changed
      return match && (match.color !== a.color || match.style !== a.style);
    });

    if (changed) return t("ui_line_updated", formatLineLabel(changed));
    return t("ui_line_style_updated");
  }

  return null;
}

function getDiffDescription(before, after) {
  let placements = [];
  let valueRemovals = [];
  let otherChanges = [];
  let totalChangedCells = 0;

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const b = before[r][c];
      const a = after[r][c];
      let isCellChanged = false;
      let cellDesc = null;

      // 1. Value Logic (Concrete Numbers)
      if (b.value !== a.value) {
        isCellChanged = true;
        if (a.value !== 0) {
          placements.push(t("ui_placed_r_c", r + 1, c + 1, a.value));
        } else {
          valueRemovals.push(t("ui_removed_from_r_c", b.value, r + 1, c + 1));
        }
      }
      // 2. Pencil Marks (Candidates)
      else if (b.value === a.value) {
        const added = [];
        const removed = [];

        a.pencils.forEach((p) => {
          if (!b.pencils.has(p)) added.push(p);
        });
        b.pencils.forEach((p) => {
          if (!a.pencils.has(p)) removed.push(p);
        });

        if (added.length > 0) {
          isCellChanged = true;
          cellDesc = t("ui_marked_r_c", added.join(""), r + 1, c + 1);
        } else if (removed.length > 0) {
          isCellChanged = true;
          cellDesc = t("ui_unmarked_r_c", removed.join(""), r + 1, c + 1);
        }

        // 3. Colors (Cell & Candidate)
        if (!isCellChanged) {
          // Cell Color
          if (b.cellColor !== a.cellColor) {
            isCellChanged = true;
            if (a.cellColor) {
              const cName = getColorName(a.cellColor);
              cellDesc = t("ui_cell_color_added", cName, r + 1, c + 1);
            } else {
              cellDesc = t("ui_cell_color_cleared", r + 1, c + 1);
            }
          }
          // Candidate Colors
          else {
            for (let n = 1; n <= 9; n++) {
              const cB = b.pencilColors.get(n);
              const cA = a.pencilColors.get(n);
              if (cB !== cA) {
                isCellChanged = true;
                if (cA) {
                  const cName = getColorName(cA);
                  cellDesc = t("ui_cand_color_added", cName, n, r + 1, c + 1);
                } else {
                  cellDesc = t("ui_cand_color_cleared", n, r + 1, c + 1);
                }
                break; // Stop after finding one change per cell
              }
            }
          }
        }

        // 4. Candidate Markers (Circle / X)
        if (!isCellChanged) {
          for (let n = 1; n <= 9; n++) {
            let markKey = null;
            let color;
            if (
              !areHistoryColorsEqual(b.candCircles.get(n), a.candCircles.get(n))
            ) {
              markKey = "ui_msg_circle_short";
              color = a.candCircles.get(n);
            } else if (
              !areHistoryColorsEqual(b.candSlashes.get(n), a.candSlashes.get(n))
            ) {
              markKey = "ui_msg_slash_short";
              color = a.candSlashes.get(n);
            }
            if (markKey) {
              isCellChanged = true;
              cellDesc = t(
                color ? "ui_msg_mark_added" : "ui_msg_mark_removed",
                t(markKey),
                n,
                r + 1,
                c + 1,
              );
              break; // Stop after finding one change per cell
            }
          }
        }

        if (cellDesc) otherChanges.push(cellDesc);
      }

      if (isCellChanged) {
        totalChangedCells++;
      }
    }
  }

  // --- PRIORITIZATION ---
  if (placements.length === 1) return placements[0];
  if (valueRemovals.length === 1 && placements.length === 0)
    return valueRemovals[0];
  if (totalChangedCells === 1 && otherChanges.length > 0)
    return otherChanges[0];
  if (totalChangedCells === 0) return t("ui_undo_no_visible_changes");
  return t("ui_multiple_cells_updated_highlight_wipe_reset_solve");
}

function getHighlightDiff(before, after) {
  // Check if highlight state or digit changed
  if (
    before.highlightState !== after.highlightState ||
    before.highlightedDigit !== after.highlightedDigit
  ) {
    // Case 1: Highlight Turned Off
    if (after.highlightState === 0) {
      return t("ui_unhighlighted_all");
    }
    // Case 2: Digit Highlighted
    if (after.highlightState === 1) {
      return t("ui_highlighted_digit", after.highlightedDigit);
    }
    // Case 3: Bi-value Highlighted
    if (after.highlightState === 2) {
      return t("ui_highlighted_bi_value_cells");
    }
  }
  return null;
}

// --- URL Parameter Handling ---
function encodeBoardState() {
  return encodeSharedBoardState(boardState);
}

// --- URL Parameter Handling ---
// --- URL PARAMETER HANDLING ---

// A link that did not load leaves the caller to fall back to the daily puzzle,
// and that fallback writes its own messages over this one. So the reason is
// held here and shown once afterwards, as a key rather than a string, so a
// later language switch still relabels it.
let pendingUrlLoadError = null;

function flushPendingUrlLoadError() {
  if (!pendingUrlLoadError) return;
  const key = pendingUrlLoadError;
  pendingUrlLoadError = null;
  showMessage(t(key), "red");
}

async function handleUrlParameters() {
  const urlParams = new URLSearchParams(window.location.search);
  // URLSearchParams has already decoded these. Decoding a second time could
  // only corrupt a legitimate value or throw on a malformed escape, which used
  // to take the whole initialization down with it.
  const puzzleStr = urlParams.get("puzzle");
  const stateStr = urlParams.get("state");
  const mode = urlParams.get("mode");

  pendingUrlLoadError = null;

  if (stateStr) {
    const decodedState = decodeBoardState(stateStr);
    if (!decodedState) {
      pendingUrlLoadError = "ui_invalid_puzzle_string_error";
      return false;
    }
    const initialStr = decodedState.initialPuzzleString;
    const userCells = decodedState.userCells;
    dateSelect.value = "";
    levelSelect.value = "";
    puzzleStringInput.value = initialStr;

    // Nothing below may touch the board unless the puzzle really loaded.
    if (!(await loadPuzzle(initialStr))) {
      pendingUrlLoadError = "ui_invalid_puzzle_string_error";
      return false;
    }

    userCells.forEach((uc) => {
      if (uc.type === "user") {
        boardState[Math.floor(uc.index / 9)][uc.index % 9].value = uc.value;
      } else if (uc.type === "candidates") {
        uc.values.forEach((value) =>
          boardState[Math.floor(uc.index / 9)][uc.index % 9].pencils.add(value),
        );
      }
    });

    renderBoard();
    saveState();

    if (mode === "solver") {
      hadUsedSolver = true;
      hadUsedHint = true;
      currentEvaluationId++;
      showMessage(t("ui_evaluating_puzzle_from_url"), "blue");
      await evaluateBoardDifficulty({ waitForFrame: true, showProgress: true });

      enterSolverModeUI();
    } else {
      // Re-evaluate with the actual progressed board state
      currentEvaluationId++;
      await evaluateBoardDifficulty({ waitForFrame: true, showProgress: true });
    }
    return true; // Successfully loaded from URL
  } else if (puzzleStr) {
    const cleanedStr = puzzleStr.replace(/0/g, ".");

    dateSelect.value = "";
    levelSelect.value = "";
    puzzleStringInput.value = cleanedStr;

    if (!(await loadPuzzle(cleanedStr))) {
      pendingUrlLoadError = "ui_invalid_puzzle_string_error";
      return false;
    }

    if (mode === "solver") {
      hadUsedSolver = true;
      hadUsedHint = true;
      currentEvaluationId++;
      showMessage(t("ui_evaluating_puzzle_from_url"), "blue");
      await evaluateBoardDifficulty({ waitForFrame: true, showProgress: true });

      enterSolverModeUI();
    }
    return true; // Successfully loaded from URL
  }

  return false; // No URL parameters found
}
