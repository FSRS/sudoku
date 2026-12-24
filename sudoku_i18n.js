// sudoku_i18n.js - Internationalization Layer
// This file must be loaded BEFORE all other scripts.

const TRANSLATIONS = {
  en: {
    date_today: "Today",
    date_yesterday: "Yesterday",

    // === Header ===
    tooltip_theme: "Toggle theme",
    tooltip_install: "Install app",
    tooltip_offline_ready: "Available offline",
    switch_language: "언어 변경하기",
    tooltip_pref: "Preferences",
    tooltip_share: "Share puzzle link",

    // === Buttons (mode) ===
    btn_number: "Number (Z)",
    btn_draw: "Draw (X)",
    btn_color: "Color (C)",
    btn_vague_hint: "? (V)",
    tooltip_difficulty: "Difficulty Indicator",

    // === Action buttons ===
    btn_undo: "Undo",
    btn_redo: "Redo",
    btn_auto_pencil: "Auto-Pencil",
    btn_solve: "Solve",
    btn_reset: "Quick Reset",
    btn_wipe_draw: "Wipe Draw",
    btn_wipe_colors: "Erase Colors",
    tooltip_undo: "Undo the last action (Ctrl+Z).",
    tooltip_redo: "Redo the last undone action (Ctrl+Y).",
    tooltip_auto_pencil: "Fill all empty cells with possible candidates (A).",
    tooltip_solve: "Open the GUI Solver Mode (S).",
    tooltip_reset: "Clear all user-entered numbers and pencil marks (Q).",
    tooltip_wipe_draw: "Clear all drawn lines (W).",
    tooltip_wipe_colors:
      "Erase all cell and candidate colors, circles, and crosses (E).",

    // === Solver bar ===
    tooltip_prev_step: "Previous Step",
    tooltip_next_step: "Next Step",
    tooltip_view_all:
      "View all applicable techniques on the current board state",
    tooltip_back_solver: "Back to Solver Mode",
    solver_back_btn: "Back",
    vat_mode_text: "Viewing All Teks",

    // === Puzzle string area ===
    btn_load: "Load",
    btn_copy: "Copy",
    placeholder_puzzle:
      "Enter 81 characters, ASCII Grid, \nor YZF Library string...",
    tooltip_load: "Load a custom 81-character puzzle string.",
    tooltip_copy: "Copy puzzle data to clipboard.",

    // === Image import ===
    btn_image_import: "Image",
    tooltip_image_import:
      "Create a puzzle from a Sudoku board image on the clipboard. You can also paste it into the page.",
    aria_image_import: "Create puzzle from clipboard image",
    ui_image_import_reading: "Reading the image…",
    ui_image_import_no_image: "There is no image on the clipboard.",
    ui_image_import_unsupported:
      "This browser can't read the clipboard from a button. Press {0}+V instead.",
    ui_image_import_permission:
      "Clipboard access was denied. Press {0}+V instead.",
    ui_image_import_decode_error: "Couldn't open the image.",
    ui_image_import_canvas_blocked:
      "The browser blocked reading the image. Check its privacy settings.",
    ui_image_import_board_not_found:
      "Couldn't find a Sudoku board in the image. Only screenshots can be read, so check that it isn't a camera photo or a heavily tilted image.",
    ui_image_import_board_too_small:
      "The board is too small. Enlarge it and capture again.",
    ui_image_import_engine_error:
      "Couldn't load the image recognizer. Check your connection and try again.",
    ui_image_import_busy: "Still reading the previous image.",
    ui_image_import_timeout:
      "The image recognizer stopped responding. Try again.",
    image_import_title: "Import from image",
    image_import_help:
      "Select a cell and press 1–9 to fix it. Pressing the same number again clears it. Z switches number/pencil.",
    image_import_counts: "Givens {0} · Placed {1} · Candidate cells {2}",
    image_import_duplicate:
      "Repeated in a row, column or box: {0}. Fix the red cells.",
    image_import_uncertain: "Uncertain cells, marked with a question mark: {0}",
    image_import_cell_status: "r{0}c{1} · {2}",
    image_import_role_given: "Given",
    image_import_role_user: "Placed",
    image_import_empty: "Empty",
    image_import_candidates: "Candidates {0}",
    image_import_uncertain_mark: "Uncertain",
    image_import_role_toggle: "Given ↔ placed",
    image_import_role_flip_all: "Swap all roles",
    image_import_multiple_boards:
      "Several boards found; the largest one was read.",
    image_import_reset: "Undo all changes",
    image_import_view_toggle: "Show result only",
    image_import_discard_confirm: "Discard your corrections?",
    image_import_discard_desc: "The dialog closes without loading the board.",
    image_import_discard: "Discard and close",
    image_import_keep_editing: "Keep editing",
    image_import_wrong_candidates: "Some candidates are wrong",
    image_import_wrong_candidates_desc:
      "Cells whose candidates miss the solution digit ({0}): {1}",
    image_import_refill_load: "Refill candidates and load",

    // === Date modal ===
    modal_date_title: "Enter a Date (2026-03-01 - )",
    btn_cancel: "Cancel",
    btn_submit: "Submit",

    // === Candidate modal ===
    modal_candidate_title: "Color a Candidate",
    modal_circle_candidate_title: "Circle a Candidate",
    modal_cross_candidate_title: "Cross a Candidate",
    btn_close: "Close",

    // === Resume modal ===
    modal_resume_title: "Resume Saved Game?",
    modal_resume_desc: "You have an unfinished puzzle for",
    modal_resume_desc_unlimited: "You have an unfinished Unlimited puzzle for",
    modal_resume_desc_joc: "You have an unfinished Just one cell puzzle for",
    modal_resume_desc_suffix: ".",
    btn_resume: "Resume Puzzle",
    btn_new_game: "New Game",

    // === Solver confirm modal ===
    modal_solver_title: "Solver Mode",
    btn_solver_current: "Start from Current State",
    btn_solver_beginning: "Start from Beginning",

    // === Solver first time modal ===
    modal_solver_first_title: "Solver Mode?",
    modal_solver_first_desc: "Are you sure you want to use the Solver?",
    modal_solver_first_warning:
      '(The "Star" completion mark will be disabled.)',
    btn_solver_confirm: "Of course",
    btn_solver_deny: "not really",

    // === Hint confirm modal ===
    modal_hint_title: "Reveal Hint?",
    modal_hint_desc: "Are you sure you want to use a hint?",
    modal_hint_warning: '(The "Star" completion mark will be disabled.)',
    btn_hint_confirm: "Of course",
    btn_hint_deny: "not really",

    // === Copy modal ===
    modal_copy_title: "Copy Board Data",
    btn_copy_initial: "Copy Initial Grid",
    btn_copy_current: "Copy Current Board",
    btn_copy_yzf: "Copy YZF Format",
    btn_copy_image: "Copy Grid as Image",

    // === Completion share modal ===
    modal_share_results_title: "Share Results",
    modal_share_results_desc: "Choose a format to copy your completion time.",
    btn_copy_discord: "Copy Discord Format",
    btn_copy_plain: "Copy Plain Text",

    btn_confirm: "Confirm",

    // === Reset confirm modal ===
    modal_reset_title: "Quick Reset?",
    modal_reset_desc: "Clear all the progress?",
    btn_clear_board: "Clear Board",

    // === Auto-pencil confirm modal ===
    modal_autopencil_title: "Auto-Pencil",
    modal_autopencil_desc: "Overwrite all the pencil marks?",

    // === Share modal ===
    modal_share_title: "Share Puzzle Link",
    modal_share_desc: "What do you want to share?",
    btn_share_initial: "Initial State",
    btn_share_current: "Current Progress",
    btn_share_playing: "Copy Playing Link",
    btn_share_solver: "Copy Solver Link",
    btn_back: "Back",

    // === Preferences modal ===
    modal_pref_title: "Preferences",
    pref_tab_general: "General",
    pref_tab_techniques: "Techniques",
    pref_tab_lab: "Lab",
    pref_theme: "Toggle Theme",
    pref_difficulty_engine: "Difficulty rating",
    pref_display_mode: "Display Mode",
    pref_display_mode_a: "Phone",
    pref_display_mode_b: "Numpad",
    pref_highlight_mode: "Highlight",
    pref_highlight_mode_cell: "Whole Cell",
    pref_highlight_mode_candidate: "Candidate Only",
    pref_experimental_mode: "Direct Candidate Input",
    pref_experimental_mode_tooltip_desktop:
      "Number mode: click a candidate to set it, right-click to erase it.",
    pref_experimental_mode_tooltip_mobile:
      "Number mode: tap a candidate to set it, long-press to erase it.",
    pref_lab_drawing: "Quick Draw & Color",
    pref_lab_drawing_tooltip_desktop:
      "Draw mode: right-click a candidate to draw a dashed line. Color mode: right-click to apply the previous color.",
    pref_lab_drawing_tooltip_mobile:
      "Draw mode: long-press a candidate to draw a dashed line. Color mode: long-press to apply the previous color, and tap candidates to color them without the popup.",
    pref_auto_single: "Auto Single",
    pref_auto_single_tooltip:
      "Once Auto-Pencil has been used, applies the Lv.0 techniques after every change until none remain.",
    pref_discord_grid: "Initial Grid in Discord Copy",
    pref_discord_grid_tooltip:
      "When you copy your result in Discord format, appends the initial grid drawn with emoji.",
    pref_advanced_detail: "Advanced Detail",
    batch_open: "Batch Rating",
    batch_title: "Batch Rating",
    batch_help:
      "One puzzle per line: 81 characters with . or 0 for blanks, or a line from a puzzle file. Rated with skfr.",
    batch_placeholder: "Paste puzzles here, one per line",
    batch_file: "Open File",
    batch_start: "Start",
    batch_stop: "Stop",
    batch_download_txt: "Download TXT",
    batch_download_csv: "Download CSV",
    batch_progress: "{0} / {1} done",
    batch_summary:
      "Standard {0} · Just one cell {1} · Invalid {2} · Failed {3}",
    batch_stopped: "Stopped. Unfinished lines are left out.",
    batch_empty: "No puzzles to rate.",
    batch_unavailable: "The rating engine is not available.",
    batch_file_error: "Could not read the file.",
    batch_note_unreadable: "Not a puzzle",
    batch_note_failed: "Rating failed ({0})",
    batch_note_no_rating: "The engine returned no rating",
    ui_rating_pending: "rating...",
    ui_rating_stalled: "no response",
    pref_uniqueness: "Enable Uniqueness Techniques",
    pref_ahs_hls: "Use hls in AHS logic",
    pref_dof2_fish: "Use DOF 2 Fish in Chain",
    pref_drag_hint: "Drag & drop to reorder solver priority.",
    btn_pref_reset: "Reset",
    btn_pref_save: "Save",

    // === Install modal ===
    modal_install_title: "Install App",
    install_ios_instructions:
      "Open the browser's Share menu, choose Add to Home Screen, turn on Open as Web App, and then tap Add.",
    install_macos_instructions:
      "In Safari, choose File > Add to Dock to install this site as an app.",

    // === Level tips (sudoku_constants.js) ===
    level_tip_0: "Lv. 0: Singles",
    level_tip_1: "Lv. 1: Locked Pair, Locked Triple",
    level_tip_2: "Lv. 2: Locked Candidates, Pairs, Triples",
    level_tip_3: "Lv. 3: Quads, X-Wing, Swordfish, XY-Wing, Remote Pair",
    level_tip_4:
      "Lv. 4: BUG+1, Jellyfish, XYZ-Wing, W-Wing, Turbot-Fishes, Unique Rectangles",
    level_tip_5: "Lv. 5: Uniqueness, Grouped Turbot-Fishes, Almost Pair/Triple",
    level_tip_6:
      "Lv. 6: Finned Fishes, X-Chain, XY-Chain, Oddagons, Firework, WXYZ-Wing, Sue de Coq",
    level_tip_7: "Lv. 7: Grouped X-Chain, Alternating Inference Chain",
    level_tip_8: "Lv. 8: Grouped Alternating Inference Chain, ALS-XZ",
    level_tip_9: "Lv. 9: ALS-AIC, AHS-AIC",
    level_tip_10: "Lv. 10: Complex Fishes, Complex AIC, Blossom Loop",
    level_tip_11: "Lv. 11: Almost AIC",

    // === Solver error messages (sudoku_solver.js) ===
    error_few_clues:
      "Error: Puzzle has fewer than 17 clues; solution is not unique.",
    error_missing_numbers:
      "Error: More than one number is missing; solution is not unique.",
    error_empty_rows:
      "Error: Two empty rows in a band; solution is not unique.",
    error_empty_cols:
      "Error: Two empty columns in a band; solution is not unique.",
    error_initial_conflict: "Error: The initial puzzle state has conflicts.",
    error_no_solution: "Error: This puzzle has no solution.",
    error_multiple_solutions: "Error: This puzzle has {0} solutions.",
    puzzle_unique_solution: "Puzzle has a unique solution.",
    puzzle_only_one_cell:
      "Just one cell: exactly one non-clue cell can be determined.",
    ui_only_one_cell_lamp:
      "Difficulty until the only determined cell is solved",
    ui_only_one_cell_solved: "The only determined cell is solved!{0}",
    ui_only_one_cell_fallback:
      "The logical solver could not finish. Exhaustive search confirms this cell.",

    // === Main error (sudoku_main.js) ===
    error_load_puzzle:
      "Could not load puzzles. Please check the connection or refresh.",
    // Auto-extracted UI & TEKS
    ui_searching_status: "Searching {0}...",
    ui_apply_eval_btn: "Apply & Eval",
    ui_apply_reeval_btn: "Apply & Re-evaluate (A)",
    ui_exit_solver_btn_mobile: "Exit Solver Mode",
    ui_exit_solver_btn: "Exit Solver Mode (S)",
    ui_exit_solver_tooltip: "Exit solver and return to playing mode",
    ui_solver_mode_btn_mobile: "Solver Mode",
    ui_enter_solver_mode_btn: "Solver Mode (S)",
    ui_enter_solver_tooltip: "Enter solver mode to analyze the board",
    ui_pencil_mode_btn_mobile: "Pen.",
    ui_pencil_mode_btn: "Pen. (Z)",
    ui_pencil_mode_tooltip:
      "Pencil Mode: Click a cell, then a digit to toggle a candidate. (Z to switch)",
    ui_number_mode_btn_mobile: "Num.",
    ui_number_mode_btn: "Num. (Z)",
    ui_number_mode_tooltip:
      "Number Mode: Click a cell, then a digit to set its value. (Z to switch)",
    ui_number_pencil_toggle_tooltip: "Switch to Number/Pencil mode (Z)",
    ui_draw_solid_mode_label: "Draw: Solid",
    ui_draw_dash_mode_label: "Draw: Dash",
    ui_solid_line_style: "Solid",
    ui_dash_line_style: "Dash",
    ui_draw_mode_tooltip:
      "Draw Mode ({0}): Click two candidates to connect. (X to toggle style)",
    ui_draw_mode_btn_mobile: "Draw",
    ui_draw_mode_btn: "Draw (X)",
    ui_draw_mode_switch_tooltip: "Switch to Draw mode (X)",
    ui_color_cell_mode_btn_mobile: "Cell",
    ui_color_cell_mode_btn: "Color: Cell",
    ui_color_cell_mode_tooltip:
      "Color Cell Mode: Pick a color, then click a cell to paint it. (C to switch)",
    ui_color_cand_mode_btn_mobile: "Cand.",
    ui_color_cand_mode_btn: "Color: Cand.",
    ui_color_cand_mode_tooltip:
      "Color Candidate Mode: Pick a color, then click a candidate to paint it. (C to switch)",
    ui_color_mode_btn_mobile: "Color",
    ui_color_mode_btn: "Color (C)",
    ui_color_mode_switch_tooltip: "Switch to Color mode (C)",
    ui_msg_circle_short: "Circle",
    ui_msg_circle_long: "Color: Circle",
    ui_msg_circle_tooltip:
      "Circle Mode: Pick a color, then click a candidate to circle it. (C to switch)",
    ui_msg_circle_next: "Color: Circle?",
    ui_msg_circle_tip:
      "Tip: Pick a color, then click a candidate to circle it.",
    ui_msg_circle_tip_mobile:
      "Tip: Pick a color, then touch a candidate to circle it.",
    ui_msg_slash_short: "Cross",
    ui_msg_slash_long: "Color: Cross",
    ui_msg_slash_tooltip:
      "Cross Mode: Pick a color, then click a candidate to mark it with an X. (C to switch)",
    ui_msg_slash_next: "Color: Cross?",
    ui_msg_slash_tip:
      "Tip: Pick a color, then click a candidate to mark it with an X.",
    ui_msg_slash_tip_mobile:
      "Tip: Pick a color, then touch a candidate to mark it with an X.",
    ui_msg_mark_added: "{0} on ({1})r{2}c{3}",
    ui_msg_mark_removed: "Cleared {0} on ({1})r{2}c{3}",
    ui_expt_on_short: "Expt!",
    ui_expt_off_short: "Expt.",
    ui_expt_mode_enabled_status: "Experimental Mode Enabled!",
    ui_disable_expt_mode_tooltip: "Disable Experimental Mode.",
    ui_expt_mode_disabled_status: "Experimental Mode Disabled.",
    ui_enable_expt_mode_tooltip:
      "Enable Experimental Mode: Click candidates directly.",
    ui_msg_experimental_mode_tip:
      "Tip: Turn on Direct Candidate Input and Quick Draw & Color in Preferences (⚙).",
    ui_vague_hint_tooltip_mobile:
      "View increasingly concrete hints for the next step.",
    ui_vague_hint_tooltip:
      "View increasingly concrete hints for the next step (V).",
    ui_solver_toggle_btn_mobile: "Toggle GUI Solver Mode",
    ui_solver_toggle_btn: "Toggle GUI Solver Mode (S).",
    ui_solver_mode_label: "Solver Mode",
    ui_enter_solver_mode_label: "Solver Mode (S)",
    ui_incorrect_progress_error: "Error: Incorrect progress has been made.",
    ui_auto_pencil_required_error: "Auto Pencil not used; evaluation halted.",
    ui_easy: "Easy",
    ui_medium: "Medium",
    ui_hard: "Hard",
    ui_unfair: "Unfair",
    ui_extreme: "Extreme",
    ui_msg_52_2: "Insane",
    ui_nightmare: "Nightmare",
    ui_unmeasured: "Unmeasured",
    ui_invalid: "Invalid",
    ui_level_0: "Level 0",
    ui_level_1_2: "Level 1 - 2",
    ui_level_3_5: "Level 3 - 5",
    ui_level_6: "Level 6",
    ui_level_7_8: "Level 7 - 8",
    ui_level_9_10: "Level 9 - 10",
    ui_level_11: "Level 11",
    ui_msg_62_2: "Level 12",
    ui_non_unique_puzzle_error: "This puzzle does not have a unique solution.",
    ui_difficulty_tooltip: "Difficulty Indicator",
    ui_custom_difficulty_level: "Level {0}*",
    ui_difficulty_level_value: "Level {0}",
    ui_difficulty_level_term: "Level",
    ui_copy_no_puzzle_error: "No puzzle loaded to copy.",
    ui_initial_grid_copied: "Initial grid copied to clipboard!",
    ui_copy_initial_grid_error: "Failed to copy to clipboard.",
    ui_current_board_copied: "Current board copied to clipboard!",
    ui_yzf_copied: "YZF library string copied to clipboard!",
    ui_copy_current_board_error: "Failed to copy to clipboard.",
    ui_board_cleared_status: "Board cleared.",
    ui_next_pencil_mode_btn_mobile: "Pen?",
    ui_next_pencil_mode_btn: "Pen? (Z)",
    ui_next_number_mode_btn_mobile: "Num?",
    ui_next_number_mode_btn: "Num? (Z)",
    ui_next_color_cand_mode_btn: "Color: Cand?",
    ui_next_color_cell_mode_btn: "Color: Cell?",
    ui_next_draw_dash_mode_btn: "Draw: Dash?",
    ui_next_draw_solid_mode_btn: "Draw: Sol.?",
    ui_date_range_error: "Date must be between 2026-03-01 and {0}.",
    ui_vague_hint_title: "Vague Hint: {0}",
    ui_hint_title: "Hint: {0} - {1}",
    ui_vague_hint_not_found: "Hint not found!",
    ui_puzzle_already_solved: "The Sudoku is already solved!",
    ui_trivial_state_hint_disabled:
      "Hints and Solver Mode are disabled for trivial states.",
    ui_invalid_puzzle_hint_unavailable:
      "No hint available for an invalid puzzle.",
    ui_wrong_progress_hint_unavailable:
      "Hint unavailable: a wrong progress has been made.",
    ui_hint_not_found: "Hint not found!",
    ui_hidden_marks_disable_expt:
      "Experimental mode is disabled while marks are hidden.",
    ui_expt_coloring_enabled_tooltip:
      "Expt. ON: Direct coloring, plus click candidates to remove (Pencil) or set (Number).",
    ui_expt_enabled_tooltip:
      "Expt. ON: Click candidates to remove (Pencil mode) or set as value (Number mode).",
    ui_expt_coloring_disabled_tooltip: "Expt. OFF: Popup coloring enabled.",
    ui_expt_disabled_tooltip:
      "Expt. OFF: Click-to-set/remove candidates disabled.",
    ui_share_no_puzzle_error: "No puzzle loaded to share.",
    ui_share_target_prompt: "What do you want to share?",
    ui_share_initial_format_label: "Share Initial State as:",
    ui_share_progress_format_label: "Share Current Progress as:",
    ui_share_format_target_prompt: "What do you want to share?",
    ui_link_copied_status: "Copied {0} Link!",
    ui_msg_word_solver: "Solver",
    ui_msg_word_playing: "Playing",
    ui_link_copy_error: "Failed to copy link.",
    ui_eval_from_beginning_status: "Evaluating from beginning...",
    ui_format_copied_status: "Copied {0} format! ",
    ui_msg_format_discord: "Discord",
    ui_msg_format_plain: "Plain",
    ui_copy_again_btn: "Copy Again",
    ui_copy_text_error: "Error: Could not copy text!",
    ui_ascii_board_copied: "Board state copied to clipboard!",
    ui_ascii_board_copy_error: "Failed to copy to clipboard.",
    ui_library_board_copied: "Board state copied to clipboard!",
    ui_library_board_copy_error: "Failed to copy to clipboard.",
    ui_switched_to_number_mode_action: " Switched to Number mode.",
    ui_switched_to_cell_color_mode_action: " Switched to Cell coloring mode.",
    ui_expt_mode_disabled_action: " Lab features disabled.",
    ui_pencil_marks_visible_action: "Pencil marks are now visible.",
    ui_hidden_marks_expt_disabled_tip:
      "Experimental mode is disabled while marks are hidden. (Press Alt+A to make visible)",
    ui_hidden_marks_pencil_disabled_tip:
      "Pencil mode is disabled while marks are hidden. (Press Alt+A to make visible)",
    ui_hidden_marks_cand_color_disabled_tip:
      "Candidate coloring is disabled while marks are hidden. (Press Alt+A to make visible)",
    ui_highlight_number_tip_mobile:
      "Tip: Touch a filled cell to highlight its number.",
    ui_msg_121_desktop:
      "Tip: Click a filled&nbsp;cell&nbsp;<span class='shortcut-highlight'>(or press 'Enter')</span> to highlight its number.",
    ui_pencil_mark_tip_mobile:
      "Tip: Touch a cell, then a digit to toggle a pencil mark.",
    ui_pencil_mark_tip:
      "Tip: Click a cell, then a digit to toggle a pencil mark.",
    ui_cell_color_tip_mobile:
      "Tip: Pick a color, then touch a cell to paint it.",
    ui_msg_124_desktop:
      "Tip: Pick a color, then click a&nbsp;cell&nbsp;<span class='shortcut-highlight'>(or press 'C')</span> to paint it.",
    ui_cand_color_select_tip_mobile:
      "Tip: Pick a color, then touch a cell to select a candidate.",
    ui_cand_color_tip_touch:
      "Tip: Pick a color, then touch a candidate to apply it.",
    ui_cand_color_preview_tip:
      "Tip: Pick a color, hover over a candidate to preview, and click to apply.",
    ui_draw_tip_mobile: "Draw ({0}): Touch start then end candidate.",
    ui_draw_tip: "Draw ({0}): Click two candidates to connect. (X to switch)",
    ui_long_press_action: "Long press",
    ui_right_click_action: "Right-click",
    ui_expt_erase_cand_tip:
      "Lab feature: {0} a candidate to erase it directly.",
    ui_expt_draw_dash_tip: "Lab feature: {0} a candidate to draw a dash line.",
    ui_expt_apply_cell_color_tip:
      "Lab feature: {0} a candidate to apply the previously selected cell color.",
    ui_expt_apply_cand_color_tip:
      "Lab feature: {0} a candidate to apply the previously selected color.",
    ui_date_input_placeholder: "Enter a date",
    ui_unlimited_option: "Unlimited",
    ui_joc_option: "Just one cell",
    ui_joc_level_option: "Just one cell Lv. {0}{1}",
    ui_fetching_joc_puzzle_status: "Fetching Just one cell puzzle (Lv. {0})...",
    ui_joc_puzzle_loaded: "Loaded Just one cell puzzle!",
    ui_joc_puzzle_load_error: "Error loading Just one cell puzzle.",
    ui_custom_option: "Custom",
    ui_level_option: "Level {0}",
    ui_unlimited_level_option: "Unlimited Lv. {0}{1}",
    ui_fetching_puzzle_status: "Fetching puzzle...",
    solver_progress_remaining: "Remaining {0}/{1}",
    ui_daily_level_not_found_error: "Puzzle level not found in daily file",
    ui_daily_puzzle_not_found_error: "No puzzle found for this date and level.",
    ui_msg_level_11_fallback:
      "Level 11 is unavailable for this date. Loaded Level 10 instead.",
    ui_fetching_unlimited_puzzle_status:
      "Fetching Unlimited Puzzle (Lv. {0})...",
    ui_puzzle_integrity_error: "Puzzle integrity check failed.",
    ui_apply_technique_tooltip:
      "Apply selected technique and re-evaluate from this step",
    ui_unlimited_puzzle_loaded: "Loaded Unlimited Puzzle!",
    ui_unlimited_puzzle_load_error: "Error loading unlimited puzzle.",
    ui_solved_share_prompt: "You solved it!{0} → ",
    ui_share_btn: "Share",
    ui_solved_status: "You solved it!{0}",
    ui_colors_erased_status: "All colors erased.",
    ui_msg_drawings_cleared: "All drawings cleared.",
    ui_msg_annotations_cleared: "All drawings and colors erased.",
    ui_auto_pencil_complete: "Auto-Pencil complete!",
    ui_bivalue_highlight_tip_mobile:
      "Tip: To highlight all bivalue cells, touch one when highlighting is off.",
    ui_bivalue_highlight_tip:
      "Tip: To highlight bivalue cells, click one when highlighting is off or press '0'.",
    ui_invalid_puzzle_string_error: "Error: Invalid puzzle string.",
    ui_saved_game_resumed: "Resumed saved game.",
    ui_msg_156_offline: "Offline: resumed the saved daily puzzle.",
    ui_custom_puzzle_loaded: "Custom puzzle loaded!",
    ui_daily_puzzle_loaded: "Loaded puzzle for {0}, Level {1}",
    ui_auto_pencil_tip_mobile:
      "Tip: Touch 'Auto-Pencil' to fill in all possible candidates.",
    ui_msg_auto_pencil_tip_desktop:
      "Tip: Click&nbsp;'Auto-Pencil'&nbsp;<span class='shortcut-highlight'>(or press 'A')</span> to fill in all possible candidates.",
    ui_msg_copy_tip_desktop:
      "Tip: Press <span class='shortcut-highlight'>{0}+C</span> to copy the grid as text, or <span class='shortcut-highlight'>{0}+Shift+C</span> to copy as an image.",
    ui_easy_level_0: "Easy: Level 0",
    ui_medium_level_1_2: "Medium: Level 1 - 2",
    ui_hard_level_3_5: "Hard: Level 3 - 5",
    ui_unfair_level_6: "Unfair: Level 6",
    ui_extreme_level_7_8: "Extreme: Level 7 - 8",
    ui_insane_level_9_10: "Insane: Level 9 - 10",
    ui_msg_165_2: "Nightmare: Level 11",
    ui_unmeasured_level_12: "Unmeasured: Level 12",
    ui_difficulty_indicator_label: "Difficulty Indicator",
    ui_level_label: "Level",
    ui_saved_progress_loaded: "Loaded saved progress.",
    ui_storage_write_failed:
      "Could not save; this browser is not allowing storage.",
    ui_eval_failed_or_busy_error: "Evaluation in progress or failed!",
    ui_initial_puzzle_missing_error: "Error: No initial puzzle loaded.",
    ui_non_unique_solver_unavailable:
      "Solver mode is unavailable for puzzles without a unique solution.",
    ui_solver_eval_from_beginning_status: "Evaluating from beginning...",
    ui_nearly_complete_solver_disabled:
      "Puzzle is nearly complete. Hints and Solver Mode are disabled for trivial states.",
    ui_evaluating_status: "Evaluating...",
    ui_solver_exited_status: "Exited Solver Mode",
    ui_no_technique_for_state: "No standard techniques found for this state.",
    ui_show_more_results: "Show {0} more...",
    ui_preparing_search_status: "Preparing search...",
    ui_no_technique_found: "No standard techniques found.",
    ui_show_more_search_results: "Show {0} more...",
    ui_search_level_btn: "Search Lv. {0}",
    ui_unknown_eval_result: "Done? Evaluated Level 12{0}, Score: ?{1}",
    ui_eval_result: "Done! Evaluated Level {0}{1}, Score: {2}{3}",
    ui_puzzle_fully_solved: "Puzzle Fully Solved!",
    ui_solver_fallback_solution:
      "Sorry! Built-in techniques failed to solve this. Showing Solution.",
    ui_brute_force_name: "Brute Force",
    ui_solver_restart_warning:
      "Incorrect progress has been made.<br><span class='font-bold text-red-500'>The solver will start from the beginning.</span>",
    ui_solver_start_state_prompt:
      "You have made progress.<br>Where do you want the solver to start from?",
    ui_undo_no_visible_changes: "No visible changes",
    ui_undo_action: "Undid: {0}",
    ui_redo_action: "Redid: {0}",
    ui_starting_new_difficulty_eval:
      "--- Starting New Difficulty Evaluation ---",
    ui_initial_board_state_0_empty: "Initial Board State (0 = empty):",
    ui_remove_cands: "Remove candidates:",
    ui_level_score: "Level: {0}, Score: {1}",
    ui_custom_lv: "Custom Lv. {0}{1}",
    ui_custom_lv_12: "Custom Lv. 12{0}",
    ui_technique_search_times: "Technique search times:",
    ui_load_completed_in_ms: "Load completed in {0} ms",
    ui_BUG_plus_1: "BUG+1",
    ui_UR: "Unique Rectangle",
    ui_UL: "Unique Loop",
    ui_AUL: "Avoidable Unique Loop",
    ui_EUR: "Extended Unique Rectangle",
    ui_AEUR: "Avoidable EUR",
    ui_FH: "Full House",
    ui_eliminate_cands: "Eliminate Candidates",
    ui_ER: "Empty Rectangle",
    ui_finned_X_Wing: "Finned X-Wing",
    ui_skyscraper_X_Chain_hint: "X-Chain",
    ui_Grouped_TSK: "Grouped 2-String Kite",
    ui_TSK_X_Chain_hint: "X-Chain",
    ui_W_Wing: "W-Wing",
    ui_grouped_W_Wing: "Grouped W-Wing",
    ui_RP: "Remote Pair",
    ui_RP_X_Chain_hint: "X-Chain",
    ui_firework: "Firework",
    ui_X_Wing: "X-Wing",
    ui_X_Wing_X_Chain_hint: "X-Chain",
    ui_LockedP: "Locked Pair",
    ui_NakedP: "Naked Pair",
    ui_NakedP_XY_Chain_hint: "XY-Chain",
    ui_LockedT: "Locked Triple",
    ui_NakedT: "Naked Triple",
    ui_LockedCand_LockedP_hint: "Locked Pair",
    ui_LockedCand: "Locked Candidate",
    ui_LockedCand_LockedT_hint: "Locked Triple",
    ui_LockedCand_triple_hint: "Locked Candidate",
    ui_HiddenP: "Hidden Pair",
    ui_AIC: "Alternating Inference Chain",
    ui_AIC_X_Chain_hint: "X-Chain",
    ui_grouped_X_Chain: "Grouped X-Chain",
    ui_grouped_BW: "Grouped Broken Wing",
    ui_Grouped_AIC: "Grouped AIC",
    ui_XY_Wing: "XY-Wing",
    ui_XY_Wing_XY_Chain_hint: "XY-Chain",
    ui_XY_Wing_AIC_hint: "Alternating Inference Chain",
    ui_WXYZ_Wing: "WXYZ-Wing",
    ui_WXYZ_Wing_W_Wing_hint: "W-Wing",
    ui_WXYZ_Wing_AIC_hint: "Alternating Inference Chain",
    ui_grouped_W_Wing_hint: "Grouped W-Wing",
    ui_SdC: "Sue de Coq",
    ui_ALS_XZ: "Almost Locked Set XZ-Rule",
    ui_ALS_AIC: "Almost Locked Set AIC",
    ui_AHS_XZ: "Almost Hidden Set XZ-Rule",
    ui_AHS_XY_Wing: "Almost Hidden Set XY-Wing",
    ui_AHS_W_Wing: "Almost Hidden Set W-Wing",
    ui_AHS_AIC: "Almost Hidden Set AIC",
    ui_NakedS: "Naked Single",
    ui_HiddenS: "Hidden Single",
    ui_HiddenT: "Hidden Triple",
    ui_NakedQ: "Naked Quad",
    ui_HiddenQ: "Hidden Quad",
    ui_swordfish: "Swordfish",
    ui_jellyfish: "Jellyfish",
    ui_XYZ_Wing: "XYZ-Wing",
    ui_skyscraper: "Skyscraper",
    ui_TSK: "2-String Kite",
    ui_crane: "Crane",
    ui_ALP: "Almost Locked Pair",
    ui_ALT: "Almost Locked Triple",
    ui_HR: "Hidden Rectangle",
    ui_finned_swordfish: "Finned Swordfish",
    ui_finned_jellyfish: "Finned Jellyfish",
    ui_X_Chain: "X-Chain",
    ui_XY_Chain: "XY-Chain",
    ui_AIC_solver_alias: "Alternating Inference Chain",
    ui_finned_franken_swordfish: "Finned Franken Swordfish",
    ui_finned_mutant_swordfish: "Finned Mutant Swordfish",
    ui_Complex_AIC: "Complex AIC",
    ui_eliminate_cands_eval_name: "Eliminate Candidates",
    ui_FH_eval_name: "Full House",
    ui_default_score_tooltip: "Score (default: {0})",
    ui_prefs_saved_reeval_status: "Preferences saved! Re-evaluating board...",
    ui_board_eval_updated_status: "Board evaluation updated!",
    ui_defaults_restored_reeval_status:
      "Defaults restored! Re-evaluating board...",
    ui_defaults_restored_status: "Defaults restored and applied!",
    ui_image_generation_error: "Failed to generate image.",
    ui_image_copied_status: "Image copied to clipboard!",
    ui_clipboard_permission_error:
      "Clipboard access denied. Check permissions.",
    ui_image_copy_error: "Failed to copy image to clipboard.",
    ui_color_name: "Color",
    ui_color_indexed_name: "[Color {0}]",
    ui_custom_color: "Custom Color",
    ui_line_added_detail: "Line added: {0}",
    ui_line_added: "Line added",
    ui_line_removed_detail: "Line removed: {0}",
    ui_line_removed: "Line removed",
    ui_line_updated: "Line updated: {0}",
    ui_line_style_updated: "Line style updated",
    ui_placed_r_c: "Placed r{0}c{1} = {2}",
    ui_removed_from_r_c: "Removed {0} from r{1}c{2}",
    ui_marked_r_c: "Marked ({0})r{1}c{2}",
    ui_unmarked_r_c: "Unmarked ({0})r{1}c{2}",
    ui_cell_color_added: "{0} in r{1}c{2}",
    ui_cell_color_cleared: "Cleared color in r{0}c{1}",
    ui_cand_color_added: "{0} in ({1})r{2}c{3}",
    ui_cand_color_cleared: "Cleared color in ({0})r{1}c{2}",
    ui_action_no_visible_changes: "No visible changes",
    ui_multiple_cells_updated_highlight_wipe_reset_solve:
      "Multiple cells updated (Highlight/Wipe/Reset/Solve)",
    ui_unhighlighted_all: "Unhighlighted all",
    ui_highlighted_digit: "Highlighted Digit {0}",
    ui_highlighted_bi_value_cells: "Highlighted Bi-value cells",
    ui_evaluating_puzzle_from_url: "Evaluating puzzle from URL...",
    ui_SimpleColor: "Simple Coloring",
    ui_Medusa: "3D Medusa",
    ui_ALS_XY_Wing: "Almost Locked Set XY-Wing",
    ui_ALS_W_Wing: "Almost Locked Set W-Wing",
    ui_BVO: "Bivalue Oddagon",
    ui_BW: "Broken Wing",
    ui_cell_BLo: "Cell Blossom Loop",
    ui_region_BLo: "Region Blossom Loop",
    ui_AR: "Avoidable Rectangle",
    ui_UET: "Uniqueness External Test",
    ui_finned_franken_jellyfish: "Finned Franken Jellyfish",
    ui_finned_mutant_jellyfish: "Finned Mutant Jellyfish",
    ui_finned_franken_squirmbag: "Finned Franken Squirmbag",
    ui_finned_mutant_squirmbag: "Finned Mutant Squirmbag",
    ui_complex_swordfish: "Complex Swordfish",
    ui_complex_jellyfish: "Complex Jellyfish",
    ui_complex_squirmbag: "Complex Squirmbag",
    ui_cell_AAIC: "Cell Almost AIC",
    ui_region_AAIC: "Region Almost AIC",
    ui_AALS_AAIC: "AALS Almost AIC",
    ui_BLo: "Blossom Loop",
    ui_AAIC: "Almost AIC",
    ui_Whip: "Whip",
    ui_BUG_plus_n: "BUG+n",
    ui_GSP: "GSP",
    ui_anti_GSP: "Anti-GSP",
    ui_TVO: "Trivalue Oddagon",
    ui_AUET: "Avoidable UET",
    ui_UR_type_7: "Unique Rectangle T7",
    teks_eliminate_cands: "Eliminate Candidates",
    teks_eliminate_cands_location: "at {0}",
    teks_concrete_numbers: "Concrete number {0}",
    teks_FH_row: "Row {0}",
    teks_FH_col: "Col {0}",
    teks_FH_box: "Box {0}",
    teks_unit_box: "Box",
    teks_last_digit_in_at: "Last digit ({0}) in {1} at {2}",
    teks_FH: "Full House",
    teks_NakedS: "Naked Single",
    teks_NakedS_location: "at r{0}c{1}",
    teks_only_digit_remains_at_r_c: "Only digit ({0}) remains at r{1}c{2}",
    teks_NakedS_box: "Box",
    teks_unit_row: "Row",
    teks_unit_col: "Col",
    teks_HiddenS_box: "Box",
    teks_unit_with_index: "{0} {1}",
    teks_whip: "Whip",
    teks_whip_cell_empty: "Assuming {0}, every candidate in {1} is eliminated.",
    teks_whip_house_empty: "Assuming {0}, ({1}) disappears from {2}.",
    teks_only_cell_with_digit_in: "Only cell {0} with digit ({1}) in {2}",
    teks_HiddenS: "Hidden Single",
    teks_LockedP_row: "Row",
    teks_LockedP_col: "Col",
    teks_LockedP: "Locked Pair",
    teks_LockedT: "Locked Triple",
    teks_LockedP_intersection: "Intersection of {0} {1} and Box {2}",
    teks_together_have_digits_on_intersection_of_and_box:
      "{0} together have digits ({1}) on intersection of {2} {3} and Box {4}",
    teks_LockedCand_row: "Row",
    teks_LockedCand_col: "Col",
    teks_pointing: "Pointing",
    teks_claiming: "Claiming",
    teks_intersection_of_box_and: "Intersection of Box {0} and {1} {2}",
    teks_LockedCand_intersection: "Intersection of {0} {1} and Box {2}",
    teks_all_cells_with_digit_in_box_are_also_in:
      "All cells with digit ({0}) in Box {1} {2} are also in {3} {4}",
    teks_all_cells_with_digit_in_are_also_in_box:
      "All cells with digit ({0}) in {1} {2} {3} are also in Box {4}",
    teks_Naked_subset_box: "Box",
    teks_Naked_subset_row: "Row",
    teks_Naked_subset_col: "Col",
    teks_Naked_subset_unit: "{0} {1}",
    teks_pair: "Pair",
    teks_triple: "Triple",
    teks_quad: "Quad",
    teks_together_have_digits_in: "{0} together have digits ({1}) in {2}",
    teks_Hidden_subset_box: "Box",
    teks_Hidden_subset_row: "Row",
    teks_Hidden_subset_col: "Col",
    teks_Hidden_subset_unit: "{0} {1}",
    teks_all_cells_with_digits_in_are:
      "All cells with digits ({0}) in {1} are {2}",
    teks_X_Wing: "X-Wing",
    teks_swordfish: "Swordfish",
    teks_jellyfish: "Jellyfish",
    teks_fish_digit: "Digit ({0})",
    teks_digit_base_cover_fin: "Digit ({0}), Base {1}, Cover {2}, Fin {3}",
    teks_XY_Wing: "XY-Wing",
    teks_pivot_at_r_c: "Pivot at r{0}c{1}",
    teks_digits_in_pivot_r_c_with_wings_r_c_and_r_c:
      "Digits ({0}) in Pivot r{1}c{2} with wings r{3}c{4} and r{5}c{6}",
    teks_XYZ_Wing: "XYZ-Wing",
    teks_grouped_W_Wing: "Grouped W-Wing",
    teks_W_Wing: "W-Wing",
    teks_W_Wing_digits: "Using digits ({0}{1})",
    teks_digits_in_wings_r_c_and_r_c_connected_by_pivot_as:
      "Digits ({0}{1}) in wings r{2}c{3} and r{4}c{5} connected by pivot {6}{7} as {8}",
    teks_RP: "Remote Pair",
    teks_RP_digits: "using digits ({0}{1})",
    teks_on: "({0}{1}) on {2}",
    teks_skyscraper: "Skyscraper",
    teks_TSK: "2-String Kite",
    teks_crane: "Crane",
    teks_grouped_TSK: "Grouped 2-String Kite",
    teks_ER: "Empty Rectangle",
    teks_BUG_plus_1: "BUG+1",
    teks_tri_value_cell_at_r_c: "Tri-value cell at r{0}c{1}",
    teks_all_digits_appear_exactly_twice_in_all_houses_except_for_r_c:
      "All digits appear exactly twice in all houses except for ({0})r{1}c{2}",
    teks_UR_type_1: "Unique Rectangle Type 1",
    teks_UR_digits: "using Digits ({0}{1})",
    teks_UR_base_guardians: "Base ({0}{1}) in {2}, Guardians {3}",
    teks_UR_type_2: "Unique Rectangle Type 2",
    teks_UR_type_5: "Unique Rectangle Type 5",
    teks_UR_type_3: "Unique Rectangle Type 3",
    teks_UR_type_3_VNS_detail:
      "Base ({0}{1}) in {2}, Guardians {3}, Exrta cells for vitrual naked subset {4}",
    teks_UR_row: "Row {0}",
    teks_UR_col: "Col {0}",
    teks_UR_type_4: "Unique Rectangle Type 4",
    teks_UR_type_4_restricted_guardians_detail:
      "Base ({0}{1}) in {2}, Guardians {3}, Restricted guardians and base ({4}) in {5}",
    teks_UR_type_6: "Unique Rectangle Type 6",
    teks_UR_type_6_guardian_elimination_detail:
      "Base ({0}{1}) in {2}, Guardians {3}. Exclude a specific placement of ({4}) on UR removing all guardians",
    teks_HR: "Hidden Rectangle",
    teks_HR_ConPairs_detail:
      "Base ({0}{1}) in {2}, Guardians {3}, Bivalue cells {4}, Conjugate pairs {5}",
    teks_EUR_base_guardians: "Base ({0}) in {1}, Guardians {2}",
    teks_EUR_type_1: "Extended Unique Rectangle Type 1",
    teks_EUR_digits: "Digits ({0})",
    teks_EUR_type_2: "Extended Unique Rectangle Type 2",
    teks_EUR_type_5: "Extended Unique Rectangle Type 5",
    teks_EUR_type_3: "Extended Unique Rectangle Type 3",
    teks_EUR_subset_cells: "{0}, Subset cells: {1}",
    teks_EUR_type_4: "Extended Unique Rectangle Type 4",
    teks_EUR_type_4_restricted_base_detail: "{0}, Restricted base ({1}) in {2}",
    teks_EUR_type_6: "Extended Unique Rectangle Type 6",
    teks_EUR_type_6_guardian_elimination_detail:
      "{0}, Exclude a specific placement of ({1}) on ER removing all guardians",
    teks_AEUR_base_guardians: "Base ({0}) in {1}, Guardians {2}",
    teks_AEUR_digits: "Digits ({0})",
    teks_AEUR_type_1: "Avoidable Extended Unique Rectangle Type 1",
    teks_AEUR_type_2: "Avoidable Extended Unique Rectangle Type 2",
    teks_AEUR_type_5: "Avoidable Extended Unique Rectangle Type 5",
    teks_AEUR_type_3: "Avoidable Extended Unique Rectangle Type 3",
    teks_AEUR_type_4: "Avoidable Extended Unique Rectangle Type 4",
    teks_AEUR_type_6: "Avoidable Extended Unique Rectangle Type 6",
    teks_UL_base_guardians: "Base ({0}) in {1}, Guardians: {2}",
    teks_UL_type_1: "Unique Loop Type 1",
    teks_UL_digits: "using Digits ({0})",
    teks_UL_type_2: "Unique Loop Type 2",
    teks_UL_type_5: "Unique Loop Type 5",
    teks_UL_type_3: "Unique Loop Type 3",
    teks_UL_subset_cells: "{0}, Subset cells: {1}",
    teks_UL_type_4: "Unique Loop Type 4",
    teks_UL_type_6: "Unique Loop Type 6",
    teks_UL_type_6_guardian_elimination_detail:
      "{0}, Exclude a specific placement of ({1}) on Unique Loop removing all guardians",
    teks_AUL_base_guardians: "Base ({0}) in {1}, Guardians: {2}",
    teks_AUL_digits: "using Digits ({0})",
    teks_AUL_type_1: "Avoidable Unique Loop Type 1",
    teks_AUL_type_2: "Avoidable Unique Loop Type 2",
    teks_AUL_type_5: "Avoidable Unique Loop Type 5",
    teks_AUL_type_3: "Avoidable Unique Loop Type 3",
    teks_ALP: "Almost Locked Pair",
    teks_ALT: "Almost Locked Triple",
    teks_ALS_houses: "using {0} {1} and Box {2}",
    teks_ALS_intersection_detail:
      "ALS ({0}){1}, Intersection {2}, Off-intersection {3}",
    teks_SdC: "Sue de Coq",
    teks_SdC_row: "Row",
    teks_SdC_col: "Col",
    teks_SdC_detail:
      "Intersection {0}, Off-intersection {1} and {2}, Digit ({3})",
    teks_SdC_duplicate_digit_suffix: ", ({0}) appears twice",
    teks_SdC_intersection: "Intersecting {0} {1} and Box {2}",
    teks_firework_triple: "Firework Triple",
    teks_firework_quadruple: "Firework Quadruple",
    teks_firework_digits: "Digits ({0})",
    teks_firework_quadruple_digits: "Digits ({0}) and ({1})",
    teks_firework_position: "({0})r{1}c{2}b{3}",
    teks_firework_quadruple_position: "({0})r{1}c{2}b{3}, ({4})r{5}c{6}b{7}",
    teks_AIC_name: "Alternating Inference Chain",
    teks_AIC_box: "Box",
    teks_start_with: "Start with {0}",
    teks_AIC_chain_name: "Alternating Inference Chain",
    teks_DNL: "Discontinuous Nice Loop",
    teks_msg_chain_term: "Chain",
    teks_msg_aic_term: "AIC",
    teks_msg_ring_term: "Ring",
    teks_msg_dnloop_term: "DN Loop",
    teks_msg_doubly_linked: "Doubly linked ",
    teks_msg_triply_linked: "Triply linked ",
    teks_msg_ring_suffix: " Ring",
    teks_msg_dnloop_suffix: " DN Loop",
    teks_msg_aic_ring: "AIC Ring",
    teks_X_Chain: "X-Chain",
    teks_grouped_X_Chain: "Grouped X-Chain",
    teks_grouped_BW: "Grouped Broken Wing",
    teks_XY_Chain: "XY-Chain",
    teks_Grouped_AIC: "Grouped AIC",
    teks_WXYZ_Wing: "WXYZ-Wing",
    teks_ALS_XZ: "Almost Locked Set XZ-Rule",
    teks_ALS_AIC: "Almost Locked Set AIC",
    teks_AHS_XZ: "Almost Hidden Set XZ-Rule",
    teks_AHS_XY_Wing: "Almost Hidden Set XY-Wing",
    teks_AHS_W_Wing: "Almost Hidden Set W-Wing",
    teks_AHS_AIC: "Almost Hidden Set AIC",
    teks_Complex_AIC: "Complex AIC",
    teks_blossom_box: "Box",
    teks_blossom_row: "Row",
    teks_blossom_col: "Col",
    teks_blossom_unit: "{0} {1}",
    teks_r: "r{0}",
    teks_c: "c{0}",
    teks_b: "b{0}",
    teks_blossom_stem_box: "Box",
    teks_blossom_house_stem: "Stem ({0}) in {1}",
    teks_blossom_cell_stem: "Stem at r{0}c{1}",
    teks_mutant_swordfish: "Mutant Swordfish",
    teks_franken_swordfish: "Franken Swordfish",
    teks_finned_prefix: "Finned ",
    teks_digit_base_cover: "Digit ({0}), Base {1}, Cover {2}",
    teks_fin: ", Fin {0}",
    teks_naked: "Naked",
    teks_hidden: "Hidden",
    teks_finned: "Finned",
    teks_SimpleColor: "Simple Coloring",
    teks_Medusa: "3D Medusa",
    teks_SimpleColor_digit: "Digit ({0})",
    teks_start_color_1_with_r_c: "Start Color 1 with ({0})r{1}c{2}",
    teks_start_color_c1_with_r_c: "Start Color C1 with ({0})r{1}c{2}. ",
    teks_invalid_color_c_appears_twice_in_r_c:
      "Invalid Color C{0} appears twice in r{1}c{2}.",
    teks_invalid_color_c_for_digit_sees_itself_at_r_c:
      "Invalid Color C{1} for digit ({0}) sees itself at r{2}c{3}.",
    teks_bad_color_c_emptied_cell_r_c: "Bad Color C{2} emptied cell r{0}c{1}.",
    teks_SimpleColor_row: "Row {0}",
    teks_SimpleColor_col: "Col {0}",
    teks_SimpleColor_box: "Box {0}",
    teks_bad_color_c_removed_all_in: "Bad Color C{0} removed all ({2}) in {1}.",
    teks_c1_at: "C1 at {0}",
    teks_c2_at: "C2 at {0}",
    teks_color_trap: "Color Trap ({0}).",
    teks_ALS_XY_Wing: "Almost Locked Set XY-Wing",
    teks_ALS_W_Wing: "Almost Locked Set W-Wing",
    teks_BVO_type_2: "Bivalue Oddagon Type 2",
    teks_BVO_digits: "using Digits ({0}{1})",
    teks_BVO_guardians: "({0}{1}){3}, Guardians {2}",
    teks_BVO_type_3: "Bivalue Oddagon Type 3",
    teks_BVO_type_3_VNS_detail:
      "({0}{1}){3} Guardians {2}, Exrta cells for vitrual naked subset {4}",
    teks_BVO_type_4: "Bivalue Oddagon Type 4",
    teks_BVO_type_4_guardians_detail:
      "({0}{1}){3}, Guardians {2} are on adjacent two cells",
    teks_BW: "Broken Wing",
    teks_BW_digit: "Digit ({0})",
    teks_BW_guardians: "({0}){1}, Guardians {2}",
    teks_cell_BLo: "Cell Blossom Loop",
    teks_region_BLo: "Region Blossom Loop",
    teks_burr_on: "Burr on {0}",
    teks_stem_AALS: "Stem AALS ({0}){1}",
    teks_stem_ALS: "Stem ALS ({0}){1}",
    teks_UET_type_2: "Uniqueness External Test Type 2",
    teks_UET_type_3: "Uniqueness External Test Type 3",
    teks_UET_type_3h: "Uniqueness External Test Type 3h",
    teks_UET_plus_XY_Wing: "Uniqueness External Test + XY-Wing",
    teks_ULET_type_2: "Unique Loop External Test Type 2",
    teks_ULET_type_3: "Unique Loop External Test Type 3",
    teks_ULET_type_3h: "Unique Loop External Test Type 3h",
    teks_ULET_plus_XY_Wing: "Unique Loop External Test + XY-Wing",
    teks_EURET_type_2: "EUR External Test Type 2",
    teks_EURET_type_3: "EUR External Test Type 3",
    teks_EURET_type_3h: "EUR External Test Type 3h",
    teks_EURET_plus_XY_Wing: "EUR External Test + XY-Wing",
    teks_AULET_type_2: "Avoidable Unique Loop External Test Type 2",
    teks_AULET_type_3: "Avoidable Unique Loop External Test Type 3",
    teks_AULET_type_3h: "Avoidable Unique Loop External Test Type 3h",
    teks_AULET_plus_XY_Wing: "Avoidable Unique Loop External Test + XY-Wing",
    teks_AEURET_type_2: "Avoidable EUR External Test Type 2",
    teks_AEURET_type_3: "Avoidable EUR External Test Type 3",
    teks_AEURET_type_3h: "Avoidable EUR External Test Type 3h",
    teks_AEURET_plus_XY_Wing: "Avoidable EUR External Test + XY-Wing",
    teks_UET_digits: "using Digits ({0})",
    teks_UET_base_guardians: "Base ({0}) in {1}, Guardians {2}",
    teks_UET_type_3_VNS_detail:
      "Base ({0}) in {1}, Guardians {2}, Extra cells for virtual naked subset {3}",
    teks_UET_type_3h_VHS_detail:
      "Base ({0}) in {1}, Guardians {2}, Extra digits ({3}) for virtual hidden subset in {4}",
    teks_AR_type_1: "Avoidable Rectangle Type 1",
    teks_AR_type_2: "Avoidable Rectangle Type 2",
    teks_AR_type_3: "Avoidable Rectangle Type 3",
    teks_AR_type_5: "Avoidable Rectangle Type 5",
    teks_HAR: "Avoidable Hidden Rectangle",
    teks_AR_digits: "using Digits ({0}{1})",
    teks_AR_base_detail: "Base ({0}{1}) in {2}, Guardians {3}",
    teks_AR_type_3_VNS_detail:
      "Base ({0}{1}) in {2}, Guardians {3}, Virtual naked subset {4}",
    teks_AR_type_5_ConPairs_detail:
      "Base ({0}{1}) in {2}, Guardians {3}, Conjugate pairs {4}",
    teks_HAR_ConPairs_detail:
      "Base ({0}{1}) in {2}, Guardians {3}, Floor cells {4}, Conjugate pairs {5}",
    teks_UR_plus_XY_Wing: "Unique Rectangle + XY-Wing",
    teks_UR_XY_Wing_detail:
      "Base ({0}{1}) in {2}, Guardians {3}, Wings r{4}c{5} and r{6}c{7}",
    teks_mutant_jellyfish: "Mutant Jellyfish",
    teks_franken_jellyfish: "Franken Jellyfish",
    teks_mutant_squirmbag: "Mutant Squirmbag",
    teks_franken_squirmbag: "Franken Squirmbag",
    teks_cell_AAIC: "Cell Almost AIC",
    teks_region_AAIC: "Region Almost AIC",
    teks_complex_AAIC: "Complex Almost AIC",
    teks_BUG_type_2: "BUG Type 2",
    teks_BUG_type_3: "BUG Type 3",
    teks_BUG_type_4: "BUG Type 4",
    teks_BUG_plus: "BUG+{0}",
    teks_BUG_type_2_guardians: "Guardians {0}",
    teks_BUG_type_3_guardians: "Guardians {0}",
    teks_BUG_type_3_VNS_detail:
      "Guardians {0}, Extra cells {2} for virtual naked subset ({1})",
    teks_BUG_type_4_ConPair_detail:
      "Guardians {0}, Conjugate pair ({1}) in {2}",
    teks_BUG_plus_n_guardians: "Guardians {0}",
    teks_GSP: "Gurth's Symmetrical Placement",
    teks_puzzle_is_diagonally_symmetric_in_the_direction:
      "Puzzle is diagonally symmetric in the {0} direction",
    teks_puzzle_is_centrally_symmetric: "Puzzle is centrally symmetric",
    teks_puzzle_is_sticks_symmetric: "Puzzle has {0}",
    teks_cand_s_mapping_in: "Candidate's mapping in {0}: {1}",
    teks_top_left: "top-left",
    teks_top_right: "top-right",
    teks_diagonal: "Diagonal",
    teks_antidiagonal: "Antidiagonal",
    teks_x_axis: "X-Axis",
    teks_y_axis: "Y-Axis",
    teks_central: "Central",
    teks_SPS_sym_sticks_1: "Sticks Symmetry Type 1",
    teks_SPS_sym_sticks_2: "Sticks Symmetry Type 2",
    teks_SPS_self: "Self-mapped digits {0} on {1}",
    teks_SPS_rearranged: "(rows rearranged to {0}, columns to {1})",
    teks_SPS_conjugate: "Axisymmetric Conjugate Pair: {0}",
    teks_anti_GSP: "Anti Gurth's Symmetrical Placement",
    teks_puzzle_cannot_have_symmetry: "Puzzle cannot have {0} symmetry",
    teks_mapping_required_for_symmetry:
      "Mapping required for {0} symmetry: {1}",
    teks_TVO_type_1: "Trivalue Oddagon Type 1",
    teks_TVO_type_2: "Trivalue Oddagon Type 2",
    teks_TVO_digits: "using Digits ({0}{1}{2})",
    teks_TVO_guardians_detail: "({0}){1}, Guardians {2}",
    teks_TVO_type_1_digits: "using Digits ({0}{1}{2})",
    teks_TVO_type_1_guardians: "({0}{1}{2}){3}, Guardians {4}",
    teks_TVO_type_3: "Trivalue Oddagon Type 3",
    teks_TVO_type_3_VNS_detail:
      "({0}{1}{2}){3}, Guardians {4}, Virtual naked set ({5}){6}",
    teks_TVO_type_5: "Trivalue Oddagon Type 5",
    teks_TVO_XZ: "Trivalue Oddagon XZ Rule",
    teks_TVO_XZ_digits: "using Digits ({0}{1}{2})",
    teks_TVO_XZ_ALS_detail: "({0}{1}{2}){3}, Guardians {4}, ALS ({5}){6}",
    teks_AUET_type_2: "Avoidable Uniqueness External Test Type 2",
    teks_AUET_type_3: "Avoidable Uniqueness External Test Type 3",
    teks_AUET_type_3h: "Avoidable Uniqueness External Test Type 3h",
    teks_AUET_plus_XY_Wing: "Avoidable Uniqueness External Test + XY-Wing",
    teks_AUR_plus_XY_Wing: "Avoidable Unique Rectangle + XY-Wing",
    teks_AUR_XY_Wing_detail:
      "Base ({0}{1}) in {2}, Guardians {3}, Wings r{4}c{5} and r{6}c{7}",
    teks_UET_XY_Wing_detail:
      "Base ({0}) in {1}, Guardians {2}, Wings r{3}c{4} and r{5}c{6}",
    teks_UR_type_7: "Unique Rectangle Type 7",
    teks_UR_type_7_base_guardians: "Base ({0}{1}) in {2}, Guardians {3}, {4}",
    teks_UR_type_7_bivalue_cells: "Bivalue cells {0}",
    teks_UR_type_7_ConPairs: "Conjugate pairs {0}",
    teks_UR_type_7_grouped_ConPairs: "Grouped conjugate pairs {0}",
    teks_AUR_type_7: "Avoidable Unique Rectangle Type 7",

    // === TLG (manual Truth/Link editor) ===
    tlg_enter_btn: "Enter TLG Mode (D)",
    tlg_enter_btn_mobile: "TLG Mode",
    tlg_exit_btn: "Exit TLG Mode (D)",
    tlg_exit_btn_mobile: "Exit TLG Mode",
    tlg_solver_enter_btn: "View as TLG (D)",
    tlg_solver_enter_btn_mobile: "View as TLG",
    tlg_solver_exit_btn: "Exit TLG View (D)",
    tlg_solver_exit_btn_mobile: "Exit TLG View",
    tlg_mode_tooltip: "Truth/Link logic editor (D)",
    tlg_solver_toggle_tooltip: "View this step's logic as Truths and Links (D)",
    tlg_mode_tip:
      "TLG: left-click two candidates to add a Truth, right-click two to add a Link. Turn on 'Set menu' to open the menu with one click.",
    tlg_mode_tip_mobile:
      "TLG: tap two candidates to add a Truth or Link. Turn on 'Set menu' to open the menu with one tap.",
    tlg_role_set: "Truth / Link",
    tlg_role_truth: "Truth",
    tlg_role_link: "Link",
    tlg_role_aur: "AUR Corner",
    tlg_role_vset: "Virtual Set",
    tlg_kind_auto: "Auto",
    tlg_kind_row: "Row",
    tlg_kind_col: "Column",
    tlg_kind_box: "Box",
    tlg_kind_cell: "Cell",
    tlg_menu_toggle: "Set menu",
    tlg_menu_close: "Close",
    tlg_cancel: "Cancel",
    tlg_reevaluate: "Re-evaluate",
    tlg_apply: "Apply result",
    tlg_clear_all: "Clear all",
    tlg_remove_unused: "Remove unused links",
    tlg_removed_unused_links: "Removed {0} unused link(s).",
    tlg_no_unused_links: "Every link is used.",
    tlg_remove_unused_failed: "Could not check the links.",
    tlg_links_cleaned: "Removed {0} link(s) that touch no Truth candidate.",
    tlg_delete: "Delete",
    tlg_counts: "T {0} / L {1}",
    tlg_rank: "rank {0}",
    tlg_status_idle: "Draw a Truth or Link to evaluate.",
    tlg_status_pending: "Evaluating…",
    tlg_status_error: "Evaluation failed: {0}",
    tlg_status_none: "No eliminations or placements from the current logic.",
    tlg_status_illegal: "Illegal Logic",
    tlg_apply_blocked_solver: "Solver Mode: preview only.",
    tlg_applied: "Applied {0} elimination(s) and {1} placement(s).",
    tlg_kills_title: "Eliminations",
    tlg_lives_title: "Placements",
    tlg_cannibal: "cannibal",
    tlg_list_none: "—",
    tlg_aur_title: "AUR",
    tlg_aur_count: "{0} UR(s) from {1} corner mark(s)",
    tlg_aur_group: "AUR {0}/{1}",
    tlg_aur_given: "AUR corners cannot be marked on a given digit.",
    tlg_aur_apply: "Apply AURs",
    tlg_aur_unavailable:
      "The puzzle has no unique solution (Just one Cell), so AURs are not applied.",
    tlg_aur_clear: "Clear corners",
    tlg_vset_title: "Virtual Set",
    tlg_vset_apply: "Apply to logic",
    tlg_vset_count_label: "No. of Truths",
    tlg_vset_members: "{0} candidate(s)",
    tlg_vset_measured: "min true {0} · min false {1}",
    tlg_vset_clear: "Clear set",
    /* @edition-slot strings-002 */
    tlg_als_highlight: "Highlight ALS and AHS",
    tlg_sets_title: "Sets",
    tlg_sets_empty: "No sets yet",
    tlg_rank0_link: "Rank-0 link",
    tlg_black_rank0: "Show Rank-0 Links as Black",
    tlg_3d_toggle: "3D",
    tlg_3d_off: "Exit 3D",
    tlg_3d_reset: "Reset angle",
    tlg_3d_board_transparency: "Board transparency",
    tlg_3d_board_bottom: "Board at bottom",
    tlg_3d_node_labels: "Digit labels",
    tlg_3d_copy: "Copy 3D image",
    tlg_3d_hint: "Drag to rotate the view. Editing is available in 2D only.",
    tlg_3d_canvas_label: "3D view; details are in the lists below",
    tlg_satisfied: "satisfied",
    tlg_members_none: "no candidates",
    tlg_pick_second: "Pick the second candidate [{0}].",
    tlg_invalid_pair: "These two candidates do not define a {0} set.",
    tlg_box_hint:
      "Both a line and a box fit; the line was used. Choose 'Box' in the kind selector for the box set.",
    tlg_set_added: "Added {1} {0}",
    tlg_set_removed: "Removed {1} {0}",
    /* @edition-slot strings-003 */
  },

  ko: {
    date_today: "오늘",
    date_yesterday: "어제",

    // === Header ===
    tooltip_theme: "테마 변경하기",
    tooltip_install: "앱 설치하기",
    tooltip_offline_ready: "오프라인 사용 가능",
    switch_language: "Switch Language",
    tooltip_pref: "환경설정",
    tooltip_share: "퍼즐 공유하기",

    // === Buttons (mode) ===
    btn_number: "숫자 (Z)",
    btn_draw: "그리기 (X)",
    btn_color: "색칠 (C)",
    btn_vague_hint: "? (V)",
    tooltip_difficulty: "난이도 표시기",

    // === Action buttons ===
    btn_undo: "되돌리기",
    btn_redo: "다시하기",
    btn_auto_pencil: "후보수 채우기",
    btn_solve: "솔버",
    btn_reset: "초기화",
    btn_wipe_draw: "선 지우기",
    btn_wipe_colors: "색 지우기",
    tooltip_undo: "이전 행동으로 되돌립니다 (Ctrl+Z).",
    tooltip_redo: "방금 행동을 다시합니다 (Ctrl+Y).",
    tooltip_auto_pencil: "가능한 후보숫자를 모두 채웁니다 (A).",
    tooltip_solve: "솔버 모드를 켭니다 (S).",
    tooltip_reset: "진행 중인 퍼즐을 초기화 합니다 (Q).",
    tooltip_wipe_draw: "그린 선을 모두 지웁니다 (W).",
    tooltip_wipe_colors:
      "칸과 후보수의 색, 동그라미, 가위표를 모두 지웁니다 (E).",

    // === Solver bar ===
    tooltip_prev_step: "이전 단계",
    tooltip_next_step: "다음 단계",
    tooltip_view_all: "현재 퍼즐 상태에서 적용 가능한 모든 기술 보기",
    tooltip_back_solver: "솔버 모드로 돌아가기",
    solver_back_btn: "뒤로 가기",
    vat_mode_text: "모든 기술 보기",

    // === Puzzle string area ===
    btn_load: "불러오기",
    btn_copy: "복사하기",
    placeholder_puzzle: "81자, ASCII 그리드, \nYZF Library 문자열 입력...",
    tooltip_load: "사용자 지정 81자 퍼즐 문자열을 불러옵니다.",
    tooltip_copy: "현재 퍼즐을 클립보드로 복사합니다.",

    // === Image import ===
    btn_image_import: "이미지",
    tooltip_image_import:
      "클립보드의 스도쿠 보드 이미지로 퍼즐을 만듭니다. 페이지에 바로 붙여 넣어도 됩니다.",
    aria_image_import: "클립보드 이미지로 퍼즐 만들기",
    ui_image_import_reading: "이미지를 읽는 중…",
    ui_image_import_no_image: "클립보드에 이미지가 없습니다.",
    ui_image_import_unsupported:
      "이 브라우저에서는 버튼으로 클립보드를 읽을 수 없습니다. {0}+V로 붙여 넣어 주세요.",
    ui_image_import_permission:
      "클립보드를 읽을 권한이 없습니다. {0}+V로 붙여 넣어 주세요.",
    ui_image_import_decode_error: "이미지를 열 수 없습니다.",
    ui_image_import_canvas_blocked:
      "브라우저가 이미지 읽기를 막았습니다. 개인정보 보호 설정을 확인해 주세요.",
    ui_image_import_board_not_found:
      "이미지에서 스도쿠 보드를 찾지 못했습니다. 화면 캡처만 읽을 수 있으니, 카메라로 찍은 사진이나 많이 기울어진 이미지가 아닌지 확인해 주세요.",
    ui_image_import_board_too_small:
      "보드가 너무 작습니다. 보드를 더 크게 띄우고 다시 캡처해 주세요.",
    ui_image_import_engine_error:
      "이미지 인식기를 불러오지 못했습니다. 연결을 확인하고 다시 시도해 주세요.",
    ui_image_import_busy: "앞의 이미지를 아직 읽고 있습니다.",
    ui_image_import_timeout:
      "이미지 인식기가 응답하지 않습니다. 다시 시도해 주세요.",
    image_import_title: "이미지에서 불러오기",
    image_import_help:
      "칸을 누르고 1–9로 고치세요. 같은 숫자를 다시 누르면 지워집니다. Z는 숫자·연필 전환입니다.",
    image_import_counts: "주어진 수 {0}개 · 입력한 수 {1}개 · 후보 칸 {2}개",
    image_import_duplicate:
      "{0}이(가) 같은 행·열·상자에 겹칩니다. 빨간 칸을 고쳐 주세요.",
    image_import_uncertain: "확신이 낮은 칸 {0}개에 물음표를 달았습니다.",
    image_import_cell_status: "r{0}c{1} · {2}",
    image_import_role_given: "주어진 수",
    image_import_role_user: "입력한 수",
    image_import_empty: "빈 칸",
    image_import_candidates: "후보 {0}",
    image_import_uncertain_mark: "확신 낮음",
    image_import_role_toggle: "주어진 수 ↔ 입력한 수",
    image_import_role_flip_all: "역할 일괄 뒤집기",
    image_import_multiple_boards:
      "화면에 판이 여러 개라 가장 큰 판을 읽었습니다.",
    image_import_reset: "인식 결과로 되돌리기",
    image_import_view_toggle: "인식 결과만 보기",
    image_import_discard_confirm: "고친 내용을 버리고 닫을까요?",
    image_import_discard_desc: "판을 불러오지 않고 창을 닫습니다.",
    image_import_discard: "버리고 닫기",
    image_import_keep_editing: "계속 고치기",
    image_import_wrong_candidates: "틀린 후보가 있습니다",
    image_import_wrong_candidates_desc: "후보에 정답 숫자가 없는 칸 {0}개: {1}",
    image_import_refill_load: "후보수 새로 채워 불러오기",

    // === Date modal ===
    modal_date_title: "날짜 입력 (2026-03-01 - )",
    btn_cancel: "닫기",
    btn_submit: "보내기",

    // === Candidate modal ===
    modal_candidate_title: "후보수 칠하기",
    modal_circle_candidate_title: "후보수에 동그라미 치기",
    modal_cross_candidate_title: "후보수에 가위표 표시하기",
    btn_close: "닫기",

    // === Resume modal ===
    modal_resume_title: "하던 게임을 이어할까요?",
    modal_resume_desc: "아직 하던 게임인",
    modal_resume_desc_unlimited: "아직 풀던 무제한 퍼즐",
    modal_resume_desc_joc: "아직 풀던 한 칸 퍼즐",
    modal_resume_desc_suffix: "이 있습니다.",
    modal_resume_desc_suffix_2: "가 있습니다.", // ko only
    btn_resume: "이어하기",
    btn_new_game: "새 게임",

    // === Solver confirm modal ===
    modal_solver_title: "솔버 모드로 진입하기",
    btn_solver_current: "현 상태에서 시작하기",
    btn_solver_beginning: "처음부터 시작하기",

    // === Solver first time modal ===
    modal_solver_first_title: "솔버 모드로 진입할까요?",
    modal_solver_first_desc: "정말로 솔버를 사용하시겠습니까?",
    modal_solver_first_warning: "(기록에 '별' 마크가 나타나지 않게 됩니다.)",
    btn_solver_confirm: "사용하기",
    btn_solver_deny: "취소하기",

    // === Hint confirm modal ===
    modal_hint_title: "힌트를 볼까요?",
    modal_hint_desc: "정말로 힌트를 보시겠습니까?",
    modal_hint_warning: "(기록에 '별' 마크가 나타나지 않게 됩니다.)",
    btn_hint_confirm: "사용하기",
    btn_hint_deny: "취소하기",

    // === Copy modal ===
    modal_copy_title: "퍼즐 데이터 복사하기",
    btn_copy_initial: "초기 퍼즐 상태 복사",
    btn_copy_current: "현재 퍼즐 상태 복사",
    btn_copy_yzf: "현재 퍼즐 상태 복사 (YZF)",
    btn_copy_image: "현재 퍼즐을 이미지로 복사",

    // === Completion share modal ===
    modal_share_results_title: "결과 공유",
    modal_share_results_desc: "결과(완료 시간)를 복사할 포맷을 선택합니다.",
    btn_copy_discord: "디스코드 포맷으로 복사",
    btn_copy_plain: "일반 텍스트로 복사",

    btn_confirm: "바꾸기",

    // === Reset confirm modal ===
    modal_reset_title: "초기화",
    modal_reset_desc: "모든 과정을 초기화 할까요?",
    btn_clear_board: "초기화",

    // === Auto-pencil confirm modal ===
    modal_autopencil_title: "후보수 채우기",
    modal_autopencil_desc: "메모된 후보수를 전부 덮어씌울까요?",

    // === Share modal ===
    modal_share_title: "퍼즐 링크 공유",
    modal_share_desc: "어떻게 공유할까요?",
    btn_share_initial: "초기 퍼즐 상태",
    btn_share_current: "현재 퍼즐 상태",
    btn_share_playing: "플레이 모드",
    btn_share_solver: "솔버 모드",
    btn_back: "뒤로가기",

    // === Preferences modal ===
    modal_pref_title: "환경설정",
    pref_tab_general: "일반",
    pref_tab_techniques: "기법",
    pref_tab_lab: "실험실",
    pref_theme: "테마 변경",
    pref_difficulty_engine: "난이도 측정 시스템",
    pref_display_mode: "표시 모드",
    pref_display_mode_a: "전화기",
    pref_display_mode_b: "숫자패드",
    pref_highlight_mode: "강조 표시",
    pref_highlight_mode_cell: "칸 전체",
    pref_highlight_mode_candidate: "후보수만",
    pref_experimental_mode: "후보수 바로 입력",
    pref_experimental_mode_tooltip_desktop:
      "숫자 모드: 후보수를 클릭하면 값으로 넣고, 우클릭하면 지웁니다.",
    pref_experimental_mode_tooltip_mobile:
      "숫자 모드: 후보수를 터치하면 값으로 넣고, 길게 누르면 지웁니다.",
    pref_lab_drawing: "빠른 그리기·색칠",
    pref_lab_drawing_tooltip_desktop:
      "그리기 모드: 후보수를 우클릭하면 점선을 그립니다. 색상 모드: 우클릭하면 이전 색을 칠합니다.",
    pref_lab_drawing_tooltip_mobile:
      "그리기 모드: 후보수를 길게 누르면 점선을 그립니다. 색상 모드: 길게 누르면 이전 색을 칠하고, 후보수를 터치하면 팝업 없이 바로 칠합니다.",
    pref_auto_single: "싱글 자동 적용",
    pref_auto_single_tooltip:
      "후보수 채우기를 쓴 뒤부터, 보드가 바뀔 때마다 Lv.0 기법을 더 이상 없을 때까지 적용합니다.",
    pref_discord_grid: "디스코드 복사에 초기 퍼즐 포함",
    pref_discord_grid_tooltip:
      "퍼즐을 완료한 뒤 디스코드 포맷으로 복사할 때 초기 퍼즐을 이모지로 덧붙입니다.",
    pref_advanced_detail: "고급 표기",
    batch_open: "일괄 난이도 측정",
    batch_title: "일괄 난이도 측정",
    batch_help:
      "한 줄에 퍼즐 하나씩 넣으세요. 빈칸을 . 또는 0으로 쓴 81자나 퍼즐 파일의 한 줄을 읽습니다. 난이도는 skfr로 측정합니다.",
    batch_placeholder: "퍼즐을 한 줄에 하나씩 붙여 넣으세요",
    batch_file: "파일 열기",
    batch_start: "시작",
    batch_stop: "중지",
    batch_download_txt: "TXT로 저장",
    batch_download_csv: "CSV로 저장",
    batch_progress: "{0} / {1} 완료",
    batch_summary: "일반 {0} · 한 칸 스도쿠 {1} · 무효 {2} · 실패 {3}",
    batch_stopped: "중지했습니다. 측정을 마치지 못한 줄은 결과에서 빠집니다.",
    batch_empty: "측정할 퍼즐이 없습니다.",
    batch_unavailable: "난이도 측정 엔진을 사용할 수 없습니다.",
    batch_file_error: "파일을 읽지 못했습니다.",
    batch_note_unreadable: "퍼즐로 읽을 수 없음",
    batch_note_failed: "측정 실패 ({0})",
    batch_note_no_rating: "엔진이 결과를 내지 않음",
    ui_rating_pending: "측정 중...",
    ui_rating_stalled: "응답 없음",
    pref_uniqueness: "유일성 논법 활성화",
    pref_ahs_hls: "AHS에서 hls 사용",
    pref_dof2_fish: "사슬에서 자유도 2인 물고기 사용",
    pref_drag_hint:
      "드래그 & 드롭으로 솔버의 우선순위를 재정렬 할 수 있습니다.",
    btn_pref_reset: "초기화",
    btn_pref_save: "저장하기",

    // === Install modal ===
    modal_install_title: "앱 설치",
    install_ios_instructions:
      "브라우저의 공유 메뉴에서 ‘홈 화면에 추가’를 선택하고 ‘웹 앱으로 열기’를 켠 다음 추가를 누르세요.",
    install_macos_instructions:
      "Safari의 파일 메뉴에서 ‘Dock에 추가’를 선택해 이 사이트를 앱으로 설치하세요.",

    // === Level tips (sudoku_constants.js) ===
    level_tip_0: "Lv. 0: 드러난/숨은 하나, 가득찬 집",
    level_tip_1: "Lv. 1: 잠긴 둘, 잠긴 셋",
    level_tip_2: "Lv. 2: 잠긴 숫자, 드러난/숨은 둘, 드러난/숨은 셋",
    level_tip_3: "Lv. 3: 드러난/숨은 넷, X-윙, 황새치, XY-윙, 떨어진 둘",
    level_tip_4:
      "Lv. 4: BUG+1, 해파리, XYZ-윙, W-윙, 두 줄 연, 크레인, 마천루, 유일한 직사각형",
    level_tip_5:
      "Lv. 5: 유일성 논법, 그룹 두 줄 연, 비어있는 직사각형, 지느러미 X-윙, 거의 잠긴 후보수",
    level_tip_6:
      "Lv. 6: 지느러미 물고기류, X-사슬, XY-사슬, 홀수각형, 불꽃놀이, WXYZ-윙, 수 드 콕",
    level_tip_7: "Lv. 7: 그룹 X-사슬, 교대 추론 사슬",
    level_tip_8: "Lv. 8: 그룹 AIC, 거의 드러난 집합 XZ",
    level_tip_9:
      "Lv. 9: 거의 드러난 집합 교대 추론 사슬, 거의 숨은 집합 교대 추론 사슬",
    level_tip_10: "Lv. 10: 복합 물고기류, 복합 AIC, 고리꽃",
    level_tip_11: "Lv. 11: 거의 완성된 교대 추론 사슬",

    // === Solver error messages (sudoku_solver.js) ===
    error_few_clues:
      "오류: 퍼즐에 주어진 숫자가 17개 미만입니다. 해답이 유일하지 않습니다.",
    error_missing_numbers:
      "오류: 두 개 이상의 숫자가 누락되었습니다. 해답이 유일하지 않습니다.",
    error_empty_rows:
      "오류: 한 슈트에 빈 행이 두 개 있습니다. 해답이 유일하지 않습니다.",
    error_empty_cols:
      "오류: 한 슈트에 빈 열이 두 개 있습니다. 해답이 유일하지 않습니다.",
    error_initial_conflict: "오류: 퍼즐의 초기 상태에 충돌이 있습니다.",
    error_no_solution: "오류: 이 퍼즐에는 해답이 없습니다.",
    error_multiple_solutions: "오류: 이 퍼즐에는 해답이 {0}개 있습니다.",
    puzzle_unique_solution: "퍼즐에 유일한 해답이 있습니다.",
    puzzle_only_one_cell:
      "한 칸 스도쿠: 단서가 아닌 칸 중 오직 한 칸만 확정할 수 있습니다.",
    ui_only_one_cell_lamp: "유일하게 확정 가능한 한 칸을 풀 때까지의 난이도",
    ui_only_one_cell_solved: "유일하게 확정 가능한 한 칸을 풀었습니다!{0}",
    ui_only_one_cell_fallback:
      "논리 풀이를 완료하지 못했습니다. 완전 탐색으로 이 한 칸을 확정했습니다.",

    // === Main error (sudoku_main.js) ===
    error_load_puzzle:
      "퍼즐을 불러올 수 없습니다. 인터넷 연결을 확인하거나 새로고침을 시도하세요.",
    // Auto-extracted UI & TEKS
    ui_searching_status: "{0} 검색중...",
    ui_apply_eval_btn: "적용 & 평가",
    ui_apply_reeval_btn: "적용 & 재평가 (A)",
    ui_exit_solver_btn_mobile: "솔버 모드 종료",
    ui_exit_solver_btn: "솔버 모드 종료 (S)",
    ui_exit_solver_tooltip: "솔버 모드를 종료하고 플레이 모드로 되돌아갑니다.",
    ui_solver_mode_btn_mobile: "솔버 모드",
    ui_enter_solver_mode_btn: "솔버 모드 켜기 (S)",
    ui_enter_solver_tooltip:
      "퍼즐의 풀이과정을 보기 위해 솔버모드에 진입합니다.",
    ui_pencil_mode_btn_mobile: "연필",
    ui_pencil_mode_btn: "연필 (Z)",
    ui_pencil_mode_tooltip:
      "연필 모드: 칸을 클릭한 후 숫자를 눌러 후보수를 적거나 지웁니다. (Z로 전환)",
    ui_number_mode_btn_mobile: "숫자",
    ui_number_mode_btn: "숫자 (Z)",
    ui_number_mode_tooltip:
      "숫자 모드: 칸을 클릭한 후 숫자를 눌러 값을 설정합니다. (Z로 전환)",
    ui_number_pencil_toggle_tooltip: "숫자/연필 모드 전환 (Z)",
    ui_draw_solid_mode_label: "그리기: 실선",
    ui_draw_dash_mode_label: "그리기: 점선",
    ui_solid_line_style: "실선",
    ui_dash_line_style: "점선",
    ui_draw_mode_tooltip:
      "그리기 모드 ({0}): 두 후보수를 클릭하여 연결합니다. (X로 전환)",
    ui_draw_mode_btn_mobile: "그리기",
    ui_draw_mode_btn: "그리기 (X)",
    ui_draw_mode_switch_tooltip: "그리기 모드로 전환 (X)",
    ui_color_cell_mode_btn_mobile: "칸",
    ui_color_cell_mode_btn: "색상: 칸",
    ui_color_cell_mode_tooltip:
      "칸 칠하기 모드: 색상을 선택한 후 칸을 클릭하여 칠합니다. (C로 전환)",
    ui_color_cand_mode_btn_mobile: "후보수",
    ui_color_cand_mode_btn: "색상: 후보수",
    ui_color_cand_mode_tooltip:
      "후보수 칠하기 모드: 색상을 선택한 후 후보수를 클릭하여 칠합니다. (C로 전환)",
    ui_color_mode_btn_mobile: "색상",
    ui_color_mode_btn: "색상 (C)",
    ui_color_mode_switch_tooltip: "색상 모드로 전환 (C)",
    ui_msg_circle_short: "동그라미",
    ui_msg_circle_long: "색상: 동그라미",
    ui_msg_circle_tooltip:
      "동그라미 모드: 색상을 선택한 후 후보수를 클릭하여 동그라미를 칩니다. (C로 전환)",
    ui_msg_circle_next: "색상: O?",
    ui_msg_circle_tip:
      "팁: 색상을 선택한 후 후보수를 클릭하여 동그라미를 치세요.",
    ui_msg_circle_tip_mobile:
      "팁: 색상을 선택한 후 후보수를 터치하여 동그라미를 치세요.",
    ui_msg_slash_short: "가위표",
    ui_msg_slash_long: "색상: 가위표",
    ui_msg_slash_tooltip:
      "가위표 모드: 색상을 선택한 후 후보수를 클릭하여 X를 표시합니다. (C로 전환)",
    ui_msg_slash_next: "색상: X?",
    ui_msg_slash_tip: "팁: 색상을 선택한 후 후보수를 클릭하여 X를 표시하세요.",
    ui_msg_slash_tip_mobile:
      "팁: 색상을 선택한 후 후보수를 터치하여 X를 표시하세요.",
    ui_msg_mark_added: "({1})r{2}c{3}에 {0} 표시",
    ui_msg_mark_removed: "({1})r{2}c{3}의 {0} 지움",
    ui_expt_on_short: "실험실!",
    ui_expt_off_short: "실험실.",
    ui_expt_mode_enabled_status: "실험실 모드 활성화됨!",
    ui_disable_expt_mode_tooltip: "실험실 모드 비활성화.",
    ui_expt_mode_disabled_status: "실험실 모드 비활성화됨.",
    ui_enable_expt_mode_tooltip:
      "실험실 모드 활성화: 후보수를 직접 클릭하세요.",
    ui_msg_experimental_mode_tip:
      "팁: 환경설정(⚙)에서 후보수 바로 입력과 빠른 그리기·색칠을 켤 수 있습니다.",
    ui_vague_hint_tooltip_mobile:
      "다음 단계를 위한 점점 자세해지는 힌트를 확인합니다.",
    ui_vague_hint_tooltip:
      "다음 단계를 위한 점점 자세해지는 힌트를 확인합니다 (V).",
    ui_solver_toggle_btn_mobile: "솔버 모드를 켜거나 끕니다",
    ui_solver_toggle_btn: "솔버 모드를 켜거나 끕니다 (S).",
    ui_solver_mode_label: "솔버 모드",
    ui_enter_solver_mode_label: "솔버 모드 진입 (S)",
    ui_incorrect_progress_error: "오류: 잘못된 진행이 있습니다.",
    ui_auto_pencil_required_error:
      "후보수 자동 채우기가 사용되지 않음; 평가가 중지되었습니다.",
    ui_easy: "입문",
    ui_medium: "초급",
    ui_hard: "숙련",
    ui_unfair: "고난",
    ui_extreme: "극한",
    ui_msg_52_2: "광기",
    ui_nightmare: "악몽",
    ui_unmeasured: "미지",
    ui_invalid: "유효하지 않음",
    ui_level_0: "레벨 0",
    ui_level_1_2: "레벨 1 - 2",
    ui_level_3_5: "레벨 3 - 5",
    ui_level_6: "레벨 6",
    ui_level_7_8: "레벨 7 - 8",
    ui_level_9_10: "레벨 9 - 10",
    ui_level_11: "레벨 11",
    ui_msg_62_2: "레벨 12",
    ui_non_unique_puzzle_error: "이 퍼즐은 유일한 해답을 가지고 있지 않습니다.",
    ui_difficulty_tooltip: "난이도 표시기",
    ui_custom_difficulty_level: "레벨 {0}*",
    ui_difficulty_level_value: "레벨 {0}",
    ui_difficulty_level_term: "레벨",
    ui_copy_no_puzzle_error: "복사할 퍼즐이 없습니다.",
    ui_initial_grid_copied: "초기 퍼즐이 클립보드에 복사되었습니다!",
    ui_copy_initial_grid_error: "클립보드 복사에 실패했습니다.",
    ui_current_board_copied: "현재 퍼즐이 클립보드에 복사되었습니다!",
    ui_yzf_copied: "YZF 문자열이 클립보드에 복사되었습니다!",
    ui_copy_current_board_error: "클립보드 복사에 실패했습니다.",
    ui_board_cleared_status: "퍼즐이 지워졌습니다.",
    ui_next_pencil_mode_btn_mobile: "연필?",
    ui_next_pencil_mode_btn: "연필? (Z)",
    ui_next_number_mode_btn_mobile: "숫자?",
    ui_next_number_mode_btn: "숫자? (Z)",
    ui_next_color_cand_mode_btn: "색상: 후보수?",
    ui_next_color_cell_mode_btn: "색상: 칸?",
    ui_next_draw_dash_mode_btn: "그리기: 점선?",
    ui_next_draw_solid_mode_btn: "그리기: 실선?",
    ui_date_range_error: "날짜는 2026-03-01과 {0} 사이여야 합니다.",
    ui_vague_hint_title: "희미한 힌트: {0}",
    ui_hint_title: "힌트: {0} - {1}",
    ui_vague_hint_not_found: "힌트를 찾을 수 없습니다!",
    ui_puzzle_already_solved: "스도쿠가 이미 해결되었습니다!",
    ui_trivial_state_hint_disabled:
      "퍼즐이 거의 완료되었습니다. 매우 쉬운 상태에서는 힌트와 솔버 모드가 비활성화됩니다.",
    ui_invalid_puzzle_hint_unavailable:
      "유효하지 않은 퍼즐에는 힌트가 제공되지 않습니다.",
    ui_wrong_progress_hint_unavailable:
      "힌트 사용 불가: 잘못된 진행이 있습니다.",
    ui_hint_not_found: "힌트를 찾을 수 없습니다!",
    ui_hidden_marks_disable_expt:
      "표시가 숨겨져 있는 동안에는 실험실 모드가 비활성화됩니다.",
    ui_expt_coloring_enabled_tooltip:
      "실험실 모드 켜짐: 직접 색칠하기 및 후보수를 클릭하여 제거(연필)하거나 설정(숫자)할 수 있습니다.",
    ui_expt_enabled_tooltip:
      "실험실 모드 켜짐: 후보수를 클릭하여 제거(연필 모드)하거나 값으로 설정(숫자 모드)할 수 있습니다.",
    ui_expt_coloring_disabled_tooltip:
      "실험실 모드 꺼짐: 팝업 색칠하기 활성화됨.",
    ui_expt_disabled_tooltip:
      "실험실 모드 꺼짐: 클릭하여 후보수 설정/제거 기능이 비활성화됨.",
    ui_share_no_puzzle_error: "공유할 퍼즐이 없습니다.",
    ui_share_target_prompt: "무엇을 공유하시겠습니까?",
    ui_share_initial_format_label: "초기 상태 공유하기:",
    ui_share_progress_format_label: "현재 진행 상황 공유하기:",
    ui_share_format_target_prompt: "무엇을 공유하시겠습니까?",
    ui_link_copied_status: "{0} 링크가 복사되었습니다!",
    ui_link_copy_error: "링크 복사에 실패했습니다.",
    ui_eval_from_beginning_status: "처음부터 평가 중...",
    ui_format_copied_status: "{0} 포맷으로 복사되었습니다! ",
    ui_msg_format_discord: "디스코드",
    ui_msg_format_plain: "일반",
    ui_copy_again_btn: "다시 복사",
    ui_copy_text_error: "오류: 텍스트를 복사할 수 없습니다!",
    ui_ascii_board_copied: "퍼즐 상태가 클립보드로 복사되었습니다!",
    ui_ascii_board_copy_error: "클립보드로 복사하는데 실패했습니다.",
    ui_library_board_copied: "퍼즐 상태가 클립보드로 복사되었습니다!",
    ui_library_board_copy_error: "클립보드 복사에 실패했습니다.",
    ui_switched_to_number_mode_action: " 숫자 모드로 전환되었습니다.",
    ui_switched_to_cell_color_mode_action: " 칸 칠하기 모드로 전환되었습니다.",
    ui_expt_mode_disabled_action: " 실험실 기능이 꺼졌습니다.",
    ui_pencil_marks_visible_action: "이제 연필 표시가 보입니다.",
    ui_hidden_marks_expt_disabled_tip:
      "표시가 숨겨져 있는 동안에는 실험실 모드가 비활성화됩니다. (보이게 하려면 Alt+A를 누르세요)",
    ui_hidden_marks_pencil_disabled_tip:
      "표시가 숨겨져 있는 동안에는 연필 모드가 비활성화됩니다. (보이게 하려면 Alt+A를 누르세요)",
    ui_hidden_marks_cand_color_disabled_tip:
      "표시가 숨겨져 있는 동안에는 후보수 색칠하기가 비활성화됩니다. (보이게 하려면 Alt+A를 누르세요)",
    ui_highlight_number_tip_mobile:
      "팁: 채워진 칸을 터치하여 숫자를 강조 표시하세요.",
    ui_msg_121_desktop:
      "팁: 채워진 칸을 클릭&nbsp;<span class='shortcut-highlight'>(또는 'Enter' 입력)</span>하여 숫자를 강조 표시하세요.",
    ui_pencil_mark_tip_mobile:
      "팁: 칸을 터치한 후 숫자를 눌러 후보숫자를 적거나 지웁니다.",
    ui_pencil_mark_tip:
      "팁: 칸을 클릭한 후 숫자를 눌러 후보숫자를 적거나 지웁니다.",
    ui_cell_color_tip_mobile: "팁: 색상을 선택한 후 칸을 터치하여 칠하세요.",
    ui_msg_124_desktop:
      "팁: 색상을 선택한 후 칸을 클릭&nbsp;<span class='shortcut-highlight'>(또는 'C' 입력)</span>하여 칠하세요.",
    ui_cand_color_select_tip_mobile:
      "팁: 색상을 선택한 후 칸을 터치하여 후보수를 선택하세요.",
    ui_cand_color_tip_touch:
      "팁: 색상을 선택한 후 후보수를 터치하여 칠하세요.",
    ui_cand_color_preview_tip:
      "팁: 색상을 선택한 후 후보수 위에 마우스를 올려 미리보고 클릭하여 적용하세요.",
    ui_draw_tip_mobile:
      "그리기 ({0}): 시작 후보수와 끝 후보수를 차례로 터치하세요.",
    ui_draw_tip: "그리기 ({0}): 두 후보수를 클릭하여 연결하세요. (X로 전환)",
    ui_long_press_action: "길게 눌러",
    ui_right_click_action: "우클릭하여",
    ui_expt_erase_cand_tip: "실험실 기능: 후보수를 {0} 바로 지우세요.",
    ui_expt_draw_dash_tip: "실험실 기능: 후보수를 {0} 점선을 그리세요.",
    ui_expt_apply_cell_color_tip:
      "실험실 기능: 후보수를 {0} 이전에 선택한 칸 색상을 적용하세요.",
    ui_expt_apply_cand_color_tip:
      "실험실 기능: 후보수를 {0} 이전에 선택한 색상을 적용하세요.",
    ui_date_input_placeholder: "날짜 입력",
    ui_unlimited_option: "무제한",
    ui_joc_option: "한 칸 스도쿠",
    ui_joc_level_option: "한 칸 스도쿠 Lv. {0}{1}",
    ui_fetching_joc_puzzle_status: "한 칸 스도쿠 가져오는 중 (레벨 {0})...",
    ui_joc_puzzle_loaded: "한 칸 스도쿠를 불러왔습니다!",
    ui_joc_puzzle_load_error: "한 칸 스도쿠를 불러오는 중 오류가 발생했습니다.",
    ui_custom_option: "사용자 지정 퍼즐",
    ui_level_option: "레벨 {0}",
    ui_unlimited_level_option: "Unlimited Lv. {0}{1}",
    ui_fetching_puzzle_status: "퍼즐을 가져오는 중...",
    solver_progress_remaining: "남은 후보숫자 {0}/{1}",
    ui_daily_level_not_found_error:
      "일일 파일에서 퍼즐 레벨을 찾을 수 없습니다",
    ui_daily_puzzle_not_found_error:
      "이 날짜와 레벨에 해당하는 퍼즐을 찾을 수 없습니다.",
    ui_msg_level_11_fallback:
      "이 날짜에는 레벨 11을 이용할 수 없어 레벨 10을 불러왔습니다.",
    ui_fetching_unlimited_puzzle_status:
      "무제한 퍼즐 가져오는 중 (레벨 {0})...",
    ui_puzzle_integrity_error: "퍼즐 무결성 검사에 실패했습니다.",
    ui_apply_technique_tooltip:
      "선택한 기술을 적용하고 이 단계부터 재평가합니다.",
    ui_unlimited_puzzle_loaded: "무제한 퍼즐을 불러왔습니다!",
    ui_unlimited_puzzle_load_error:
      "무제한 퍼즐을 불러오는 중 오류가 발생했습니다.",
    ui_solved_share_prompt: "퍼즐을 풀었습니다!{0} → ",
    ui_share_btn: "공유하기",
    ui_solved_status: "퍼즐을 풀었습니다!{0}",
    ui_colors_erased_status: "모든 색상이 지워졌습니다.",
    ui_msg_drawings_cleared: "모든 선을 지웠습니다.",
    ui_msg_annotations_cleared: "모든 선과 색상을 지웠습니다.",
    ui_auto_pencil_complete: "후보숫자 채우기 완료!",
    ui_bivalue_highlight_tip_mobile:
      "팁: 강조 표시가 꺼져 있을 때 이중값 칸을 터치하면 모든 해당 칸이 강조됩니다.",
    ui_bivalue_highlight_tip:
      "팁: 이중값 칸을 강조 표시하려면 강조 표시가 꺼져 있을 때 칸 중 하나를 클릭하거나 '0'을 누르세요.",
    ui_invalid_puzzle_string_error: "오류: 유효하지 않은 퍼즐 문자열입니다.",
    ui_saved_game_resumed: "저장된 게임을 이어서 시작합니다.",
    ui_msg_156_offline:
      "오프라인 상태에서 저장된 일일 퍼즐을 이어서 시작합니다.",
    ui_custom_puzzle_loaded: "사용자 지정 퍼즐을 불러왔습니다!",
    ui_daily_puzzle_loaded: "{0}의 레벨 {1} 퍼즐을 불러왔습니다.",
    ui_auto_pencil_tip_mobile:
      "팁: 가능한 모든 후보수를 채우려면 아래의 '후보수 채우기'를 터치하세요.",
    ui_msg_auto_pencil_tip_desktop:
      "팁: '후보수 채우기'를 클릭<span class='shortcut-highlight'>(또는 'A' 입력)</span>하여 가능한 모든 후보수를 채우세요.",
    ui_msg_copy_tip_desktop:
      "팁: <span class='shortcut-highlight'>{0}+C</span>를 눌러 텍스트로 복사하거나, <span class='shortcut-highlight'>{0}+Shift+C</span>를 눌러 이미지로 복사하세요.",
    ui_easy_level_0: "입문: 레벨 0",
    ui_medium_level_1_2: "숙련: 레벨 1 - 2",
    ui_hard_level_3_5: "고난: 레벨 3 - 5",
    ui_unfair_level_6: "불합리: 레벨 6",
    ui_extreme_level_7_8: "극한: 레벨 7 - 8",
    ui_insane_level_9_10: "광기: 레벨 9-10",
    ui_msg_165_2: "악몽: 레벨 11",
    ui_unmeasured_level_12: "미지: 레벨 12",
    ui_difficulty_indicator_label: "난이도 표시기",
    ui_level_label: "레벨",
    ui_saved_progress_loaded: "저장된 진행 상황을 불러왔습니다.",
    ui_storage_write_failed:
      "저장하지 못했습니다. 브라우저가 저장소를 허용하지 않습니다.",
    ui_eval_failed_or_busy_error: "평가 진행 중이거나 실패했습니다!",
    ui_initial_puzzle_missing_error: "오류: 초기 퍼즐이 로드되지 않았습니다.",
    ui_non_unique_solver_unavailable:
      "유일한 해답이 없는 퍼즐에서는 솔버 모드를 사용할 수 없습니다.",
    ui_solver_eval_from_beginning_status: "처음부터 평가중...",
    ui_nearly_complete_solver_disabled:
      "퍼즐이 거의 완료되었습니다. 매우 쉬운 상태에서는 힌트와 솔버 모드가 비활성화됩니다.",
    ui_evaluating_status: "평가중...",
    ui_solver_exited_status: "솔버 모드를 종료했습니다.",
    ui_no_technique_for_state:
      "이 상태에 대해 적용할 수 있는 기술을 찾지 못했습니다.",
    ui_show_more_results: "{0}개 더 보기...",
    ui_preparing_search_status: "검색 준비중...",
    ui_no_technique_found: "적용할 수 있는 기술을 찾지 못했습니다.",
    ui_show_more_search_results: "{0}개 더 보기...",
    ui_search_level_btn: "Lv. {0} 검색",
    ui_unknown_eval_result: "완료? 평가된 레벨 12{0}, 점수: ?{1}",
    ui_eval_result: "완료! 평가된 레벨 {0}{1}, 점수: {2}{3}",
    ui_puzzle_fully_solved: "퍼즐 완벽히 해결됨!",
    ui_solver_fallback_solution:
      "내장된 기술로는 이 퍼즐을 풀지 못했습니다. 무작위 대입을 이용한 해답을 표시합니다.",
    ui_brute_force_name: "무작위 대입",
    ui_solver_restart_warning:
      "잘못된 진행이 있습니다.<br><span class='font-bold text-red-500'>솔버를 처음부터 시작합니다.</span>",
    ui_solver_start_state_prompt:
      "진행 중인 퍼즐입니다.<br>솔버를 어디서부터 시작하시겠습니까?",
    ui_undo_no_visible_changes: "눈에 띄는 변경 사항 없음",
    ui_undo_action: "실행 취소: {0}",
    ui_redo_action: "다시 실행: {0}",
    ui_starting_new_difficulty_eval: "--- 새 난이도 평가 시작 ---",
    ui_initial_board_state_0_empty: "초기 보드 상태 (0 = 비어있음):",
    ui_remove_cands: "후보수 제거:",
    ui_level_score: "레벨: {0}, 점수: {1}",
    ui_custom_lv: "Custom Lv. {0}{1}",
    ui_custom_lv_12: "Custom Lv. 12{0}",
    ui_technique_search_times: "기법별 탐색 시간:",
    ui_load_completed_in_ms: "퍼즐 로드 완료까지 걸린 시간: {0} ms",
    ui_BUG_plus_1: "BUG+1",
    ui_UR: "유일한 직사각형",
    ui_UL: "유일한 고리",
    ui_AUL: "회피 가능한 유일한 고리",
    ui_EUR: "확장된 유일한 직사각형",
    ui_AEUR: "회피 가능한 EUR",
    ui_FH: "가득찬 집",
    ui_eliminate_cands: "후보수 제거",
    ui_ER: "비어있는 직사각형",
    ui_finned_X_Wing: "지느러미 X-윙",
    ui_skyscraper_X_Chain_hint: "X-사슬",
    ui_Grouped_TSK: "그룹 두 줄 연",
    ui_TSK_X_Chain_hint: "X-사슬",
    ui_W_Wing: "W-윙",
    ui_grouped_W_Wing: "그룹 W-윙",
    ui_RP: "떨어진 둘",
    ui_RP_X_Chain_hint: "X-사슬",
    ui_firework: "불꽃놀이",
    ui_X_Wing: "X-윙",
    ui_X_Wing_X_Chain_hint: "X-사슬",
    ui_LockedP: "잠긴 둘",
    ui_NakedP: "드러난 둘",
    ui_NakedP_XY_Chain_hint: "XY-사슬",
    ui_LockedT: "잠긴 셋",
    ui_NakedT: "드러난 셋",
    ui_LockedCand_LockedP_hint: "잠긴 둘",
    ui_LockedCand: "잠긴 숫자",
    ui_LockedCand_LockedT_hint: "잠긴 셋",
    ui_LockedCand_triple_hint: "잠긴 숫자",
    ui_HiddenP: "숨은 둘",
    ui_AIC: "교대 추론 사슬",
    ui_AIC_X_Chain_hint: "X-사슬",
    ui_grouped_X_Chain: "그룹 X-사슬",
    ui_grouped_BW: "그룹 꺾인 날개",
    ui_Grouped_AIC: "그룹 교대 추론 사슬",
    ui_XY_Wing: "XY-윙",
    ui_XY_Wing_XY_Chain_hint: "XY-사슬",
    ui_XY_Wing_AIC_hint: "교대 추론 사슬",
    ui_WXYZ_Wing: "WXYZ-윙",
    ui_WXYZ_Wing_W_Wing_hint: "W-윙",
    ui_WXYZ_Wing_AIC_hint: "교대 추론 사슬",
    ui_grouped_W_Wing_hint: "그룹 W-윙",
    ui_SdC: "수 드 콕",
    ui_ALS_XZ: "거의 드러난 집합 XZ",
    ui_ALS_AIC: "거의 드러난 집합 교대 추론 사슬",
    ui_AHS_XZ: "거의 숨은 집합 XZ",
    ui_AHS_XY_Wing: "거의 숨은 집합 XY-윙",
    ui_AHS_W_Wing: "거의 숨은 집합 W-윙",
    ui_AHS_AIC: "거의 숨은 집합 교대 추론 사슬",
    ui_NakedS: "드러난 하나",
    ui_HiddenS: "숨은 하나",
    ui_HiddenT: "숨은 셋",
    ui_NakedQ: "드러난 넷",
    ui_HiddenQ: "숨은 넷",
    ui_swordfish: "황새치",
    ui_jellyfish: "해파리",
    ui_XYZ_Wing: "XYZ-윙",
    ui_skyscraper: "마천루",
    ui_TSK: "두 줄 연",
    ui_crane: "크레인",
    ui_ALP: "거의 잠긴 둘",
    ui_ALT: "거의 잠긴 셋",
    ui_HR: "숨은 직사각형",
    ui_finned_swordfish: "지느러미 황새치",
    ui_finned_jellyfish: "지느러미 해파리",
    ui_X_Chain: "X-사슬",
    ui_XY_Chain: "XY-사슬",
    ui_AIC_solver_alias: "교대 추론 사슬",
    ui_finned_franken_swordfish: "지느러미 달린 조작된 황새치",
    ui_finned_mutant_swordfish: "지느러미 달린 변이된 황새치",
    ui_Complex_AIC: "복합 교대 추론 사슬",
    ui_eliminate_cands_eval_name: "후보수 제거",
    ui_FH_eval_name: "가득찬 집",
    ui_default_score_tooltip: "점수 (기본값: {0})",
    ui_prefs_saved_reeval_status:
      "기본 설정이 저장되었습니다! 보드 재평가 중...",
    ui_board_eval_updated_status: "보드 평가가 업데이트되었습니다!",
    ui_defaults_restored_reeval_status:
      "기본값이 복원되었습니다! 보드 재평가 중...",
    ui_defaults_restored_status: "기본값이 복원 및 적용되었습니다!",
    ui_image_generation_error: "이미지 생성에 실패했습니다.",
    ui_image_copied_status: "이미지가 클립보드로 복사됐습니다!",
    ui_clipboard_permission_error: "클립보드 액세스 불가. 권한을 확인해주세요.",
    ui_image_copy_error: "이미지를 클립보드로 복사하는데 실패했습니다.",
    ui_color_name: "색상",
    ui_color_indexed_name: "[색상 {0}]",
    ui_custom_color: "사용자 지정 색상",
    ui_line_added_detail: "선 추가됨: {0}",
    ui_line_added: "선 추가됨",
    ui_line_removed_detail: "선 제거됨: {0}",
    ui_line_removed: "선 제거됨",
    ui_line_updated: "선 업데이트됨: {0}",
    ui_line_style_updated: "선 스타일 업데이트됨",
    ui_placed_r_c: "입력: r{0}c{1} = {2}",
    ui_removed_from_r_c: "제거: r{1}c{2}에서 {0}",
    ui_marked_r_c: "표시: ({0})r{1}c{2}",
    ui_unmarked_r_c: "표시 지움: ({0})r{1}c{2}",
    ui_cell_color_added: "r{1}c{2}에 {0} 칠함",
    ui_cell_color_cleared: "r{0}c{1}의 색상 지움",
    ui_cand_color_added: "({1})r{2}c{3}에 {0} 칠함",
    ui_cand_color_cleared: "({0})r{1}c{2}의 색상 지움",
    ui_action_no_visible_changes: "눈에 띄는 변경 사항 없음",
    ui_multiple_cells_updated_highlight_wipe_reset_solve:
      "여러 칸 업데이트됨 (강조/지우기/초기화/해결)",
    ui_unhighlighted_all: "모든 강조 표시 해제",
    ui_highlighted_digit: "숫자 {0} 강조 표시됨",
    ui_highlighted_bi_value_cells: "이중값을 가진 칸이 강조 표시됨",
    ui_evaluating_puzzle_from_url: "URL에서 퍼즐 평가 중...",
    ui_SimpleColor: "심플 컬러링",
    ui_Medusa: "3D 메두사",
    ui_ALS_XY_Wing: "거의 드러난 집합 XY-윙",
    ui_ALS_W_Wing: "거의 드러난 집합 W-윙",
    ui_BVO: "이중값 홀수각형",
    ui_BW: "꺾인 날개",
    ui_cell_BLo: "고리꽃 (칸)",
    ui_region_BLo: "고리꽃 (영역)",
    ui_AR: "회피 가능한 직사각형",
    ui_UET: "외부 수호자 논법",
    ui_finned_franken_jellyfish: "지느러미 달린 조작된 해파리",
    ui_finned_mutant_jellyfish: "지느러미 달린 변이된 해파리",
    ui_finned_franken_squirmbag: "지느러미 달린 조작된 불가사리",
    ui_finned_mutant_squirmbag: "지느러미 달린 변이된 불가사리",
    ui_complex_swordfish: "복합 황새치",
    ui_complex_jellyfish: "복합 해파리",
    ui_complex_squirmbag: "복합 불가사리",
    ui_cell_AAIC: "거의 완성된 교대 추론 사슬 (칸)",
    ui_region_AAIC: "거의 완성된 교대 추론 사슬 (영역)",
    ui_AALS_AAIC: "거의 완성된 교대 추론 사슬 (AALS)",
    ui_BLo: "고리꽃",
    ui_AAIC: "거의 완성된 교대 추론 사슬",
    ui_Whip: "선형 동적 사슬",
    ui_BUG_plus_n: "BUG+n",
    ui_GSP: "GSP",
    ui_anti_GSP: "Anti-GSP",
    ui_TVO: "삼중값 홀수각형",
    ui_AUET: "회피 가능한 외부 수호자 논법",
    ui_UR_type_7: "유일한 직사각형 T7",
    teks_eliminate_cands: "후보수 제거",
    teks_eliminate_cands_location: "{0}에서",
    teks_concrete_numbers: "확정된 숫자 {0}에 의해",
    teks_FH_row: "{0}번 행",
    teks_FH_col: "{0}번 열",
    teks_FH_box: "{0}번 상자",
    teks_unit_box: "상자",
    teks_last_digit_in_at: "{1}에서 {2}에 남은 마지막 숫자 ({0})",
    teks_FH: "가득찬 집",
    teks_NakedS: "드러난 하나",
    teks_NakedS_location: "r{0}c{1}에 있음",
    teks_only_digit_remains_at_r_c: "r{1}c{2}에 남은 유일한 숫자 ({0})",
    teks_NakedS_box: "상자",
    teks_unit_row: "행",
    teks_unit_col: "열",
    teks_HiddenS_box: "상자",
    teks_unit_with_index: "{1}번 {0}",
    teks_whip: "선형 동적 사슬",
    teks_whip_cell_empty: "{0}을(를) 가정하면 {1}의 모든 후보숫자가 사라짐.",
    teks_whip_house_empty: "{0}을(를) 가정하면 {2}에서 숫자 ({1})이(가) 사라짐.",
    teks_only_cell_with_digit_in:
      "{2}에서 {0}에 숫자 ({1})이(가) 들어갈 수 있는 유일한 칸",
    teks_HiddenS: "숨은 하나",
    teks_LockedP_row: "행",
    teks_LockedP_col: "열",
    teks_LockedP: "잠긴 둘",
    teks_LockedT: "잠긴 셋",
    teks_LockedP_intersection: "{1}번 {0}과(와) {2}번 상자의 교차로",
    teks_together_have_digits_on_intersection_of_and_box:
      "{3}번 {2}과(와) {4}번 상자의 교차로에 있는 {0}에 숫자 ({1})만 들어갈 수 있음",
    teks_LockedCand_row: "행",
    teks_LockedCand_col: "열",
    teks_pointing: "줄가리킴",
    teks_claiming: "네모차지",
    teks_intersection_of_box_and: "{0}번 상자와 {2}번 {1}의 교차로",
    teks_LockedCand_intersection: "{1}번 {0}과(와) {2}번 상자의 교차로",
    teks_all_cells_with_digit_in_box_are_also_in:
      "{1}번 상자에서 숫자 ({0})을(를) 포함하는 칸이 {4}번 {3}의 {2}밖에 없음",
    teks_all_cells_with_digit_in_are_also_in_box:
      "{2}번 {1}에서 숫자 ({0})을(를) 포함하는 칸이 {4}번 상자의 {3}밖에 없음",
    teks_Naked_subset_box: "상자",
    teks_Naked_subset_row: "행",
    teks_Naked_subset_col: "열",
    teks_Naked_subset_unit: "{1}번 {0}",
    teks_pair: "둘",
    teks_triple: "셋",
    teks_quad: "넷",
    teks_together_have_digits_in: "{2}의 {0}에 숫자 ({1})만 들어갈 수 있음",
    teks_Hidden_subset_box: "상자",
    teks_Hidden_subset_row: "행",
    teks_Hidden_subset_col: "열",
    teks_Hidden_subset_unit: "{1}번 {0}",
    teks_all_cells_with_digits_in_are:
      "{1}에서 숫자 ({0})이(가) 들어갈 수 있는 칸이 {2}밖에 없음",
    teks_X_Wing: "X-윙",
    teks_swordfish: "황새치",
    teks_jellyfish: "해파리",
    teks_fish_digit: "숫자 ({0})",
    teks_digit_base_cover_fin:
      "숫자 ({0}) 사용, 밑 {1}, 덮개 {2}, 지느러미 {3}",
    teks_XY_Wing: "XY-윙",
    teks_pivot_at_r_c: "피벗 r{0}c{1}",
    teks_digits_in_pivot_r_c_with_wings_r_c_and_r_c:
      "숫자 ({0}) 사용, 피벗 r{1}c{2}, 윙 r{3}c{4}, r{5}c{6}",
    teks_XYZ_Wing: "XYZ-윙",
    teks_grouped_W_Wing: "그룹 W-윙",
    teks_W_Wing: "W-윙",
    teks_W_Wing_digits: "숫자 ({0}{1}) 사용",
    teks_digits_in_wings_r_c_and_r_c_connected_by_pivot_as:
      "윙 r{2}c{3} 및 r{4}c{5}의 숫자 ({0}{1})이(가) 피벗 {6}{7}에 의해 연결됨: {8}",
    teks_RP: "떨어진 둘",
    teks_RP_digits: "숫자 ({0}{1}) 사용",
    teks_on: "숫자 ({0}{1}) 사용, {2}",
    teks_skyscraper: "마천루",
    teks_TSK: "두 줄 연",
    teks_crane: "크레인",
    teks_grouped_TSK: "그룹 두 줄 연",
    teks_ER: "비어있는 직사각형",
    teks_BUG_plus_1: "BUG+1",
    teks_tri_value_cell_at_r_c: "r{0}c{1}의 삼중값을 가진 칸",
    teks_all_digits_appear_exactly_twice_in_all_houses_except_for_r_c:
      "({0})r{1}c{2}을(를) 제외한 모든 숫자가 모든 하우스에서 정확히 두 번 나타남",
    teks_UR_type_1: "유일한 직사각형 유형 1",
    teks_UR_digits: "숫자 ({0}{1}) 사용",
    teks_UR_base_guardians: "{2}의 기반 숫자 ({0}{1}), 수호자 {3}",
    teks_UR_type_2: "유일한 직사각형 유형 2",
    teks_UR_type_5: "유일한 직사각형 유형 5",
    teks_UR_type_3: "유일한 직사각형 유형 3",
    teks_UR_type_3_VNS_detail:
      "{2}의 기반 숫자 ({0}{1}), 수호자 {3}, 가상의 드러난 부분집합을 위한 추가 칸 {4}",
    teks_UR_row: "{0}번 행",
    teks_UR_col: "{0}번 열",
    teks_UR_type_4: "유일한 직사각형 유형 4",
    teks_UR_type_4_restricted_guardians_detail:
      "{2}의 기반 숫자 ({0}{1}), 수호자 {3}, {5}에서 수호자와 기반 숫자 ({4}) 제한됨",
    teks_UR_type_6: "유일한 직사각형 유형 6",
    teks_UR_type_6_guardian_elimination_detail:
      "{2}의 기반 숫자 ({0}{1}), 수호자 {3}. 모든 수호자를 제거하는 직사각형 위의 숫자 ({4})의 배치를 제외",
    teks_HR: "숨은 직사각형",
    teks_HR_ConPairs_detail:
      "{2}의 기반 숫자 ({0}{1}), 수호자 {3}, 이중값 칸 {4}, 이중 위치 {5}",
    teks_EUR_base_guardians: "{1}의 기반 숫자 ({0}), 수호자 {2}",
    teks_EUR_type_1: "확장된 유일한 직사각형 유형 1",
    teks_EUR_digits: "숫자 ({0}) 사용",
    teks_EUR_type_2: "확장된 유일한 직사각형 유형 2",
    teks_EUR_type_5: "확장된 유일한 직사각형 유형 5",
    teks_EUR_type_3: "확장된 유일한 직사각형 유형 3",
    teks_EUR_subset_cells: "{0}, 가상의 드러난 부분집합을 위한 추가 칸 {1}",
    teks_EUR_type_4: "확장된 유일한 직사각형 유형 4",
    teks_EUR_type_4_restricted_base_detail:
      "{0}, {2}에서 기반 숫자 ({1}) 제한됨",
    teks_EUR_type_6: "확장된 유일한 직사각형 유형 6",
    teks_EUR_type_6_guardian_elimination_detail:
      "{0}, 모든 수호자를 제거하는 직사각형 위의 숫자 ({1})의 배치를 제외",
    teks_AEUR_base_guardians: "{1}의 기반 숫자 ({0}), 수호자 {2}",
    teks_AEUR_digits: "숫자 ({0}) 사용",
    teks_AEUR_type_1: "회피 가능한 확장된 유일한 직사각형 유형 1",
    teks_AEUR_type_2: "회피 가능한 확장된 유일한 직사각형 유형 2",
    teks_AEUR_type_5: "회피 가능한 확장된 유일한 직사각형 유형 5",
    teks_AEUR_type_3: "회피 가능한 확장된 유일한 직사각형 유형 3",
    teks_AEUR_type_4: "회피 가능한 확장된 유일한 직사각형 유형 4",
    teks_AEUR_type_6: "회피 가능한 확장된 유일한 직사각형 유형 6",
    teks_UL_base_guardians: "{1}의 기반 숫자 ({0}), 수호자 {2}",
    teks_UL_type_1: "유일한 고리 유형 1",
    teks_UL_digits: "숫자 ({0}) 사용",
    teks_UL_type_2: "유일한 고리 유형 2",
    teks_UL_type_5: "유일한 고리 유형 5",
    teks_UL_type_3: "유일한 고리 유형 3",
    teks_UL_subset_cells: "{0}, 가상의 드러난 부분집합을 위한 추가 칸 {1}",
    teks_UL_type_4: "유일한 고리 유형 4",
    teks_UL_type_6: "유일한 고리 유형 6",
    teks_UL_type_6_guardian_elimination_detail:
      "{0}, 모든 수호자를 제거하는 고리 위의 숫자 ({1})의 배치를 제외",
    teks_AUL_base_guardians: "{1}의 기반 숫자 ({0}), 수호자 {2}",
    teks_AUL_digits: "숫자 ({0}) 사용",
    teks_AUL_type_1: "회피 가능한 유일한 고리 유형 1",
    teks_AUL_type_2: "회피 가능한 유일한 고리 유형 2",
    teks_AUL_type_5: "회피 가능한 유일한 고리 유형 5",
    teks_AUL_type_3: "회피 가능한 유일한 고리 유형 3",
    teks_ALP: "거의 잠긴 둘",
    teks_ALT: "거의 잠긴 셋",
    teks_ALS_houses: "{1}번 {0}과(와) {2}번 상자 사용",
    teks_ALS_intersection_detail:
      "거의 드러난 집합 ({0}){1}, 교차로 {2}, 교차로 밖 {3}",
    teks_SdC: "수 드 콕",
    teks_SdC_row: "행",
    teks_SdC_col: "열",
    teks_SdC_detail: "교차로 {0}, 교차로 밖 {1} 및 {2}, 숫자 ({3})",
    teks_SdC_duplicate_digit_suffix: ", ({0})이(가) 두 번 나타남.",
    teks_SdC_intersection: "{1}번 {0}과 {2}번 상자의 교차로",
    teks_firework_triple: "삼중 불꽃놀이",
    teks_firework_quadruple: "사중 불꽃놀이",
    teks_firework_digits: "숫자 ({0})",
    teks_firework_quadruple_digits: "숫자 ({0}) 및 ({1})",
    teks_firework_position: "({0})r{1}c{2}b{3}",
    teks_firework_quadruple_position: "({0})r{1}c{2}b{3}, ({4})r{5}c{6}b{7}",
    teks_AIC_name: "교대 추론 사슬",
    teks_AIC_box: "상자",
    teks_start_with: "{0}으로(로) 시작",
    teks_AIC_chain_name: "사슬",
    teks_DNL: "불연속 고리",
    teks_msg_chain_term: "사슬",
    teks_msg_aic_term: "교대 추론 사슬",
    teks_msg_ring_term: "고리",
    teks_msg_dnloop_term: "불연속 고리",
    teks_msg_doubly_linked: "이중 연결된 ",
    teks_msg_triply_linked: "삼중 연결된 ",
    teks_msg_ring_suffix: " 고리",
    teks_msg_dnloop_suffix: " 불연속 고리",
    teks_msg_aic_ring: "교대 추론 사슬 고리",
    teks_X_Chain: "X-사슬",
    teks_grouped_X_Chain: "그룹 X-사슬",
    teks_grouped_BW: "그룹 꺾인 날개",
    teks_XY_Chain: "XY-사슬",
    teks_Grouped_AIC: "그룹 교대 추론 사슬",
    teks_WXYZ_Wing: "WXYZ-윙",
    teks_ALS_XZ: "거의 드러난 집합 XZ",
    teks_ALS_AIC: "거의 드러난 집합 교대 추론 사슬",
    teks_AHS_XZ: "거의 숨은 집합 XZ",
    teks_AHS_XY_Wing: "거의 숨은 집합 XY-윙",
    teks_AHS_W_Wing: "거의 숨은 집합 W-윙",
    teks_AHS_AIC: "거의 숨은 집합 교대 추론 사슬",
    teks_Complex_AIC: "복합 교대 추론 사슬",
    teks_blossom_box: "상자",
    teks_blossom_row: "행",
    teks_blossom_col: "열",
    teks_blossom_unit: "{0} {1}",
    teks_r: "{0}번 행",
    teks_c: "{0}번 열",
    teks_b: "{0}번 상자",
    teks_blossom_stem_box: "상자",
    teks_blossom_house_stem: "{0}의 줄기 숫자 ({1})",
    teks_blossom_cell_stem: "줄기 칸 r{0}c{1}",
    teks_mutant_swordfish: "변이된 황새치",
    teks_franken_swordfish: "조작된 황새치",
    teks_finned_prefix: "지느러미 달린 ",
    teks_digit_base_cover: "숫자 ({0}) 사용, 밑 {1}, 덮개 {2}",
    teks_fin: ", 지느러미 {0}",
    teks_naked: "드러난",
    teks_hidden: "숨은",
    teks_finned: "지느러미",
    teks_SimpleColor: "심플 컬러링",
    teks_Medusa: "3D 메두사",
    teks_SimpleColor_digit: "숫자 ({0}) 사용",
    teks_start_color_1_with_r_c: "({0})r{1}c{2}부터 시작",
    teks_start_color_c1_with_r_c: "({0})r{1}c{2}부터 시작. ",
    teks_invalid_color_c_appears_twice_in_r_c:
      "한 칸에는 한 숫자만 참이므로 색 {0}이(가) r{1}c{2}에 두 번 나타나 모순됨.",
    teks_invalid_color_c_for_digit_sees_itself_at_r_c:
      "숫자 ({0})에 대한 색 {1}이(가) r{2}c{3}에서 마주 보게 되어 모순됨.",
    teks_bad_color_c_emptied_cell_r_c:
      "r{0}c{1}내 모든 후보숫자가 색 {2}과(와) NAND 관계에 있음.",
    teks_SimpleColor_row: "{0}번 행",
    teks_SimpleColor_col: "{0}번 열",
    teks_SimpleColor_box: "{0}번 상자",
    teks_bad_color_c_removed_all_in:
      "{1}에서 숫자 ({2})이(가) 들어갈 수 있는 모든 칸이 색 {0}과(와) NAND 관계에 있음.",
    teks_c1_at: "색 1이 {0}에",
    teks_c2_at: "색 2가 {0}에",
    teks_color_trap:
      "삭제되는 후보숫자가 두 색상({0}) 모두와 NAND 관계에 있음.",
    teks_ALS_XY_Wing: "거의 드러난 집합 XY-윙",
    teks_ALS_W_Wing: "거의 드러난 집합 W-윙",
    teks_BVO_type_2: "이중값 홀수각형 유형 2",
    teks_BVO_digits: "숫자 ({0}{1}) 사용",
    teks_BVO_guardians: "({0}{1}){3}, 수호자 {2}",
    teks_BVO_type_3: "이중값 홀수각형 유형 3",
    teks_BVO_type_3_VNS_detail:
      "({0}{1}){3}, 수호자 {2}, 가상의 드러난 부분집합을 위한 추가 칸 {4}",
    teks_BVO_type_4: "이중값 홀수각형 유형 4",
    teks_BVO_type_4_guardians_detail:
      "({0}{1}){3}, 수호자 {2}이(가) 인접한 두 칸에 위치함",
    teks_BW: "꺾인 날개",
    teks_BW_digit: "숫자 ({0}) 사용",
    teks_BW_guardians: "({0}){1}, 수호자 {2}",
    teks_cell_BLo: "고리꽃 (칸)",
    teks_region_BLo: "고리꽃 (영역)",
    teks_burr_on: "{0}의 분기",
    teks_stem_AALS: "{1}의 줄기 AALS ({0})",
    teks_stem_ALS: "{1}의 줄기 ALS ({0})",
    teks_UET_type_2: "외부 수호자 논법 유형 2",
    teks_UET_type_3: "외부 수호자 논법 유형 3",
    teks_UET_type_3h: "외부 수호자 논법 유형 3h",
    teks_UET_plus_XY_Wing: "외부 수호자 논법 + XY-윙",
    teks_ULET_type_2: "고리 외부 수호자 논법 유형 2",
    teks_ULET_type_3: "고리 외부 수호자 논법 유형 3",
    teks_ULET_type_3h: "고리 외부 수호자 논법 유형 3h",
    teks_ULET_plus_XY_Wing: "고리 외부 수호자 논법 + XY-윙",
    teks_EURET_type_2: "확장된 외부 수호자 논법 유형 2",
    teks_EURET_type_3: "확장된 외부 수호자 논법 유형 3",
    teks_EURET_type_3h: "확장된 외부 수호자 논법 유형 3h",
    teks_EURET_plus_XY_Wing: "확장된 외부 수호자 논법 + XY-윙",
    teks_AULET_type_2: "회피 가능한 고리 외부 수호자 논법 유형 2",
    teks_AULET_type_3: "회피 가능한 고리 외부 수호자 논법 유형 3",
    teks_AULET_type_3h: "회피 가능한 고리 외부 수호자 논법 유형 3h",
    teks_AULET_plus_XY_Wing: "회피 가능한 고리 외부 수호자 논법 + XY-윙",
    teks_AEURET_type_2: "회피 가능한 확장된 외부 수호자 논법 유형 2",
    teks_AEURET_type_3: "회피 가능한 확장된 외부 수호자 논법 유형 3",
    teks_AEURET_type_3h: "회피 가능한 확장된 외부 수호자 논법 유형 3h",
    teks_AEURET_plus_XY_Wing: "회피 가능한 확장된 외부 수호자 논법 + XY-윙",
    teks_UET_digits: "숫자 ({0}) 사용",
    teks_UET_base_guardians: "{1}의 기반 숫자 ({0}), 수호자 {2}",
    teks_UET_type_3_VNS_detail:
      "{1}의 기반 숫자 ({0}), 수호자 {2}, 가상의 드러난 부분집합을 위한 추가 칸 {3}",
    teks_UET_type_3h_VHS_detail:
      "{1}의 기반 숫자 ({0}), 수호자 {2}, {4}의 가상의 숨은 부분집합을 위한 추가 숫자 ({3})",
    teks_AR_type_1: "회피 가능한 직사각형 유형 1",
    teks_AR_type_2: "회피 가능한 직사각형 유형 2",
    teks_AR_type_3: "회피 가능한 직사각형 유형 3",
    teks_AR_type_5: "회피 가능한 직사각형 유형 5",
    teks_HAR: "회피 가능한 숨은 직사각형",
    teks_AR_digits: "숫자 ({0}{1}) 사용",
    teks_AR_base_detail: "{2}의 기반 숫자 ({0}{1}), 수호자 {3}",
    teks_AR_type_3_VNS_detail:
      "{2}의 기반 숫자 ({0}{1}), 수호자 {3}, 가상의 드러난 부분집합 {4}",
    teks_AR_type_5_ConPairs_detail:
      "{2}의 기반 숫자 ({0}{1}), 수호자 {3}, 이중 위치 {4}",
    teks_HAR_ConPairs_detail:
      "{2}의 기반 숫자 ({0}{1}), 수호자 {3}, 바닥 칸 {4}, 이중 위치 {5}",
    teks_UR_plus_XY_Wing: "유일한 직사각형 + XY-윙",
    teks_UR_XY_Wing_detail:
      "{2}의 기반 숫자 ({0}{1}), 수호자 {3}, 윙 r{4}c{5}, r{6}c{7}",
    teks_mutant_jellyfish: "변이된 해파리",
    teks_franken_jellyfish: "조작된 해파리",
    teks_mutant_squirmbag: "변이된 불가사리",
    teks_franken_squirmbag: "조작된 불가사리",
    teks_cell_AAIC: "거의 완성된 교대 추론 사슬 (칸)",
    teks_region_AAIC: "거의 완성된 교대 추론 사슬 (영역)",
    teks_complex_AAIC: "거의 완성된 교대 추론 사슬 (복합)",
    teks_BUG_type_2: "BUG 유형 2",
    teks_BUG_type_3: "BUG 유형 3",
    teks_BUG_type_4: "BUG 유형 4",
    teks_BUG_plus: "BUG+{0}",
    teks_BUG_type_2_guardians: "수호자 {0}",
    teks_BUG_type_3_guardians: "수호자 {0}",
    teks_BUG_type_3_VNS_detail:
      "수호자 {0}, 가상의 드러난 부분집합 ({1})을(를) 위한 추가 칸 {2}",
    teks_BUG_type_4_ConPair_detail: "수호자 {0}, {2}의 이중 위치 ({1})",
    teks_BUG_plus_n_guardians: "수호자 {0}",
    teks_GSP: "거스의 대칭 배치",
    teks_puzzle_is_diagonally_symmetric_in_the_direction:
      "{0} 방향으로 대각선 대칭인 퍼즐",
    teks_puzzle_is_centrally_symmetric: "중심점을 기준으로 점대칭인 퍼즐",
    teks_puzzle_is_sticks_symmetric: "{0}인 퍼즐",
    teks_cand_s_mapping_in: "후보숫자들이 {0}으로(로) 배치됨: {1}",
    teks_top_left: "좌상향",
    teks_top_right: "우상향",
    teks_diagonal: "대각선",
    teks_antidiagonal: "반대각선",
    teks_x_axis: "상하 대칭",
    teks_y_axis: "좌우 대칭",
    teks_central: "점대칭",
    teks_SPS_sym_sticks_1: "막대 대칭 유형 1",
    teks_SPS_sym_sticks_2: "막대 대칭 유형 2",
    teks_SPS_self: "{1}에는 자기 자신과 대응하는 숫자 {0}만",
    teks_SPS_rearranged: "(행 순서 {0}, 열 순서 {1}으로(로) 재배열)",
    teks_SPS_conjugate: "축대칭 이중 위치: {0}",
    teks_anti_GSP: "거스의 대칭 배치 불가 논법",
    teks_puzzle_cannot_have_symmetry: "{0} 배치가 불가능한 퍼즐",
    teks_mapping_required_for_symmetry: "{0} 배치가 되려면 필요한 대응: {1}",
    teks_TVO_type_1: "삼중값 홀수각형 유형 1",
    teks_TVO_type_2: "삼중값 홀수각형 유형 2",
    teks_TVO_digits: "숫자 ({0}{1}{2}) 사용",
    teks_TVO_guardians_detail: "({0}){1}, 수호자 {2}",
    teks_TVO_type_1_digits: "숫자 ({0}{1}{2}) 사용",
    teks_TVO_type_1_guardians: "({0}{1}{2}){3}, 수호자 {4}",
    teks_TVO_type_3: "삼중값 홀수각형 유형 3",
    teks_TVO_type_3_VNS_detail:
      "({0}{1}{2}){3}, 수호자 {4}, 가상의 드러난 집합 ({5}){6}",
    teks_TVO_type_5: "삼중값 홀수각형 유형 5",
    teks_TVO_XZ: "삼중값 홀수각형 XZ",
    teks_TVO_XZ_digits: "숫자 ({0}{1}{2}) 사용",
    teks_TVO_XZ_ALS_detail:
      "({0}{1}{2}){3}, 수호자 {4}, 거의 드러난 집합 ({5}){6}",
    teks_AUET_type_2: "회피 가능한 외부 수호자 논법 유형 2",
    teks_AUET_type_3: "회피 가능한 외부 수호자 논법 유형 3",
    teks_AUET_type_3h: "회피 가능한 외부 수호자 논법 유형 3h",
    teks_AUET_plus_XY_Wing: "회피 가능한 외부 수호자 논법 + XY-윙",
    teks_AUR_plus_XY_Wing: "회피 가능한 유일한 직사각형 + XY-윙",
    teks_AUR_XY_Wing_detail:
      "{2}의 기반 숫자 ({0}{1}), 수호자 {3}, 윙 r{4}c{5}, r{6}c{7}",
    teks_UET_XY_Wing_detail:
      "{1}의 기반 숫자 ({0}), 수호자 {2}, 윙 r{3}c{4}, r{5}c{6}",
    teks_UR_type_7: "유일한 직사각형 유형 7",
    teks_UR_type_7_base_guardians: "{2}의 기반 숫자 ({0}{1}), 수호자 {3}, {4}",
    teks_UR_type_7_bivalue_cells: "이중값 칸 {0}",
    teks_UR_type_7_ConPairs: "이중 위치 {0}",
    teks_UR_type_7_grouped_ConPairs: "그룹 이중 위치 {0}",
    teks_AUR_type_7: "회피 가능한 유일한 직사각형 유형 7",

    // === TLG (manual Truth/Link editor) ===
    tlg_enter_btn: "TLG 모드 켜기 (D)",
    tlg_enter_btn_mobile: "TLG 모드",
    tlg_exit_btn: "TLG 모드 종료 (D)",
    tlg_exit_btn_mobile: "TLG 모드 종료",
    tlg_solver_enter_btn: "TLG로 보기 (D)",
    tlg_solver_enter_btn_mobile: "TLG로 보기",
    tlg_solver_exit_btn: "TLG 보기 종료 (D)",
    tlg_solver_exit_btn_mobile: "TLG 보기 종료",
    tlg_mode_tooltip: "Truth/Link 논리 편집기 (D)",
    tlg_solver_toggle_tooltip: "이 단계의 논리를 TLG로 보기 (D)",
    tlg_mode_tip:
      "TLG: 후보 두 개를 좌클릭하면 Truth, 우클릭하면 Link를 추가합니다. '집합 메뉴'를 켜면 클릭 한 번으로 메뉴가 열립니다.",
    tlg_mode_tip_mobile:
      "TLG: 후보 두 개를 탭해 Truth/Link를 추가합니다. '집합 메뉴'를 켜면 탭 한 번으로 메뉴가 열립니다.",
    tlg_role_set: "Truth / Link",
    tlg_role_truth: "Truth",
    tlg_role_link: "Link",
    tlg_role_aur: "AUR 모서리",
    tlg_role_vset: "가상 집합",
    tlg_kind_auto: "자동",
    tlg_kind_row: "행",
    tlg_kind_col: "열",
    tlg_kind_box: "상자",
    tlg_kind_cell: "칸",
    tlg_menu_toggle: "집합 메뉴",
    tlg_menu_close: "닫기",
    tlg_cancel: "취소",
    tlg_reevaluate: "다시 평가",
    tlg_apply: "결과 적용",
    tlg_clear_all: "모두 지우기",
    tlg_remove_unused: "미사용 Link 삭제",
    tlg_removed_unused_links: "미사용 Link {0}개를 삭제했습니다.",
    tlg_no_unused_links: "미사용 Link가 없습니다.",
    tlg_remove_unused_failed: "Link를 검사할 수 없습니다.",
    tlg_links_cleaned: "Truth 후보가 없는 Link {0}개를 지웠습니다.",
    tlg_delete: "삭제",
    tlg_counts: "T {0} / L {1}",
    tlg_rank: "rank {0}",
    tlg_status_idle: "Truth/Link를 그리면 평가합니다.",
    tlg_status_pending: "평가 중…",
    tlg_status_error: "평가 실패: {0}",
    tlg_status_none: "현재 논리에서 제거·확정 없음",
    tlg_status_illegal: "Illegal Logic",
    tlg_apply_blocked_solver: "솔버 모드에서는 미리보기만 가능합니다.",
    tlg_applied: "제거 {0}개, 확정 {1}개를 적용했습니다.",
    tlg_kills_title: "제거",
    tlg_lives_title: "확정",
    tlg_cannibal: "cannibal",
    tlg_list_none: "없음",
    tlg_aur_title: "AUR",
    tlg_aur_count: "모서리 표시 {1}개 → UR {0}개",
    tlg_aur_group: "AUR {0}/{1}",
    tlg_aur_given: "주어진 수에는 AUR 모서리를 표시할 수 없습니다.",
    tlg_aur_apply: "AUR 적용",
    tlg_aur_unavailable:
      "해가 유일하지 않아(Just one Cell) AUR을 적용하지 않습니다.",
    tlg_aur_clear: "모서리 지우기",
    tlg_vset_title: "가상 집합",
    tlg_vset_apply: "논리에 적용",
    tlg_vset_count_label: "Truth 수",
    tlg_vset_members: "후보 {0}개",
    tlg_vset_measured: "최소 참 {0} · 최소 거짓 {1}",
    tlg_vset_clear: "집합 비우기",
    /* @edition-slot strings-005 */
    tlg_als_highlight: "ALS·AHS 강조 표시",
    tlg_sets_title: "집합",
    tlg_sets_empty: "집합 없음",
    tlg_rank0_link: "Rank-0 Link",
    tlg_black_rank0: "Rank-0 Link를 검은색으로 표시",
    tlg_3d_toggle: "3D 보기",
    tlg_3d_off: "3D 끄기",
    tlg_3d_reset: "각도 초기화",
    tlg_3d_board_transparency: "보드 투명도",
    tlg_3d_board_bottom: "보드를 바닥에",
    tlg_3d_node_labels: "노드 숫자",
    tlg_3d_copy: "3D 그림 복사",
    tlg_3d_hint: "드래그하여 돌려 볼 수 있습니다. 편집 기능은 2D에서만 사용 가능합니다.",
    tlg_3d_canvas_label: "3D 보기, 내용은 아래 목록에",
    tlg_satisfied: "충족됨",
    tlg_members_none: "후보 없음",
    tlg_pick_second: "두 번째 후보를 선택하세요 [{0}].",
    tlg_invalid_pair: "두 후보로 {0} 집합을 만들 수 없습니다.",
    tlg_box_hint:
      "행(열)과 상자가 모두 가능해 행(열)로 만들었습니다. 상자 집합은 종류에서 '상자'를 고르세요.",
    tlg_set_added: "{1} {0}을(를) 추가했습니다.",
    tlg_set_removed: "{1} {0}을(를) 삭제했습니다.",
    /* @edition-slot strings-006 */
  },
};

