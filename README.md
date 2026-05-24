SortViz is a modern, interactive web application that helps users understand how sorting algorithms work through real-time animated visualization.
Built entirely using HTML, CSS, and Vanilla JavaScript, the project combines educational value with a premium glassmorphism-inspired user interface.

The application allows users to visualize and compare multiple sorting algorithms step-by-step while tracking performance metrics such as comparisons, swaps, and execution time.

✨ Features
🔢 Multiple Sorting Algorithms

Visualize and understand the behavior of 9 popular sorting algorithms:

Bubble Sort
Selection Sort
Insertion Sort
Merge Sort
Quick Sort
Heap Sort
Radix Sort
Counting Sort
Bucket Sort
🎮 Interactive Visualization Controls
▶️ Start Visualization
⏸️ Pause Execution
⏭️ Step Forward
🔄 Reset Array
⚡ Adjustable Animation Speed
📏 Adjustable Array Size
🧠 Educational Learning Panel

Each algorithm includes detailed educational information:

Algorithm description
Best, Average & Worst Time Complexity
Space Complexity
Stability Information
Cleanly formatted pseudocode

Perfect for students learning Data Structures & Algorithms (DSA).

⚖️ Compare Mode

Compare two sorting algorithms side-by-side on the exact same dataset.

Features include:

Independent visualizers
Real-time performance comparison
Live operation counters
Execution time tracking

This helps users clearly understand algorithm efficiency differences.

✍️ Custom Array Input

Users can manually enter their own arrays using comma-separated values.

Example:

5,2,9,1,7,3

Useful for:

Testing edge cases
Understanding algorithm behavior
Practicing DSA concepts
📚 Presets & History

Quickly load predefined datasets such as:

Nearly Sorted
Reverse Sorted
Few Unique Values
Random Arrays

The application also stores recent custom inputs using localStorage.

🎨 Modern Glassmorphism UI

Designed with a sleek modern interface featuring:

Glassmorphism Cards
Animated Background Orbs
Smooth Transitions
Responsive Layout
Toast Notifications
Hover Effects & Micro-interactions
🚀 Live Demo
(comming soon.....)

🛠️ Tech Stack
Technology	Purpose
HTML5	Structure
CSS3	Styling & Animations
Vanilla JavaScript	Logic & Visualization
LocalStorage	Saving History
📂 Project Structure
sortviz/
│
├── index.html
│
├── css/
│   └── styles.css
│
├── js/
│   ├── algorithms.js
│   ├── visualizer.js
│   ├── compare.js
│   ├── input.js
│   ├── education.js
│   └── app.js
│
└── assets/
🧩 File Overview
📄 index.html

Main layout and application structure.

🎨 css/styles.css

Contains:

Design system
Glassmorphism styling
Animations
Responsive layout
⚙️ js/algorithms.js

Implements all sorting algorithms using JavaScript Generators (function*) to yield step-by-step operations.

📊 js/visualizer.js

Handles:

DOM rendering
Bar animations
Visual state updates
⚖️ js/compare.js

Manages dual visualizer instances for compare mode.

🧾 js/input.js

Handles:

User input validation
Random array generation
Presets
History storage
📘 js/education.js

Stores educational metadata including:

Complexity analysis
Descriptions
Pseudocode
🚀 js/app.js

Main controller connecting UI interactions with application logic.

▶️ Getting Started
Prerequisites

All you need is a modern browser:

Google Chrome
Firefox
Microsoft Edge
Safari
Installation
1️⃣ Open the Project

Simply open:

index.html

in your browser.

No installations, dependencies, or build tools required.


If you found this project useful:

⭐ Star the repository
🍴 Fork the project
🧠 Share it with others learning DSA

👨‍💻 Author

Developed by Sudhevan Y
