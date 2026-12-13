/*
 * The study roadmap: 200 LeetCode problems grouped by pattern, in study order.
 * This file is DATA. Adding a problem here makes it show in the sidebar (with a
 * LeetCode link). Adding a module in problems/<pattern>/<slug>.js makes it animated.
 *
 * Row format: [leetcodeNumber, "Title", "E" | "M" | "H", "leetcode-slug", core?]
 * core = 1 marks the 120 must-do problems for the 8 weeks; the rest are optional stretch.
 */
window.DSA = window.DSA || {};
DSA.roadmap = {
  weeks: [
    { week: 1, title: "Foundations: arrays, two pointers, sliding window", patterns: ["arrays-hashing", "two-pointers", "sliding-window"] },
    { week: 2, title: "Prefix sums, binary search, stacks", patterns: ["prefix-sum", "binary-search", "stack"] },
    { week: 3, title: "Linked lists, intervals, heaps", patterns: ["linked-list", "intervals", "heap"] },
    { week: 4, title: "Trees and tries", patterns: ["trees", "tries"] },
    { week: 5, title: "Backtracking and graph traversal", patterns: ["backtracking", "graphs"] },
    { week: 6, title: "Topo sort, union-find, shortest paths, greedy, bits", patterns: ["topo-union-find", "advanced-graphs", "greedy", "bit-manipulation", "math-matrix"] },
    { week: 7, title: "Dynamic programming", patterns: ["dp-1d", "dp-2d"] },
    { week: 8, title: "Revision, mock interviews, system design deep dive", patterns: [] }
  ],
  patterns: [
    { id: "arrays-hashing", name: "Arrays & Hashing", blurb: "Trade memory for speed: remember what you've seen in a HashMap/HashSet so each lookup is O(1).", problems: [
      [217, "Contains Duplicate", "E", "contains-duplicate", 1],
      [242, "Valid Anagram", "E", "valid-anagram", 1],
      [1, "Two Sum", "E", "two-sum", 1],
      [49, "Group Anagrams", "M", "group-anagrams", 1],
      [347, "Top K Frequent Elements", "M", "top-k-frequent-elements", 1],
      [238, "Product of Array Except Self", "M", "product-of-array-except-self", 1],
      [36, "Valid Sudoku", "M", "valid-sudoku"],
      [128, "Longest Consecutive Sequence", "M", "longest-consecutive-sequence", 1],
      [169, "Majority Element", "E", "majority-element"],
      [380, "Insert Delete GetRandom O(1)", "M", "insert-delete-getrandom-o1"],
      [41, "First Missing Positive", "H", "first-missing-positive"],
      [205, "Isomorphic Strings", "E", "isomorphic-strings"]
    ]},
    { id: "two-pointers", name: "Two Pointers", blurb: "Two indices walk the data (from both ends, or one fast and one slow) so a nested O(n²) loop becomes one O(n) pass.", problems: [
      [125, "Valid Palindrome", "E", "valid-palindrome", 1],
      [167, "Two Sum II - Input Array Is Sorted", "M", "two-sum-ii-input-array-is-sorted", 1],
      [283, "Move Zeroes", "E", "move-zeroes", 1],
      [26, "Remove Duplicates from Sorted Array", "E", "remove-duplicates-from-sorted-array"],
      [977, "Squares of a Sorted Array", "E", "squares-of-a-sorted-array"],
      [88, "Merge Sorted Array", "E", "merge-sorted-array", 1],
      [680, "Valid Palindrome II", "E", "valid-palindrome-ii"],
      [11, "Container With Most Water", "M", "container-with-most-water", 1],
      [15, "3Sum", "M", "3sum", 1],
      [75, "Sort Colors", "M", "sort-colors", 1],
      [18, "4Sum", "M", "4sum"],
      [42, "Trapping Rain Water", "H", "trapping-rain-water", 1]
    ]},
    { id: "sliding-window", name: "Sliding Window", blurb: "Keep a window [left, right] over a contiguous range; grow the right side, shrink the left side when the window breaks a rule.", problems: [
      [121, "Best Time to Buy and Sell Stock", "E", "best-time-to-buy-and-sell-stock", 1],
      [643, "Maximum Average Subarray I", "E", "maximum-average-subarray-i"],
      [3, "Longest Substring Without Repeating Characters", "M", "longest-substring-without-repeating-characters", 1],
      [424, "Longest Repeating Character Replacement", "M", "longest-repeating-character-replacement", 1],
      [567, "Permutation in String", "M", "permutation-in-string", 1],
      [438, "Find All Anagrams in a String", "M", "find-all-anagrams-in-a-string"],
      [209, "Minimum Size Subarray Sum", "M", "minimum-size-subarray-sum", 1],
      [1004, "Max Consecutive Ones III", "M", "max-consecutive-ones-iii"],
      [904, "Fruit Into Baskets", "M", "fruit-into-baskets"],
      [76, "Minimum Window Substring", "H", "minimum-window-substring", 1],
      [239, "Sliding Window Maximum", "H", "sliding-window-maximum", 1],
      [992, "Subarrays with K Different Integers", "H", "subarrays-with-k-different-integers"]
    ]},
    { id: "prefix-sum", name: "Prefix Sum", blurb: "Precompute running totals so any range sum is one subtraction; pair it with a HashMap to count subarrays.", problems: [
      [303, "Range Sum Query - Immutable", "E", "range-sum-query-immutable", 1],
      [724, "Find Pivot Index", "E", "find-pivot-index", 1],
      [560, "Subarray Sum Equals K", "M", "subarray-sum-equals-k", 1],
      [523, "Continuous Subarray Sum", "M", "continuous-subarray-sum"],
      [974, "Subarray Sums Divisible by K", "M", "subarray-sums-divisible-by-k"],
      [525, "Contiguous Array", "M", "contiguous-array", 1],
      [1248, "Count Number of Nice Subarrays", "M", "count-number-of-nice-subarrays"],
      [304, "Range Sum Query 2D - Immutable", "M", "range-sum-query-2d-immutable"]
    ]},
    { id: "binary-search", name: "Binary Search", blurb: "Halve the search space each step. Works on sorted data and on any monotonic yes/no question (\"binary search on the answer\").", problems: [
      [704, "Binary Search", "E", "binary-search", 1],
      [35, "Search Insert Position", "E", "search-insert-position", 1],
      [74, "Search a 2D Matrix", "M", "search-a-2d-matrix", 1],
      [34, "Find First and Last Position of Element in Sorted Array", "M", "find-first-and-last-position-of-element-in-sorted-array", 1],
      [153, "Find Minimum in Rotated Sorted Array", "M", "find-minimum-in-rotated-sorted-array", 1],
      [33, "Search in Rotated Sorted Array", "M", "search-in-rotated-sorted-array", 1],
      [162, "Find Peak Element", "M", "find-peak-element"],
      [540, "Single Element in a Sorted Array", "M", "single-element-in-a-sorted-array"],
      [875, "Koko Eating Bananas", "M", "koko-eating-bananas", 1],
      [1011, "Capacity To Ship Packages Within D Days", "M", "capacity-to-ship-packages-within-d-days", 1],
      [981, "Time Based Key-Value Store", "M", "time-based-key-value-store"],
      [410, "Split Array Largest Sum", "H", "split-array-largest-sum"],
      [4, "Median of Two Sorted Arrays", "H", "median-of-two-sorted-arrays"]
    ]},
    { id: "stack", name: "Stack & Monotonic Stack", blurb: "LIFO for matching/nesting problems; a monotonic stack finds the next greater/smaller element for every index in O(n).", problems: [
      [20, "Valid Parentheses", "E", "valid-parentheses", 1],
      [155, "Min Stack", "M", "min-stack", 1],
      [150, "Evaluate Reverse Polish Notation", "M", "evaluate-reverse-polish-notation", 1],
      [394, "Decode String", "M", "decode-string", 1],
      [735, "Asteroid Collision", "M", "asteroid-collision"],
      [496, "Next Greater Element I", "E", "next-greater-element-i"],
      [739, "Daily Temperatures", "M", "daily-temperatures", 1],
      [503, "Next Greater Element II", "M", "next-greater-element-ii"],
      [901, "Online Stock Span", "M", "online-stock-span"],
      [402, "Remove K Digits", "M", "remove-k-digits"],
      [853, "Car Fleet", "M", "car-fleet", 1],
      [84, "Largest Rectangle in Histogram", "H", "largest-rectangle-in-histogram", 1]
    ]},
    { id: "linked-list", name: "Linked List", blurb: "Pointer rewiring, dummy heads, and fast/slow pointers for middles and cycles.", problems: [
      [206, "Reverse Linked List", "E", "reverse-linked-list", 1],
      [21, "Merge Two Sorted Lists", "E", "merge-two-sorted-lists", 1],
      [876, "Middle of the Linked List", "E", "middle-of-the-linked-list", 1],
      [141, "Linked List Cycle", "E", "linked-list-cycle", 1],
      [19, "Remove Nth Node From End of List", "M", "remove-nth-node-from-end-of-list", 1],
      [143, "Reorder List", "M", "reorder-list", 1],
      [2, "Add Two Numbers", "M", "add-two-numbers", 1],
      [138, "Copy List with Random Pointer", "M", "copy-list-with-random-pointer"],
      [142, "Linked List Cycle II", "M", "linked-list-cycle-ii"],
      [287, "Find the Duplicate Number", "M", "find-the-duplicate-number"],
      [146, "LRU Cache", "M", "lru-cache", 1],
      [25, "Reverse Nodes in k-Group", "H", "reverse-nodes-in-k-group"]
    ]},
    { id: "intervals", name: "Intervals", blurb: "Sort by start (or end), then sweep once, merging or counting overlaps.", problems: [
      [56, "Merge Intervals", "M", "merge-intervals", 1],
      [57, "Insert Interval", "M", "insert-interval", 1],
      [435, "Non-overlapping Intervals", "M", "non-overlapping-intervals", 1],
      [452, "Minimum Number of Arrows to Burst Balloons", "M", "minimum-number-of-arrows-to-burst-balloons"],
      [986, "Interval List Intersections", "M", "interval-list-intersections", 1],
      [729, "My Calendar I", "M", "my-calendar-i"],
      [1094, "Car Pooling", "M", "car-pooling"],
      [1851, "Minimum Interval to Include Each Query", "H", "minimum-interval-to-include-each-query"]
    ]},
    { id: "heap", name: "Heap / Priority Queue", blurb: "Keep the best K things, or always process the smallest/largest next, in O(log n) per operation.", problems: [
      [703, "Kth Largest Element in a Stream", "E", "kth-largest-element-in-a-stream", 1],
      [1046, "Last Stone Weight", "E", "last-stone-weight"],
      [973, "K Closest Points to Origin", "M", "k-closest-points-to-origin", 1],
      [215, "Kth Largest Element in an Array", "M", "kth-largest-element-in-an-array", 1],
      [621, "Task Scheduler", "M", "task-scheduler", 1],
      [355, "Design Twitter", "M", "design-twitter"],
      [23, "Merge k Sorted Lists", "H", "merge-k-sorted-lists", 1],
      [295, "Find Median from Data Stream", "H", "find-median-from-data-stream", 1]
    ]},
    { id: "trees", name: "Trees (DFS / BFS / BST)", blurb: "Recursion that trusts the subtrees, level-order BFS with a queue, and BST ordering.", problems: [
      [104, "Maximum Depth of Binary Tree", "E", "maximum-depth-of-binary-tree", 1],
      [226, "Invert Binary Tree", "E", "invert-binary-tree", 1],
      [100, "Same Tree", "E", "same-tree", 1],
      [112, "Path Sum", "E", "path-sum"],
      [543, "Diameter of Binary Tree", "E", "diameter-of-binary-tree", 1],
      [110, "Balanced Binary Tree", "E", "balanced-binary-tree", 1],
      [572, "Subtree of Another Tree", "E", "subtree-of-another-tree", 1],
      [102, "Binary Tree Level Order Traversal", "M", "binary-tree-level-order-traversal", 1],
      [199, "Binary Tree Right Side View", "M", "binary-tree-right-side-view", 1],
      [103, "Binary Tree Zigzag Level Order Traversal", "M", "binary-tree-zigzag-level-order-traversal"],
      [662, "Maximum Width of Binary Tree", "M", "maximum-width-of-binary-tree"],
      [1448, "Count Good Nodes in Binary Tree", "M", "count-good-nodes-in-binary-tree", 1],
      [98, "Validate Binary Search Tree", "M", "validate-binary-search-tree", 1],
      [230, "Kth Smallest Element in a BST", "M", "kth-smallest-element-in-a-bst", 1],
      [235, "Lowest Common Ancestor of a Binary Search Tree", "M", "lowest-common-ancestor-of-a-binary-search-tree"],
      [236, "Lowest Common Ancestor of a Binary Tree", "M", "lowest-common-ancestor-of-a-binary-tree", 1],
      [105, "Construct Binary Tree from Preorder and Inorder Traversal", "M", "construct-binary-tree-from-preorder-and-inorder-traversal", 1],
      [437, "Path Sum III", "M", "path-sum-iii"],
      [124, "Binary Tree Maximum Path Sum", "H", "binary-tree-maximum-path-sum"],
      [297, "Serialize and Deserialize Binary Tree", "H", "serialize-and-deserialize-binary-tree"]
    ]},
    { id: "tries", name: "Tries", blurb: "A tree of characters for fast prefix lookups.", problems: [
      [208, "Implement Trie (Prefix Tree)", "M", "implement-trie-prefix-tree", 1],
      [211, "Design Add and Search Words Data Structure", "M", "design-add-and-search-words-data-structure", 1],
      [1268, "Search Suggestions System", "M", "search-suggestions-system"],
      [212, "Word Search II", "H", "word-search-ii"]
    ]},
    { id: "backtracking", name: "Backtracking", blurb: "Build a candidate step by step, recurse, then undo the choice. Choose, explore, un-choose.", problems: [
      [78, "Subsets", "M", "subsets", 1],
      [90, "Subsets II", "M", "subsets-ii", 1],
      [46, "Permutations", "M", "permutations", 1],
      [77, "Combinations", "M", "combinations"],
      [39, "Combination Sum", "M", "combination-sum", 1],
      [40, "Combination Sum II", "M", "combination-sum-ii", 1],
      [22, "Generate Parentheses", "M", "generate-parentheses", 1],
      [17, "Letter Combinations of a Phone Number", "M", "letter-combinations-of-a-phone-number"],
      [79, "Word Search", "M", "word-search", 1],
      [131, "Palindrome Partitioning", "M", "palindrome-partitioning"],
      [51, "N-Queens", "H", "n-queens"],
      [37, "Sudoku Solver", "H", "sudoku-solver"]
    ]},
    { id: "graphs", name: "Graphs: BFS & DFS", blurb: "Grids and adjacency lists. DFS to explore/flood, BFS for shortest path in unweighted graphs, multi-source BFS for spreading.", problems: [
      [733, "Flood Fill", "E", "flood-fill"],
      [200, "Number of Islands", "M", "number-of-islands", 1],
      [695, "Max Area of Island", "M", "max-area-of-island", 1],
      [133, "Clone Graph", "M", "clone-graph", 1],
      [841, "Keys and Rooms", "M", "keys-and-rooms"],
      [994, "Rotting Oranges", "M", "rotting-oranges", 1],
      [542, "01 Matrix", "M", "01-matrix"],
      [1091, "Shortest Path in Binary Matrix", "M", "shortest-path-in-binary-matrix"],
      [417, "Pacific Atlantic Water Flow", "M", "pacific-atlantic-water-flow", 1],
      [130, "Surrounded Regions", "M", "surrounded-regions", 1],
      [785, "Is Graph Bipartite?", "M", "is-graph-bipartite", 1],
      [127, "Word Ladder", "H", "word-ladder", 1],
      [329, "Longest Increasing Path in a Matrix", "H", "longest-increasing-path-in-a-matrix"]
    ]},
    { id: "topo-union-find", name: "Topological Sort & Union-Find", blurb: "Order tasks with dependencies (Kahn's BFS) and group connected things (disjoint set union).", problems: [
      [207, "Course Schedule", "M", "course-schedule", 1],
      [210, "Course Schedule II", "M", "course-schedule-ii", 1],
      [547, "Number of Provinces", "M", "number-of-provinces", 1],
      [684, "Redundant Connection", "M", "redundant-connection", 1],
      [990, "Satisfiability of Equality Equations", "M", "satisfiability-of-equality-equations"],
      [721, "Accounts Merge", "M", "accounts-merge"]
    ]},
    { id: "advanced-graphs", name: "Shortest Paths & MST", blurb: "Dijkstra for weighted shortest paths, Bellman-Ford for limited hops, Prim/Kruskal for minimum spanning trees.", problems: [
      [743, "Network Delay Time", "M", "network-delay-time", 1],
      [1631, "Path With Minimum Effort", "M", "path-with-minimum-effort"],
      [787, "Cheapest Flights Within K Stops", "M", "cheapest-flights-within-k-stops"],
      [1584, "Min Cost to Connect All Points", "M", "min-cost-to-connect-all-points", 1],
      [778, "Swim in Rising Water", "H", "swim-in-rising-water"]
    ]},
    { id: "greedy", name: "Greedy", blurb: "Make the locally best choice and prove it never hurts. Often: sort first, or track a running best.", problems: [
      [122, "Best Time to Buy and Sell Stock II", "M", "best-time-to-buy-and-sell-stock-ii"],
      [55, "Jump Game", "M", "jump-game", 1],
      [45, "Jump Game II", "M", "jump-game-ii", 1],
      [134, "Gas Station", "M", "gas-station", 1],
      [763, "Partition Labels", "M", "partition-labels", 1],
      [846, "Hand of Straights", "M", "hand-of-straights"],
      [1899, "Merge Triplets to Form Target Triplet", "M", "merge-triplets-to-form-target-triplet"],
      [678, "Valid Parenthesis String", "M", "valid-parenthesis-string"],
      [135, "Candy", "H", "candy"]
    ]},
    { id: "bit-manipulation", name: "Bit Manipulation", blurb: "XOR cancels pairs, n & (n-1) drops the lowest set bit, shifts multiply and divide by two.", problems: [
      [136, "Single Number", "E", "single-number", 1],
      [191, "Number of 1 Bits", "E", "number-of-1-bits", 1],
      [338, "Counting Bits", "E", "counting-bits"],
      [268, "Missing Number", "E", "missing-number", 1],
      [371, "Sum of Two Integers", "M", "sum-of-two-integers"]
    ]},
    { id: "math-matrix", name: "Math & Matrix", blurb: "In-place matrix tricks and fast exponentiation.", problems: [
      [202, "Happy Number", "E", "happy-number"],
      [48, "Rotate Image", "M", "rotate-image", 1],
      [54, "Spiral Matrix", "M", "spiral-matrix", 1],
      [73, "Set Matrix Zeroes", "M", "set-matrix-zeroes"],
      [50, "Pow(x, n)", "M", "powx-n"]
    ]},
    { id: "dp-1d", name: "Dynamic Programming 1-D", blurb: "Define dp[i], find how it depends on smaller i, then fill a table (or two variables) bottom-up.", problems: [
      [70, "Climbing Stairs", "E", "climbing-stairs", 1],
      [746, "Min Cost Climbing Stairs", "E", "min-cost-climbing-stairs", 1],
      [198, "House Robber", "M", "house-robber", 1],
      [213, "House Robber II", "M", "house-robber-ii", 1],
      [53, "Maximum Subarray", "M", "maximum-subarray", 1],
      [152, "Maximum Product Subarray", "M", "maximum-product-subarray", 1],
      [91, "Decode Ways", "M", "decode-ways", 1],
      [322, "Coin Change", "M", "coin-change", 1],
      [139, "Word Break", "M", "word-break", 1],
      [300, "Longest Increasing Subsequence", "M", "longest-increasing-subsequence", 1],
      [416, "Partition Equal Subset Sum", "M", "partition-equal-subset-sum"],
      [5, "Longest Palindromic Substring", "M", "longest-palindromic-substring"],
      [647, "Palindromic Substrings", "M", "palindromic-substrings"]
    ]},
    { id: "dp-2d", name: "Dynamic Programming 2-D", blurb: "Grids, two strings, or item-by-capacity knapsack tables: dp[i][j] built from its neighbours.", problems: [
      [62, "Unique Paths", "M", "unique-paths", 1],
      [63, "Unique Paths II", "M", "unique-paths-ii"],
      [64, "Minimum Path Sum", "M", "minimum-path-sum", 1],
      [221, "Maximal Square", "M", "maximal-square"],
      [1143, "Longest Common Subsequence", "M", "longest-common-subsequence", 1],
      [72, "Edit Distance", "M", "edit-distance", 1],
      [97, "Interleaving String", "M", "interleaving-string"],
      [518, "Coin Change II", "M", "coin-change-ii", 1],
      [494, "Target Sum", "M", "target-sum", 1],
      [309, "Best Time to Buy and Sell Stock with Cooldown", "M", "best-time-to-buy-and-sell-stock-with-cooldown"],
      [312, "Burst Balloons", "H", "burst-balloons"]
    ]}
  ]
};