// --- Language Management ---
let currentLang = "en";

// A browser can refuse storage outright, and the refusal comes back as an
// exception from the accessor. The language is a preference, so a refusal means
// the default, never a failure to start.
function readStoredLanguage() {
  try {
    return localStorage.getItem("sudoku-lang");
  } catch (error) {
    console.warn("Failed to read the saved language; using defaults.", error);
    return null;
  }
}

function writeStoredLanguage(lang) {
  try {
    localStorage.setItem("sudoku-lang", lang);
  } catch (error) {
    console.warn("Failed to save the language choice.", error);
  }
}

function detectLanguage() {
  // 1. URL parameter (?lang=ko)
  const urlLang = new URLSearchParams(window.location.search).get("lang");
  if (urlLang && TRANSLATIONS[urlLang]) return urlLang;

  // 2. localStorage
  const saved = readStoredLanguage();
  if (saved && TRANSLATIONS[saved]) return saved;

  // 3. Browser language
  const browserLang = navigator.language.slice(0, 2);
  if (TRANSLATIONS[browserLang]) return browserLang;

  return "en";
}

function setLanguage(lang) {
  if (!TRANSLATIONS[lang]) return;
  currentLang = lang;
  writeStoredLanguage(lang);
  applyTranslations();
}

const JOSA_PAIRS = {
  "을(를)": ["을", "를"],
  "이(가)": ["이", "가"],
  "과(와)": ["과", "와"],
  "으로(로)": ["으로", "로"],
};

