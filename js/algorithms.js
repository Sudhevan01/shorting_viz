/**
 * Sorting algorithm generator functions for visualization.
 * Each function is a generator that takes an array, mutates it in-place,
 * and yields step objects: { type, indices, array, [value] }
 */
window.SortAlgorithms = {

  /**
   * Bubble Sort — Classic nested loop with early termination.
   */
  bubble: function*(arr) {
    const n = arr.length;
    for (let i = 0; i < n - 1; i++) {
      let swapped = false;
      for (let j = 0; j < n - i - 1; j++) {
        yield { type: 'compare', indices: [j, j + 1], array: [...arr] };
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          yield { type: 'swap', indices: [j, j + 1], array: [...arr] };
          swapped = true;
        }
      }
      yield { type: 'sorted', indices: [n - i - 1], array: [...arr] };
      if (!swapped) {
        // Mark all remaining elements as sorted
        for (let k = n - i - 2; k >= 0; k--) {
          yield { type: 'sorted', indices: [k], array: [...arr] };
        }
        return;
      }
    }
    yield { type: 'sorted', indices: [0], array: [...arr] };
  },

  /**
   * Selection Sort — Find min in unsorted portion, swap to front.
   */
  selection: function*(arr) {
    const n = arr.length;
    for (let i = 0; i < n; i++) {
      let minIdx = i;
      for (let j = i + 1; j < n; j++) {
        yield { type: 'compare', indices: [minIdx, j], array: [...arr] };
        if (arr[j] < arr[minIdx]) {
          minIdx = j;
        }
      }
      if (minIdx !== i) {
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        yield { type: 'swap', indices: [i, minIdx], array: [...arr] };
      }
      yield { type: 'sorted', indices: [i], array: [...arr] };
    }
  },

  /**
   * Insertion Sort — Shift elements right using overwrite.
   */
  insertion: function*(arr) {
    const n = arr.length;
    if (n > 0) {
      yield { type: 'sorted', indices: [0], array: [...arr] };
    }
    for (let i = 1; i < n; i++) {
      const key = arr[i];
      let j = i - 1;

      // Compare key with elements in the sorted portion
      while (j >= 0) {
        yield { type: 'compare', indices: [j, j + 1], array: [...arr] };
        if (arr[j] > key) {
          arr[j + 1] = arr[j];
          yield { type: 'overwrite', indices: [j + 1], value: arr[j + 1], array: [...arr] };
          j--;
        } else {
          break;
        }
      }

      arr[j + 1] = key;
      yield { type: 'overwrite', indices: [j + 1], value: key, array: [...arr] };
      yield { type: 'sorted', indices: [i], array: [...arr] };
    }
  },

  /**
   * Merge Sort — Recursive divide-and-conquer with overwrite yields.
   */
  merge: function*(arr) {
    const n = arr.length;
    if (n <= 1) {
      if (n === 1) {
        yield { type: 'sorted', indices: [0], array: [...arr] };
      }
      return;
    }

    yield* mergeSort(arr, 0, n - 1);

    // Mark all as sorted
    for (let i = 0; i < n; i++) {
      yield { type: 'sorted', indices: [i], array: [...arr] };
    }

    function* mergeSort(arr, left, right) {
      if (left >= right) return;
      const mid = Math.floor((left + right) / 2);
      yield* mergeSort(arr, left, mid);
      yield* mergeSort(arr, mid + 1, right);
      yield* mergeArrays(arr, left, mid, right);
    }

    function* mergeArrays(arr, left, mid, right) {
      const temp = arr.slice(left, right + 1);
      let i = 0;
      let j = mid - left + 1;
      let k = left;
      const len = temp.length;

      while (i <= mid - left && j < len) {
        yield { type: 'compare', indices: [left + i, left + j], array: [...arr] };
        if (temp[i] <= temp[j]) {
          arr[k] = temp[i];
          yield { type: 'overwrite', indices: [k], value: temp[i], array: [...arr] };
          i++;
        } else {
          arr[k] = temp[j];
          yield { type: 'overwrite', indices: [k], value: temp[j], array: [...arr] };
          j++;
        }
        k++;
      }

      while (i <= mid - left) {
        arr[k] = temp[i];
        yield { type: 'overwrite', indices: [k], value: temp[i], array: [...arr] };
        i++;
        k++;
      }

      while (j < len) {
        arr[k] = temp[j];
        yield { type: 'overwrite', indices: [k], value: temp[j], array: [...arr] };
        j++;
        k++;
      }
    }
  },

  /**
   * Quick Sort — Lomuto partition scheme.
   */
  quick: function*(arr) {
    const n = arr.length;
    if (n <= 1) {
      if (n === 1) {
        yield { type: 'sorted', indices: [0], array: [...arr] };
      }
      return;
    }

    yield* quickSort(arr, 0, n - 1);

    function* quickSort(arr, low, high) {
      if (low >= high) {
        if (low === high) {
          yield { type: 'sorted', indices: [low], array: [...arr] };
        }
        return;
      }

      yield { type: 'partition', indices: [low, high], array: [...arr] };

      const pivotIdx = yield* partition(arr, low, high);

      yield { type: 'sorted', indices: [pivotIdx], array: [...arr] };

      yield* quickSort(arr, low, pivotIdx - 1);
      yield* quickSort(arr, pivotIdx + 1, high);
    }

    function* partition(arr, low, high) {
      const pivot = arr[high];
      yield { type: 'pivot', indices: [high], array: [...arr] };

      let i = low - 1;
      for (let j = low; j < high; j++) {
        yield { type: 'compare', indices: [j, high], array: [...arr] };
        if (arr[j] <= pivot) {
          i++;
          if (i !== j) {
            [arr[i], arr[j]] = [arr[j], arr[i]];
            yield { type: 'swap', indices: [i, j], array: [...arr] };
          }
        }
      }

      if (i + 1 !== high) {
        [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
        yield { type: 'swap', indices: [i + 1, high], array: [...arr] };
      }

      return i + 1;
    }
  },

  /**
   * Heap Sort — Build max-heap then extract.
   */
  heap: function*(arr) {
    const n = arr.length;
    if (n <= 1) {
      if (n === 1) {
        yield { type: 'sorted', indices: [0], array: [...arr] };
      }
      return;
    }

    // Build max heap
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      yield* heapify(arr, n, i);
    }

    // Extract elements from heap one by one
    for (let i = n - 1; i > 0; i--) {
      [arr[0], arr[i]] = [arr[i], arr[0]];
      yield { type: 'swap', indices: [0, i], array: [...arr] };
      yield { type: 'sorted', indices: [i], array: [...arr] };
      yield* heapify(arr, i, 0);
    }
    yield { type: 'sorted', indices: [0], array: [...arr] };

    function* heapify(arr, size, root) {
      let largest = root;
      const left = 2 * root + 1;
      const right = 2 * root + 2;

      if (left < size) {
        yield { type: 'compare', indices: [left, largest], array: [...arr] };
        if (arr[left] > arr[largest]) {
          largest = left;
        }
      }

      if (right < size) {
        yield { type: 'compare', indices: [right, largest], array: [...arr] };
        if (arr[right] > arr[largest]) {
          largest = right;
        }
      }

      if (largest !== root) {
        [arr[root], arr[largest]] = [arr[largest], arr[root]];
        yield { type: 'swap', indices: [root, largest], array: [...arr] };
        yield* heapify(arr, size, largest);
      }
    }
  },

  /**
   * Radix Sort — LSD (Least Significant Digit) radix sort.
   */
  radix: function*(arr) {
    const n = arr.length;
    if (n <= 1) {
      if (n === 1) {
        yield { type: 'sorted', indices: [0], array: [...arr] };
      }
      return;
    }

    const max = Math.max(...arr);
    if (max === 0) {
      for (let i = 0; i < n; i++) {
        yield { type: 'sorted', indices: [i], array: [...arr] };
      }
      return;
    }

    for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
      yield* countingSortByDigit(arr, exp);
    }

    // Mark all as sorted
    for (let i = 0; i < n; i++) {
      yield { type: 'sorted', indices: [i], array: [...arr] };
    }

    function* countingSortByDigit(arr, exp) {
      const n = arr.length;
      const output = new Array(n);
      const count = new Array(10).fill(0);

      // Count occurrences of each digit
      for (let i = 0; i < n; i++) {
        const digit = Math.floor(arr[i] / exp) % 10;
        count[digit]++;
        yield { type: 'compare', indices: [i, i], array: [...arr] };
      }

      // Cumulative count
      for (let i = 1; i < 10; i++) {
        count[i] += count[i - 1];
      }

      // Build output array (traverse from right for stability)
      for (let i = n - 1; i >= 0; i--) {
        const digit = Math.floor(arr[i] / exp) % 10;
        output[count[digit] - 1] = arr[i];
        count[digit]--;
      }

      // Copy output back to arr with overwrite yields
      for (let i = 0; i < n; i++) {
        if (arr[i] !== output[i]) {
          arr[i] = output[i];
          yield { type: 'overwrite', indices: [i], value: output[i], array: [...arr] };
        }
      }
    }
  },

  /**
   * Counting Sort — Count occurrences, then place elements.
   */
  counting: function*(arr) {
    const n = arr.length;
    if (n <= 1) {
      if (n === 1) {
        yield { type: 'sorted', indices: [0], array: [...arr] };
      }
      return;
    }

    const min = Math.min(...arr);
    const max = Math.max(...arr);
    const range = max - min + 1;
    const count = new Array(range).fill(0);
    const output = new Array(n);

    // Count occurrences
    for (let i = 0; i < n; i++) {
      count[arr[i] - min]++;
      yield { type: 'compare', indices: [i, i], array: [...arr] };
    }

    // Cumulative count
    for (let i = 1; i < range; i++) {
      count[i] += count[i - 1];
    }

    // Build output array (traverse from right for stability)
    for (let i = n - 1; i >= 0; i--) {
      output[count[arr[i] - min] - 1] = arr[i];
      count[arr[i] - min]--;
    }

    // Copy output back to arr with overwrite yields
    for (let i = 0; i < n; i++) {
      arr[i] = output[i];
      yield { type: 'overwrite', indices: [i], value: output[i], array: [...arr] };
    }

    // Mark all as sorted
    for (let i = 0; i < n; i++) {
      yield { type: 'sorted', indices: [i], array: [...arr] };
    }
  },

  /**
   * Bucket Sort — Distribute into buckets, sort each, concatenate.
   */
  bucket: function*(arr) {
    const n = arr.length;
    if (n <= 1) {
      if (n === 1) {
        yield { type: 'sorted', indices: [0], array: [...arr] };
      }
      return;
    }

    const min = Math.min(...arr);
    const max = Math.max(...arr);

    // If all elements are the same
    if (min === max) {
      for (let i = 0; i < n; i++) {
        yield { type: 'sorted', indices: [i], array: [...arr] };
      }
      return;
    }

    const bucketCount = Math.max(1, n);
    const buckets = Array.from({ length: bucketCount }, () => []);
    const range = max - min + 1;

    // Distribute elements into buckets
    for (let i = 0; i < n; i++) {
      let bucketIdx = Math.floor(((arr[i] - min) / range) * bucketCount);
      if (bucketIdx >= bucketCount) bucketIdx = bucketCount - 1;
      buckets[bucketIdx].push(arr[i]);
      yield { type: 'compare', indices: [i, i], array: [...arr] };
    }

    // Sort each bucket using insertion sort
    for (let b = 0; b < bucketCount; b++) {
      const bucket = buckets[b];
      // Insertion sort on bucket
      for (let i = 1; i < bucket.length; i++) {
        const key = bucket[i];
        let j = i - 1;
        while (j >= 0 && bucket[j] > key) {
          bucket[j + 1] = bucket[j];
          j--;
        }
        bucket[j + 1] = key;
      }
    }

    // Concatenate buckets back into arr with overwrite yields
    let k = 0;
    for (let b = 0; b < bucketCount; b++) {
      for (let i = 0; i < buckets[b].length; i++) {
        arr[k] = buckets[b][i];
        yield { type: 'overwrite', indices: [k], value: buckets[b][i], array: [...arr] };
        k++;
      }
    }

    // Mark all as sorted
    for (let i = 0; i < n; i++) {
      yield { type: 'sorted', indices: [i], array: [...arr] };
    }
  }
};
