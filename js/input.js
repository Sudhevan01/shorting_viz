/* ===================================================================
   InputManager – Array input parsing, validation, presets & history
   Also exposes the global showToast() helper.
   =================================================================== */

;(function () {
  'use strict';

  const HISTORY_KEY = 'sortviz_history';
  const MAX_HISTORY = 5;

  /* ----------------------------------------------------------------
     InputManager
     ---------------------------------------------------------------- */

  class InputManager {
    constructor() {
      this.history = this.loadHistory();

      /**
       * Built-in preset arrays.
       * `null` values are generated dynamically (random).
       */
      this.presets = {
        nearlySorted: [1, 2, 3, 5, 4, 6, 7, 9, 8, 10, 11, 12, 14, 13, 15, 16, 17, 19, 18, 20],
        reversed:     [20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
        fewUnique:    [3, 1, 2, 3, 1, 2, 3, 1, 2, 3, 1, 2, 3, 1, 2, 3, 1, 2, 3, 1],
        random50:     null,
        large:        null,
      };
    }

    /* ---- Parsing & Validation ---- */

    /**
     * Parse a user-provided input string into a validated array.
     * Accepts comma-separated, space-separated, or mixed input.
     *
     * @param {string} inputStr
     * @returns {{ valid: boolean, array: number[], error: string }}
     */
    parseInput(inputStr) {
      if (!inputStr || typeof inputStr !== 'string') {
        return { valid: false, array: [], error: 'Please enter an array of numbers.' };
      }

      const trimmed = inputStr.trim();
      if (trimmed === '') {
        return { valid: false, array: [], error: 'Input is empty. Please enter some numbers.' };
      }

      // Split on commas, spaces, or a mix; filter blanks
      const tokens = trimmed
        .split(/[\s,]+/)
        .filter((t) => t.length > 0);

      const nums = [];
      for (let i = 0; i < tokens.length; i++) {
        const n = Number(tokens[i]);
        if (isNaN(n) || !isFinite(n)) {
          return {
            valid: false,
            array: [],
            error: `"${tokens[i]}" is not a valid number.`,
          };
        }
        if (n < 0) {
          return {
            valid: false,
            array: [],
            error: 'Negative numbers are not allowed.',
          };
        }
        if (n > 999) {
          return {
            valid: false,
            array: [],
            error: 'Values must be 999 or less.',
          };
        }
        if (!Number.isInteger(n)) {
          return {
            valid: false,
            array: [],
            error: 'Only whole numbers are allowed.',
          };
        }
        nums.push(n);
      }

      if (nums.length < 2) {
        return {
          valid: false,
          array: [],
          error: 'Please enter at least 2 numbers.',
        };
      }

      if (nums.length > 200) {
        return {
          valid: false,
          array: [],
          error: 'Maximum array size is 200 elements.',
        };
      }

      return { valid: true, array: nums, error: '' };
    }

    /* ---- Random generation ---- */

    /**
     * Generate a random array of the given size.
     * Values range from 5 to 100.
     *
     * @param {number} size
     * @returns {number[]}
     */
    generateRandom(size) {
      const s = Math.max(2, Math.min(200, size || 20));
      const arr = [];
      for (let i = 0; i < s; i++) {
        arr.push(Math.floor(Math.random() * 96) + 5); // 5–100
      }
      return arr;
    }

    /* ---- Presets ---- */

    /**
     * Return the array for the given preset key.
     * @param {string} presetKey
     * @returns {number[]|null}
     */
    getPreset(presetKey) {
      if (presetKey === 'random50') return this.generateRandom(50);
      if (presetKey === 'large') return this.generateRandom(100);
      if (this.presets[presetKey]) return [...this.presets[presetKey]];
      return null;
    }

    /* ---- History management ---- */

    /**
     * Add an array to the history ring-buffer.
     * Newest entries come first; max 5 kept.
     * @param {number[]} array
     */
    addToHistory(array) {
      if (!array || array.length === 0) return;
      const entry = array.join(',');

      // Remove duplicate if exists
      this.history = this.history.filter((h) => h !== entry);

      // Prepend newest
      this.history.unshift(entry);

      // Cap at MAX_HISTORY
      if (this.history.length > MAX_HISTORY) {
        this.history = this.history.slice(0, MAX_HISTORY);
      }

      this.saveHistory();
    }

    /**
     * Load history from localStorage.
     * @returns {string[]}
     */
    loadHistory() {
      try {
        const raw = localStorage.getItem(HISTORY_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed.slice(0, MAX_HISTORY);
        }
      } catch (_) {
        // Corrupted data – ignore
      }
      return [];
    }

    /** Persist history to localStorage. */
    saveHistory() {
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(this.history));
      } catch (_) {
        // Storage full or unavailable – fail silently
      }
    }

    /**
     * Render history chips into the #history-chips container.
     * Shows #history-section if any history exists.
     *
     * @param {function} onSelect  – callback receiving the selected array
     */
    renderHistory(onSelect) {
      const chipsEl = document.getElementById('history-chips');
      const sectionEl = document.getElementById('history-section');
      if (!chipsEl) return;

      chipsEl.innerHTML = '';

      if (this.history.length === 0) {
        if (sectionEl) sectionEl.classList.add('hidden');
        return;
      }

      if (sectionEl) sectionEl.classList.remove('hidden');

      this.history.forEach((entry) => {
        const chip = document.createElement('button');
        chip.className = 'history-chip';
        chip.type = 'button';

        // Truncate display text
        const display =
          entry.length > 30 ? entry.substring(0, 27) + '…' : entry;
        chip.textContent = display;
        chip.title = entry;

        chip.addEventListener('click', () => {
          const arr = entry.split(',').map(Number);
          if (typeof onSelect === 'function') onSelect(arr);
        });

        chipsEl.appendChild(chip);
      });
    }
  }

  // Expose globally
  window.InputManager = InputManager;

  /* ----------------------------------------------------------------
     Toast notifications
     ---------------------------------------------------------------- */

  /**
   * Show a toast notification.
   * @param {string} message
   * @param {'info'|'success'|'error'|'warning'} type
   */
  window.showToast = function showToast(message, type) {
    type = type || 'info';

    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast ' + type;

    const iconMap = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ',
    };
    const icon = iconMap[type] || iconMap.info;

    toast.innerHTML =
      '<span class="toast-icon">' + icon + '</span>' +
      '<span class="toast-message">' + escapeHTML(message) + '</span>';

    container.appendChild(toast);

    // Auto-dismiss after 3 s
    const dismissTimer = setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => {
        if (toast.parentNode) toast.remove();
      }, 300);
    }, 3000);

    // Allow manual dismiss on click
    toast.addEventListener('click', () => {
      clearTimeout(dismissTimer);
      toast.classList.add('removing');
      setTimeout(() => {
        if (toast.parentNode) toast.remove();
      }, 300);
    });
  };

  /**
   * Simple HTML entity escaper to prevent injection in toast messages.
   * @param {string} str
   * @returns {string}
   */
  function escapeHTML(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }
})();
