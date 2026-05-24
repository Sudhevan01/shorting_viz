/**
 * Educational content for sorting algorithms.
 * Each entry contains a description, complexity analysis, stability info, and pseudocode.
 */
window.AlgorithmInfo = {
  bubble: {
    name: 'Bubble Sort',
    description: 'Bubble Sort repeatedly steps through the list, compares adjacent elements, and swaps them if they are in the wrong order. This process is repeated until no more swaps are needed, indicating the list is sorted. It is named for the way smaller elements "bubble" to the top of the list with each iteration.',
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: 'Yes',
    pseudocode: `procedure bubbleSort(arr):
  n = length(arr)
  for i from 0 to n - 1:
    swapped = false
    for j from 0 to n - i - 2:
      if arr[j] > arr[j + 1]:
        swap(arr[j], arr[j + 1])
        swapped = true
    if not swapped:
      break`
  },

  selection: {
    name: 'Selection Sort',
    description: 'Selection Sort divides the array into a sorted and unsorted region. It repeatedly finds the minimum element from the unsorted region and places it at the beginning of the unsorted portion. The algorithm maintains a boundary that moves one position to the right after each pass.',
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: 'No',
    pseudocode: `procedure selectionSort(arr):
  n = length(arr)
  for i from 0 to n - 1:
    minIndex = i
    for j from i + 1 to n - 1:
      if arr[j] < arr[minIndex]:
        minIndex = j
    if minIndex != i:
      swap(arr[i], arr[minIndex])`
  },

  insertion: {
    name: 'Insertion Sort',
    description: 'Insertion Sort builds the sorted array one element at a time by picking each element and inserting it into its correct position among the previously sorted elements. It shifts larger elements to the right to make room for the current element. It is efficient for small or nearly sorted datasets.',
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: 'Yes',
    pseudocode: `procedure insertionSort(arr):
  n = length(arr)
  for i from 1 to n - 1:
    key = arr[i]
    j = i - 1
    while j >= 0 and arr[j] > key:
      arr[j + 1] = arr[j]
      j = j - 1
    arr[j + 1] = key`
  },

  merge: {
    name: 'Merge Sort',
    description: 'Merge Sort is a divide-and-conquer algorithm that recursively splits the array into halves until each sub-array has one element, then merges them back together in sorted order. The merge step compares elements from both halves and writes them back in sequence. It guarantees O(n log n) performance regardless of input.',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
    stable: 'Yes',
    pseudocode: `procedure mergeSort(arr, left, right):
  if left < right:
    mid = floor((left + right) / 2)
    mergeSort(arr, left, mid)
    mergeSort(arr, mid + 1, right)
    merge(arr, left, mid, right)

procedure merge(arr, left, mid, right):
  temp = copy of arr[left..right]
  i = left, j = mid + 1, k = left
  while i <= mid and j <= right:
    if temp[i - left] <= temp[j - left]:
      arr[k] = temp[i - left]
      i = i + 1
    else:
      arr[k] = temp[j - left]
      j = j + 1
    k = k + 1
  copy remaining elements`
  },

  quick: {
    name: 'Quick Sort',
    description: 'Quick Sort is a divide-and-conquer algorithm that selects a pivot element and partitions the array so that elements smaller than the pivot are on the left and larger ones are on the right. It then recursively sorts the two partitions. Using the Lomuto partition scheme, the pivot is typically the last element of the sub-array.',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
    space: 'O(log n)',
    stable: 'No',
    pseudocode: `procedure quickSort(arr, low, high):
  if low < high:
    pivotIndex = partition(arr, low, high)
    quickSort(arr, low, pivotIndex - 1)
    quickSort(arr, pivotIndex + 1, high)

procedure partition(arr, low, high):
  pivot = arr[high]
  i = low - 1
  for j from low to high - 1:
    if arr[j] <= pivot:
      i = i + 1
      swap(arr[i], arr[j])
  swap(arr[i + 1], arr[high])
  return i + 1`
  },

  heap: {
    name: 'Heap Sort',
    description: 'Heap Sort works by first building a max-heap from the array, where the largest element is at the root. It then repeatedly extracts the maximum element from the heap, places it at the end of the array, and restores the heap property on the remaining elements. This process continues until the entire array is sorted.',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(1)',
    stable: 'No',
    pseudocode: `procedure heapSort(arr):
  n = length(arr)
  // Build max heap
  for i from floor(n/2) - 1 down to 0:
    heapify(arr, n, i)
  // Extract elements from heap
  for i from n - 1 down to 1:
    swap(arr[0], arr[i])
    heapify(arr, i, 0)

procedure heapify(arr, size, root):
  largest = root
  left = 2 * root + 1
  right = 2 * root + 2
  if left < size and arr[left] > arr[largest]:
    largest = left
  if right < size and arr[right] > arr[largest]:
    largest = right
  if largest != root:
    swap(arr[root], arr[largest])
    heapify(arr, size, largest)`
  },

  radix: {
    name: 'Radix Sort',
    description: 'Radix Sort is a non-comparative sorting algorithm that sorts numbers by processing individual digits from least significant to most significant (LSD). For each digit position, it uses a stable sorting subroutine (typically counting sort) to arrange elements. It is especially efficient when the range of digits is small relative to the number of elements.',
    best: 'O(nk)',
    average: 'O(nk)',
    worst: 'O(nk)',
    space: 'O(n + k)',
    stable: 'Yes',
    pseudocode: `procedure radixSort(arr):
  max = maximum value in arr
  exp = 1
  while max / exp >= 1:
    countingSortByDigit(arr, exp)
    exp = exp * 10

procedure countingSortByDigit(arr, exp):
  n = length(arr)
  output = new array of size n
  count = new array of size 10, initialized to 0
  for i from 0 to n - 1:
    digit = floor(arr[i] / exp) mod 10
    count[digit] = count[digit] + 1
  for i from 1 to 9:
    count[i] = count[i] + count[i - 1]
  for i from n - 1 down to 0:
    digit = floor(arr[i] / exp) mod 10
    output[count[digit] - 1] = arr[i]
    count[digit] = count[digit] - 1
  copy output back to arr`
  },

  counting: {
    name: 'Counting Sort',
    description: 'Counting Sort is a non-comparative algorithm that counts the number of occurrences of each distinct value and uses arithmetic to determine each element\'s final position. It creates a count array indexed by element values, then builds the sorted output by placing elements at their computed positions. It is highly efficient when the range of values is not significantly larger than the number of elements.',
    best: 'O(n + k)',
    average: 'O(n + k)',
    worst: 'O(n + k)',
    space: 'O(n + k)',
    stable: 'Yes',
    pseudocode: `procedure countingSort(arr):
  n = length(arr)
  max = maximum value in arr
  min = minimum value in arr
  range = max - min + 1
  count = new array of size range, initialized to 0
  output = new array of size n

  // Count occurrences
  for i from 0 to n - 1:
    count[arr[i] - min] = count[arr[i] - min] + 1

  // Compute cumulative counts
  for i from 1 to range - 1:
    count[i] = count[i] + count[i - 1]

  // Build output (traverse in reverse for stability)
  for i from n - 1 down to 0:
    output[count[arr[i] - min] - 1] = arr[i]
    count[arr[i] - min] = count[arr[i] - min] - 1

  // Copy output back to arr
  copy output to arr`
  },

  bucket: {
    name: 'Bucket Sort',
    description: 'Bucket Sort distributes elements into a finite number of buckets based on their value range, sorts each bucket individually using a simple algorithm like insertion sort, and then concatenates the buckets to produce the sorted result. It performs well when input is uniformly distributed across the range and the number of buckets is proportional to the input size.',
    best: 'O(n + k)',
    average: 'O(n + k)',
    worst: 'O(n²)',
    space: 'O(n + k)',
    stable: 'Yes',
    pseudocode: `procedure bucketSort(arr):
  n = length(arr)
  if n <= 1: return
  min = minimum value in arr
  max = maximum value in arr
  bucketCount = n
  buckets = new array of bucketCount empty lists

  // Distribute elements into buckets
  for i from 0 to n - 1:
    index = floor((arr[i] - min) / (max - min + 1) * bucketCount)
    buckets[index].append(arr[i])

  // Sort each bucket (using insertion sort)
  for each bucket in buckets:
    insertionSort(bucket)

  // Concatenate buckets back into arr
  k = 0
  for each bucket in buckets:
    for each element in bucket:
      arr[k] = element
      k = k + 1`
  }
};