const DIGIT_FINAL_JONG = [21, 8, 0, 16, 0, 0, 1, 8, 8, 0];
const JOSA_SILENT = new Set([")", "]", "}", ">", '"', "'", " "]);

function finalJong(text, from) {
  for (let i = from; i >= 0; i--) {
    const ch = text[i];
    if (JOSA_SILENT.has(ch)) continue;
    if (ch >= "0" && ch <= "9") return DIGIT_FINAL_JONG[Number(ch)];
    const code = ch.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28;
    return null;
  }
  return null;
}

function resolveJosa(text) {
  return text.replace(
    /을\(를\)|이\(가\)|과\(와\)|으로\(로\)/g,
    (pair, offset) => {
      const jong = finalJong(text, offset - 1);
      if (jong === null) return pair;
      const consonant =
        pair === "으로(로)" ? jong !== 0 && jong !== 8 : jong !== 0;
      return JOSA_PAIRS[pair][consonant ? 0 : 1];
    },
  );
}

/**
 * Translation helper.
 * @param {string} key - Translation key
 * @param {...*} args - Values to replace {0}, {1}, etc.
 * @returns {string}
 */
function t(key, ...args) {
  let text =
    TRANSLATIONS[currentLang]?.[key] || TRANSLATIONS["en"]?.[key] || key;
  for (let i = 0; i < args.length; i++) {
    text = text.replaceAll(`{${i}}`, args[i]);
  }
  return resolveJosa(text);
}

