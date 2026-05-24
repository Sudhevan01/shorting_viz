========================================================
CUSTOM INPUT ARRAY FEATURE
========================================================

Allow users to manually enter custom sorting elements.

Requirements:
- Add an input box where users can type numbers separated by commas
- Example input:
  5,2,9,1,7,3

- Validate the input properly
- Show error message for invalid values
- Accept only numeric values
- Remove extra spaces automatically

Add a button:
“Load Custom Array”

When clicked:
- Convert input into array
- Generate bars based on input values
- Update visualization instantly

If the input is empty:
- Generate random array automatically

Add placeholder text:
“Enter numbers separated by commas”

========================================================
ALGORITHM SELECTION FEATURE
========================================================

Allow users to choose which sorting algorithm to visualize.

Requirements:
- Add algorithm selection dropdown menu
- User can select one algorithm at a time
- In compare mode allow selecting two different algorithms

Dropdown options:
1. Bubble Sort
2. Selection Sort
3. Merge Sort
4. Quick Sort
5. Radix Sort
6. Heap sort
7. Insertion sort
8. Counting sort
9. Bucket sort

When algorithm changes:
- Update educational panel dynamically
- Update complexity information
- Update pseudocode viewer
- Update visualization title

========================================================
INPUT PANEL DESIGN
========================================================

Create a dedicated input section above the visualization area.

Include:
- Custom Array Input Field
- Load Array Button
- Random Array Button
- Algorithm Selection Dropdown

Design Requirements:
- Modern glassmorphism card
- Responsive layout
- Smooth hover animations
- Neon focus effects

========================================================
INPUT VALIDATION RULES
========================================================

Validate:
- Empty values
- Non-numeric characters
- Extremely large numbers
- Duplicate commas

Example invalid input:
1,,5,a,9

Show animated error notification:
“Invalid Input! Please enter numbers only.”

========================================================
CUSTOM ARRAY VISUALIZATION RULES
========================================================

After loading custom input:
- Bars should animate into view
- Heights should scale proportionally
- Large numbers should fit container properly

========================================================
COMPARE MODE INPUT RULES
========================================================

In compare mode:
- Use the SAME custom input array for both algorithms
- Allow selecting different algorithms separately
- Synchronize start time for accurate comparison

========================================================
USER EXPERIENCE ENHANCEMENTS
========================================================

Add:
- Input history
- Recently used arrays
- Preset sample arrays
- One-click random shuffle
- Auto-formatting while typing

========================================================
EXAMPLE USER FLOW
========================================================

1. User enters:
8,3,5,1,9,2

2. User selects:
Quick Sort

3. User clicks:
Start Visualization

4. Bars animate in real-time showing:
- Comparisons
- Swaps
- Pivot selection
- Sorted completion

========================================================
ADDITIONAL UI COMPONENTS
========================================================

Add:
- Placeholder animations
- Input glow effects
- Dropdown animations
- Success toast notification
- Error shake animation

========================================================
FUNCTIONAL REQUIREMENTS
========================================================

The visualization must work perfectly for:
- Random arrays
- User-entered arrays
- Small arrays
- Large arrays
- Duplicate values
- Already sorted arrays
- Reverse sorted arrays