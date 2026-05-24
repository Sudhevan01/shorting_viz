/* ============================================================
   app.js — Main Controller for SortViz
   Wires together: Visualizer, InputManager, CompareMode, Education
   ============================================================ */

(function () {
  'use strict';

  // ── State ─────────────────────────────────────────────────
  const state = {
    mode: 'single',          // 'single' | 'compare'
    currentArray: [],
    isRunning: false,
    isPaused: false,
  };

  // ── DOM References ────────────────────────────────────────
  const $ = (id) => document.getElementById(id);

  const els = {
    // Input
    arrayInput:     $('array-input'),
    btnLoadArray:   $('btn-load-array'),
    btnRandom:      $('btn-random'),
    inputError:     $('input-error'),
    sizeSlider:     $('size-slider'),
    sizeValue:      $('size-value'),
    speedSlider:    $('speed-slider'),
    speedValue:     $('speed-value'),

    // Algorithm selects
    algoSelect:     $('algo-select'),
    algoSelect2:    $('algo-select-2'),
    compareAlgoSel: $('compare-algo-select'),

    // Mode
    btnSingleMode:  $('btn-single-mode'),
    btnCompareMode: $('btn-compare-mode'),
    modeSliderBg:   $('mode-slider-bg'),

    // Playback
    btnPlay:        $('btn-play'),
    btnPause:       $('btn-pause'),
    btnStep:        $('btn-step'),
    btnReset:       $('btn-reset'),

    // Viz
    vizSingle:      $('viz-single'),
    vizCompare:     $('viz-compare'),
    vizTitle:       $('viz-title'),

    // Education
    eduAlgoName:    $('edu-algo-name'),
    eduDescription: $('edu-description'),
    eduBest:        $('edu-best'),
    eduAverage:     $('edu-average'),
    eduWorst:       $('edu-worst'),
    eduSpace:       $('edu-space'),
    eduStable:      $('edu-stable'),
    eduCode:        $('edu-code'),
  };

  // ── Instances ─────────────────────────────────────────────
  const visualizer = new window.Visualizer('bars-container', {
    comparisons: 'stat-comparisons',
    swaps: 'stat-swaps',
    time: 'stat-time',
  });

  const compareMode = new window.CompareMode();
  const inputManager = new window.InputManager();

  // ── Helpers ───────────────────────────────────────────────
  function getSelectedAlgo() {
    return els.algoSelect.value;
  }

  function getSelectedAlgo2() {
    return els.algoSelect2.value;
  }

  function getSpeedLabel(val) {
    if (val <= 15) return 'Very Slow';
    if (val <= 35) return 'Slow';
    if (val <= 60) return 'Medium';
    if (val <= 80) return 'Fast';
    return 'Blazing';
  }

  // ── Education Panel ───────────────────────────────────────
  function updateEducation(algoKey) {
    const info = window.AlgorithmInfo[algoKey];
    if (!info) return;

    els.eduAlgoName.textContent   = info.name;
    els.eduDescription.textContent = info.description;
    els.eduBest.textContent       = info.best;
    els.eduAverage.textContent    = info.average;
    els.eduWorst.textContent      = info.worst;
    els.eduSpace.textContent      = info.space;
    els.eduStable.textContent     = info.stable;
    els.eduCode.textContent       = info.pseudocode;

    // Also update viz title
    if (state.mode === 'single') {
      els.vizTitle.textContent = info.name;
    }
  }

  // ── Array Loading ─────────────────────────────────────────
  function loadArray(array) {
    state.currentArray = [...array];

    if (state.mode === 'single') {
      visualizer.generateBars(state.currentArray);
    } else {
      compareMode.loadArray(state.currentArray);
    }

    // Update input field to show array
    els.arrayInput.value = array.join(', ');

    // Add to history
    inputManager.addToHistory(array);
    inputManager.renderHistory();

    // Reset playback state
    resetPlaybackUI();
  }

  function loadRandomArray() {
    const size = parseInt(els.sizeSlider.value, 10);
    const arr = inputManager.generateRandom(size);
    loadArray(arr);
    window.showToast(`Generated random array of ${size} elements`, 'success');
  }

  function loadFromInput() {
    const raw = els.arrayInput.value.trim();

    if (!raw) {
      loadRandomArray();
      return;
    }

    const result = inputManager.parseInput(raw);
    if (!result.valid) {
      showInputError(result.error);
      return;
    }

    hideInputError();
    loadArray(result.array);
    window.showToast('Custom array loaded!', 'success');
  }

  function showInputError(message) {
    els.inputError.textContent = '⚠ ' + message;
    els.inputError.classList.remove('hidden');
    els.arrayInput.classList.add('shake');
    setTimeout(() => els.arrayInput.classList.remove('shake'), 500);
    window.showToast(message, 'error');
  }

  function hideInputError() {
    els.inputError.classList.add('hidden');
  }

  // ── Mode Toggle ───────────────────────────────────────────
  function setMode(mode) {
    state.mode = mode;

    // Stop any running sort
    stopSort();

    // Toggle active button
    els.btnSingleMode.classList.toggle('active', mode === 'single');
    els.btnCompareMode.classList.toggle('active', mode === 'compare');

    // Slide the background indicator
    if (mode === 'compare') {
      els.modeSliderBg.style.transform = 'translateX(100%)';
    } else {
      els.modeSliderBg.style.transform = 'translateX(0)';
    }

    // Toggle viz panels
    if (mode === 'single') {
      els.vizSingle.classList.remove('hidden');
      els.vizCompare.classList.add('hidden');
      els.compareAlgoSel.classList.add('hidden');
    } else {
      els.vizSingle.classList.add('hidden');
      els.vizCompare.classList.remove('hidden');
      els.compareAlgoSel.classList.remove('hidden');
    }

    // Reload array into new mode
    if (state.currentArray.length > 0) {
      loadArray(state.currentArray);
    }
  }

  // ── Playback Controls ────────────────────────────────────
  function startSort() {
    if (state.currentArray.length === 0) {
      loadRandomArray();
    }

    state.isRunning = true;
    state.isPaused = false;

    els.btnPlay.innerHTML = '<span class="btn-icon">▶</span> Running...';
    els.btnPlay.classList.add('running');
    els.btnPlay.disabled = true;
    els.btnPause.disabled = false;
    els.btnStep.disabled = true;

    if (state.mode === 'single') {
      visualizer.start(getSelectedAlgo());
    } else {
      compareMode.start(getSelectedAlgo(), getSelectedAlgo2());
    }
  }

  function pauseSort() {
    state.isPaused = true;

    if (state.mode === 'single') {
      visualizer.pause();
    } else {
      compareMode.pause();
    }

    els.btnPlay.innerHTML = '<span class="btn-icon">▶</span> Resume';
    els.btnPlay.classList.remove('running');
    els.btnPlay.disabled = false;
    els.btnPause.disabled = true;
    els.btnStep.disabled = false;
  }

  function resumeSort() {
    state.isPaused = false;
    state.isRunning = true;

    els.btnPlay.innerHTML = '<span class="btn-icon">▶</span> Running...';
    els.btnPlay.classList.add('running');
    els.btnPlay.disabled = true;
    els.btnPause.disabled = false;
    els.btnStep.disabled = true;

    if (state.mode === 'single') {
      visualizer.resume();
    } else {
      compareMode.resume();
    }
  }

  function stepSort() {
    if (state.currentArray.length === 0) {
      loadRandomArray();
    }

    if (!state.isRunning && !state.isPaused) {
      // First step — initialize generator
      state.isRunning = true;
      state.isPaused = true;

      if (state.mode === 'single') {
        visualizer.comparisons = 0;
        visualizer.swaps = 0;
        visualizer.startTime = performance.now();
        visualizer.startTimer();
        const arr = [...visualizer.array];
        visualizer.generator = window.SortAlgorithms[getSelectedAlgo()](arr);
        visualizer.isRunning = true;
        visualizer.isPaused = true;
      }

      els.btnPlay.innerHTML = '<span class="btn-icon">▶</span> Resume';
      els.btnPause.disabled = true;
    }

    if (state.mode === 'single') {
      const hasMore = visualizer.step();
      if (!hasMore) {
        onSortComplete();
      }
    }
  }

  function resetSort() {
    stopSort();

    if (state.mode === 'single') {
      visualizer.reset();
    } else {
      compareMode.reset();
    }

    resetPlaybackUI();
  }

  function stopSort() {
    state.isRunning = false;
    state.isPaused = false;

    if (state.mode === 'single') {
      visualizer.isRunning = false;
      visualizer.isPaused = false;
      visualizer.stopTimer();
    } else {
      compareMode.viz1.isRunning = false;
      compareMode.viz1.isPaused = false;
      compareMode.viz1.stopTimer();
      compareMode.viz2.isRunning = false;
      compareMode.viz2.isPaused = false;
      compareMode.viz2.stopTimer();
    }
  }

  function resetPlaybackUI() {
    state.isRunning = false;
    state.isPaused = false;
    els.btnPlay.innerHTML = '<span class="btn-icon">▶</span> Start';
    els.btnPlay.classList.remove('running');
    els.btnPlay.disabled = false;
    els.btnPause.disabled = true;
    els.btnStep.disabled = false;
  }

  function onSortComplete() {
    state.isRunning = false;
    state.isPaused = false;
    resetPlaybackUI();
    window.showToast('Sorting complete! 🎉', 'success');
  }

  // ── Event Listeners ───────────────────────────────────────
  function bindEvents() {
    // Load array
    els.btnLoadArray.addEventListener('click', loadFromInput);
    els.arrayInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') loadFromInput();
    });

    // Random array
    els.btnRandom.addEventListener('click', loadRandomArray);

    // Algorithm selection
    els.algoSelect.addEventListener('change', () => {
      updateEducation(getSelectedAlgo());
      if (state.mode === 'single') {
        els.vizTitle.textContent = window.AlgorithmInfo[getSelectedAlgo()].name;
      }
    });

    // Mode toggle
    els.btnSingleMode.addEventListener('click', () => setMode('single'));
    els.btnCompareMode.addEventListener('click', () => setMode('compare'));

    // Playback
    els.btnPlay.addEventListener('click', () => {
      if (state.isPaused) {
        resumeSort();
      } else if (!state.isRunning) {
        startSort();
      }
    });

    els.btnPause.addEventListener('click', pauseSort);
    els.btnStep.addEventListener('click', stepSort);
    els.btnReset.addEventListener('click', resetSort);

    // Size slider
    els.sizeSlider.addEventListener('input', () => {
      const val = els.sizeSlider.value;
      els.sizeValue.textContent = val;
    });

    // Speed slider
    els.speedSlider.addEventListener('input', () => {
      const val = parseInt(els.speedSlider.value, 10);
      els.speedValue.textContent = getSpeedLabel(val);
      visualizer.setSpeed(val);
      compareMode.setSpeed(val);
    });

    // Preset chips
    document.querySelectorAll('.chip[data-preset]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const presetKey = chip.dataset.preset;
        const arr = inputManager.getPreset(presetKey);
        loadArray(arr);
        window.showToast(`Loaded "${chip.textContent.trim()}" preset`, 'info');
      });
    });

    // Sort complete event
    document.addEventListener('sortComplete', (e) => {
      if (state.mode === 'single') {
        onSortComplete();
      } else {
        // In compare mode, wait for both to finish
        if (!compareMode.isRunning) {
          onSortComplete();
        }
      }
    });

    // History chip clicks (delegated)
    document.getElementById('history-chips').addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      const arrStr = chip.dataset.array;
      if (!arrStr) return;
      const arr = arrStr.split(',').map(Number);
      loadArray(arr);
      window.showToast('Loaded array from history', 'info');
    });

    // Auto-format input while typing
    els.arrayInput.addEventListener('input', () => {
      hideInputError();
    });
  }

  // ── Initialization ────────────────────────────────────────
  function init() {
    bindEvents();

    // Set initial education content
    updateEducation(getSelectedAlgo());

    // Set initial speed label
    els.speedValue.textContent = getSpeedLabel(parseInt(els.speedSlider.value, 10));

    // Render history
    inputManager.renderHistory();

    // Generate initial random array
    loadRandomArray();
  }

  // Boot
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