/**
 * Updates all DOM elements that have data-i18n* attributes.
 */
function applyTranslations() {
  // Text content
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  // Tooltips
  document.querySelectorAll("[data-i18n-tooltip]").forEach((el) => {
    el.dataset.tooltip = t(el.dataset.i18nTooltip);
  });
  // Placeholders
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  // Update HTML lang attribute
  document.documentElement.lang = currentLang;
  // Update language toggle button
  const langBtn = document.getElementById("lang-toggle");
  if (langBtn) {
    langBtn.textContent = currentLang === "ko" ? "EN" : "한";
  }
}

/**
 * Sets up the language switcher button.
 */
function setupLanguageSwitcher() {
  const btn = document.getElementById("lang-toggle");
  if (!btn) return;
  btn.addEventListener("click", async () => {
    btn.disabled = true;
    try {
      const newLang = currentLang === "en" ? "ko" : "en";
      setLanguage(newLang);
      // Refresh dynamically generated UI
      if (typeof updateButtonLabels === "function") updateButtonLabels();
      if (typeof updateSolverToggleButton === "function")
        updateSolverToggleButton();
      if (typeof updateControls === "function") updateControls();
      if (typeof renderPuzzleLevelLabel === "function")
        renderPuzzleLevelLabel();
      if (typeof populateSelectors === "function") {
        const ds = document.getElementById("date-select");
        const ls = document.getElementById("level-select");
        const oldDateVal = ds ? ds.value : null;
        const oldLevelVal = ls ? ls.value : null;
        populateSelectors();
        if (ds && oldDateVal) ds.value = oldDateVal;
        if (ls && oldLevelVal) ls.value = oldLevelVal;
      }

      if (
        typeof isSolverMode !== "undefined" &&
        isSolverMode &&
        typeof refreshSolverAfterLanguageChange === "function"
      ) {
        await refreshSolverAfterLanguageChange();
      } else if (typeof onBoardUpdated === "function") {
        onBoardUpdated();
      }
    } finally {
      btn.disabled = false;
    }
  });
}
