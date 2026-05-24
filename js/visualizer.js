/* ===================================================================
   Visualizer – Sorting Algorithm Visualizer
   Renders bar charts, drives generator-based sorting animations,
   and tracks live statistics (comparisons, swaps, elapsed time).
   =================================================================== */

;(function () {
  'use strict';

  class Visualizer {
    /**
     * @param {string} containerId  – DOM id of the bars wrapper
     * @param {Object} statsIds     – { comparisons, swaps, time } DOM ids
     */
    constructor(containerId, statsIds = {}) {
      this.container = document.getElementById(containerId);
      this.statsEls = {
        comparisons: statsIds.comparisons
          ? document.getElementById(statsIds.comparisons)
          : null,
        swaps: statsIds.swaps
          ? document.getElementById(statsIds.swaps)
          : null,
        time: statsIds.time
          ? document.getElementById(statsIds.time)
          : null,
      };

      this.array = [];
      this.bars = [];
      this.comparisons = 0;
      this.swaps = 0;
      this.generator = null;
      this.isRunning = false;
      this.isPaused = false;
      this.speed = 50;
      this.animationId = null;
      this.startTime = null;
      this.timerInterval = null;
    }

    /* ----------------------------------------------------------------
       Bar rendering
       ---------------------------------------------------------------- */

    /**
     * Render the given array as animated bars inside the container.
     * @param {number[]} array
     */
    generateBars(array) {
      if (!this.container) return;
      this.array = [...array];
      this.container.innerHTML = '';
      this.bars = [];

      const len = array.length;
      if (len === 0) return;

      const maxVal = Math.max(...array);
      const showLabels = len <= 50;

      // Compute gap and bar width so bars fill the container evenly
      const gap = len > 80 ? 1 : 2;
      const totalGap = gap * (len - 1);
      const barWidthPercent = (100 - (totalGap / this.container.clientWidth) * 100) / len;

      array.forEach((value, idx) => {
        const bar = document.createElement('div');
        bar.className = 'bar bar-enter';
        const heightPercent = maxVal > 0 ? (value / maxVal) * 100 : 0;
        bar.style.height = `${heightPercent}%`;
        bar.style.flex = `0 0 calc((100% - ${totalGap}px) / ${len})`;
        bar.style.marginRight = idx < len - 1 ? `${gap}px` : '0';
        bar.dataset.value = value;

        if (showLabels) {
          const label = document.createElement('span');
          label.className = 'bar-label';
          label.textContent = value;
          bar.appendChild(label);
        }

        this.container.appendChild(bar);
        this.bars.push(bar);

        // Staggered entrance: remove bar-enter after a small delay
        const staggerDelay = Math.min(idx * 15, 600);
        setTimeout(() => {
          bar.classList.remove('bar-enter');
        }, staggerDelay);
      });
    }

    /* ----------------------------------------------------------------
       Step application
       ---------------------------------------------------------------- */

    /**
     * Apply a single generator step to the bars.
     * @param {{ type: string, indices: number[], array?: number[], value?: number }} step
     */
    applyStep(step) {
      if (!step || !step.indices) return;

      // Clear previous highlight classes
      this.bars.forEach((b) => {
        b.classList.remove('comparing', 'swapping', 'pivot', 'partition');
      });

      const maxVal = Math.max(...this.array);

      switch (step.type) {
        case 'compare': {
          step.indices.forEach((i) => {
            if (this.bars[i]) this.bars[i].classList.add('comparing');
          });
          this.comparisons++;
          break;
        }

        case 'swap': {
          const [i, j] = step.indices;
          if (this.bars[i] && this.bars[j]) {
            this.bars[i].classList.add('swapping');
            this.bars[j].classList.add('swapping');

            // Swap internal array
            [this.array[i], this.array[j]] = [this.array[j], this.array[i]];

            // Update heights
            const hI = maxVal > 0 ? (this.array[i] / maxVal) * 100 : 0;
            const hJ = maxVal > 0 ? (this.array[j] / maxVal) * 100 : 0;
            this.bars[i].style.height = `${hI}%`;
            this.bars[j].style.height = `${hJ}%`;

            // Update data attributes
            this.bars[i].dataset.value = this.array[i];
            this.bars[j].dataset.value = this.array[j];

            // Update labels
            const labelI = this.bars[i].querySelector('.bar-label');
            const labelJ = this.bars[j].querySelector('.bar-label');
            if (labelI) labelI.textContent = this.array[i];
            if (labelJ) labelJ.textContent = this.array[j];
          }
          this.swaps++;
          break;
        }

        case 'overwrite': {
          const idx = step.indices[0];
          const newVal = step.value;
          if (this.bars[idx] != null && newVal != null) {
            this.array[idx] = newVal;
            const h = maxVal > 0 ? (newVal / maxVal) * 100 : 0;
            this.bars[idx].style.height = `${h}%`;
            this.bars[idx].dataset.value = newVal;
            this.bars[idx].classList.add('swapping');
            const label = this.bars[idx].querySelector('.bar-label');
            if (label) label.textContent = newVal;
          }
          break;
        }

        case 'sorted': {
          step.indices.forEach((i) => {
            if (this.bars[i]) this.bars[i].classList.add('sorted');
          });
          break;
        }

        case 'pivot': {
          step.indices.forEach((i) => {
            if (this.bars[i]) this.bars[i].classList.add('pivot');
          });
          break;
        }

        case 'partition': {
          step.indices.forEach((i) => {
            if (this.bars[i]) this.bars[i].classList.add('partition');
          });
          break;
        }

        default:
          break;
      }

      // Sync array from step if provided (keeps array truthful to algorithm)
      if (step.array) {
        this.array = [...step.array];
      }

      this.updateStats();
    }

    /* ----------------------------------------------------------------
       Animation control
       ---------------------------------------------------------------- */

    /**
     * Start sorting animation for the given algorithm key.
     * @param {string} algorithmKey
     */
    async start(algorithmKey) {
      if (this.isRunning) return;
      if (!window.SortAlgorithms || !window.SortAlgorithms[algorithmKey]) return;

      this.isRunning = true;
      this.isPaused = false;
      this.comparisons = 0;
      this.swaps = 0;
      this.updateStats();
      this.startTime = performance.now();
      this.startTimer();

      // Clear previous sorted highlights
      this.bars.forEach((b) => b.classList.remove('sorted', 'comparing', 'swapping', 'pivot', 'partition'));

      const arr = [...this.array];
      this.generator = window.SortAlgorithms[algorithmKey](arr);

      await this.animate();
    }

    /**
     * Internal animation loop – processes generator steps with delays.
     */
    async animate() {
      while (this.isRunning && !this.isPaused) {
        const next = this.generator.next();
        if (next.done) {
          this.complete();
          return;
        }
        this.applyStep(next.value);
        await this.delay();
      }
    }

    /**
     * Returns a promise that resolves after a delay derived from `this.speed`.
     * speed 1 → 500 ms (slowest), speed 100 → 1 ms (fastest).
     */
    delay() {
      const ms = Math.max(1, 501 - this.speed * 5);
      return new Promise((r) => (this.animationId = setTimeout(r, ms)));
    }

    /** Pause the animation. */
    pause() {
      this.isPaused = true;
      if (this.animationId) {
        clearTimeout(this.animationId);
        this.animationId = null;
      }
    }

    /** Resume a paused animation. */
    resume() {
      if (!this.isRunning || !this.generator) return;
      this.isPaused = false;
      this.animate();
    }

    /**
     * Advance a single step (manual stepping).
     * @returns {boolean} true if a step was applied, false if done.
     */
    step() {
      if (!this.generator) return false;
      const next = this.generator.next();
      if (next.done) {
        this.complete();
        return false;
      }
      this.applyStep(next.value);
      return true;
    }

    /** Called when the algorithm completes. */
    complete() {
      this.isRunning = false;
      this.isPaused = false;
      this.stopTimer();

      // Final time snapshot
      if (this.startTime && this.statsEls.time) {
        const elapsed = ((performance.now() - this.startTime) / 1000).toFixed(2);
        this.statsEls.time.textContent = elapsed + 's';
      }

      // Mark every bar as sorted with a cascade effect
      this.bars.forEach((b, idx) => {
        setTimeout(() => {
          b.classList.remove('comparing', 'swapping', 'pivot', 'partition');
          b.classList.add('sorted');
        }, Math.min(idx * 10, 400));
      });

      // Dispatch completion event
      document.dispatchEvent(
        new CustomEvent('sortComplete', {
          detail: {
            containerId: this.container ? this.container.id : '',
            comparisons: this.comparisons,
            swaps: this.swaps,
            time: this.startTime
              ? ((performance.now() - this.startTime) / 1000).toFixed(2)
              : '0.00',
          },
        })
      );
    }

    /** Reset the visualizer to its initial state. */
    reset() {
      this.isRunning = false;
      this.isPaused = false;

      if (this.animationId) {
        clearTimeout(this.animationId);
        this.animationId = null;
      }

      this.generator = null;
      this.comparisons = 0;
      this.swaps = 0;
      this.stopTimer();
      this.startTime = null;
      this.updateStats();

      // Reset time display
      if (this.statsEls.time) {
        this.statsEls.time.textContent = '0.00s';
      }

      // Re-render bars from original array copy
      if (this.array.length) {
        this.generateBars(this.array);
      }
    }

    /**
     * Set animation speed.
     * @param {number} speed  1–100
     */
    setSpeed(speed) {
      this.speed = Math.max(1, Math.min(100, Number(speed) || 50));
    }

    /* ----------------------------------------------------------------
       Timer helpers
       ---------------------------------------------------------------- */

    startTimer() {
      this.stopTimer();
      this.timerInterval = setInterval(() => {
        if (this.startTime && this.statsEls.time) {
          const elapsed = ((performance.now() - this.startTime) / 1000).toFixed(2);
          this.statsEls.time.textContent = elapsed + 's';
        }
      }, 50);
    }

    stopTimer() {
      if (this.timerInterval) {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
      }
    }

    /** Update the comparisons & swaps stat elements. */
    updateStats() {
      if (this.statsEls.comparisons)
        this.statsEls.comparisons.textContent = this.comparisons;
      if (this.statsEls.swaps)
        this.statsEls.swaps.textContent = this.swaps;
    }
  }

  // Expose globally
  window.Visualizer = Visualizer;
})();
