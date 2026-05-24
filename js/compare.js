/* ===================================================================
   CompareMode – Side-by-side algorithm comparison
   Manages two independent Visualizer instances that run against the
   same input array so the user can compare performance in real time.
   =================================================================== */

;(function () {
  'use strict';

  class CompareMode {
    constructor() {
      /**
       * Two independent visualizers wired to their respective
       * compare-panel containers and stat elements.
       */
      this.viz1 = new window.Visualizer('bars-container-1', {
        comparisons: 'compare-stat-comparisons-1',
        swaps: 'compare-stat-swaps-1',
        time: 'compare-stat-time-1',
      });

      this.viz2 = new window.Visualizer('bars-container-2', {
        comparisons: 'compare-stat-comparisons-2',
        swaps: 'compare-stat-swaps-2',
        time: 'compare-stat-time-2',
      });

      this._completedCount = 0;

      // Listen for individual sort completions
      document.addEventListener('sortComplete', (e) => {
        const id = e.detail && e.detail.containerId;
        if (id === 'bars-container-1' || id === 'bars-container-2') {
          this._completedCount++;
          if (this._completedCount >= 2) {
            this._completedCount = 0;
            document.dispatchEvent(
              new CustomEvent('compareComplete', {
                detail: {
                  stats1: {
                    comparisons: this.viz1.comparisons,
                    swaps: this.viz1.swaps,
                    time: this.viz1.startTime
                      ? ((performance.now() - this.viz1.startTime) / 1000).toFixed(2)
                      : '0.00',
                  },
                  stats2: {
                    comparisons: this.viz2.comparisons,
                    swaps: this.viz2.swaps,
                    time: this.viz2.startTime
                      ? ((performance.now() - this.viz2.startTime) / 1000).toFixed(2)
                      : '0.00',
                  },
                },
              })
            );
          }
        }
      });
    }

    /* ---- Array loading ---- */

    /**
     * Load the same array into both visualizers so comparisons are fair.
     * @param {number[]} array
     */
    loadArray(array) {
      if (!array || array.length === 0) return;
      this.viz1.generateBars([...array]);
      this.viz2.generateBars([...array]);
    }

    /* ---- Playback controls ---- */

    /**
     * Start both algorithms simultaneously.
     * They run independently via their own animation loops.
     *
     * @param {string} algo1Key  – key into window.SortAlgorithms / AlgorithmInfo
     * @param {string} algo2Key
     */
    start(algo1Key, algo2Key) {
      // Update panel titles
      const title1 = document.getElementById('compare-title-1');
      const title2 = document.getElementById('compare-title-2');

      if (title1 && window.AlgorithmInfo && window.AlgorithmInfo[algo1Key]) {
        title1.textContent = window.AlgorithmInfo[algo1Key].name;
      }
      if (title2 && window.AlgorithmInfo && window.AlgorithmInfo[algo2Key]) {
        title2.textContent = window.AlgorithmInfo[algo2Key].name;
      }

      this._completedCount = 0;

      // Kick off both – they're fully independent async loops
      this.viz1.start(algo1Key);
      this.viz2.start(algo2Key);
    }

    /** Pause both visualizers. */
    pause() {
      this.viz1.pause();
      this.viz2.pause();
    }

    /** Resume both visualizers. */
    resume() {
      this.viz1.resume();
      this.viz2.resume();
    }

    /** Reset both visualizers to their pre-sort state. */
    reset() {
      this._completedCount = 0;
      this.viz1.reset();
      this.viz2.reset();
    }

    /**
     * Set animation speed on both visualizers.
     * @param {number} s  – 1–100
     */
    setSpeed(s) {
      this.viz1.setSpeed(s);
      this.viz2.setSpeed(s);
    }

    /**
     * Step both visualizers forward by one generator step.
     * @returns {{ stepped1: boolean, stepped2: boolean }}
     */
    step() {
      return {
        stepped1: this.viz1.step(),
        stepped2: this.viz2.step(),
      };
    }

    /* ---- State getters ---- */

    /** True if either visualizer is still running. */
    get isRunning() {
      return this.viz1.isRunning || this.viz2.isRunning;
    }

    /** True if both visualizers are paused (and at least one is running). */
    get isPaused() {
      return (
        (this.viz1.isPaused || !this.viz1.isRunning) &&
        (this.viz2.isPaused || !this.viz2.isRunning) &&
        (this.viz1.isRunning || this.viz2.isRunning)
      );
    }
  }

  // Expose globally
  window.CompareMode = CompareMode;
})();
