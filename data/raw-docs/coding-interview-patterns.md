# Java Coding Interview Patterns

Knowing which Java data structure and algorithmic pattern fits a problem lets you move quickly from brute force to optimal O(n) or O(n log n) solutions during live coding rounds.

## Collection Time Complexity Quick Reference
- **`ArrayList`:** `get(i)` O(1), append amortized O(1), insert/remove middle O(n).
- **`LinkedList`:** insert/remove ends O(1), random access `get(i)` O(n). Poor cache locality—rarely faster than `ArrayList` or `ArrayDeque`.
- **`ArrayDeque`:** preferred implementation for stacks (`push`/`pop`) and queues (`offer`/`poll`) in O(1), without `Stack`'s synchronization overhead.
- **`HashMap` / `HashSet`:** average `get`/`put`/`contains` O(1), worst-case O(log n) in Java 8+ when buckets treeify.
- **`LinkedHashMap`:** preserves insertion order (or access order when constructed with `accessOrder = true`), ideal for LRU caches.
- **`TreeMap` / `TreeSet`:** Red-Black tree with O(log n) operations plus range queries (`floorKey`, `ceilingKey`, `subMap`).
- **`PriorityQueue`:** binary min-heap (pass `Comparator.reverseOrder()` for max-heap); `offer`/`poll` O(log n), `peek` O(1).

## Core Problem-Solving Patterns
- **HashMap Lookup / Frequency Count:** trades O(n) space to avoid O(n^2) nested loops. Classic uses: Two Sum, anagrams, first unique character, prefix-sum subarray counts (`subarraySum == k`).
- **Two Pointers:** works on sorted arrays or linked lists with O(1) extra space. Classic uses: pair sum in sorted array, container with most water, removing duplicates in-place, cycle detection (fast/slow pointers).
- **Sliding Window:** maintains a dynamic subarray/substring `[left, right]` updating state incrementally in O(n). Classic uses: longest substring without repeating characters, minimum window substring, max sum subarray of size `k`.
- **Binary Search:** halves the search space in O(log n) on sorted arrays or monotonic answer spaces (e.g., minimum capacity to ship packages). Compute midpoint safely as `left + (right - left) / 2` to prevent integer overflow.
- **Top-K Elements with Heap:** maintain a min-heap of size `k` while scanning `n` items for O(n log k) time and O(k) space—much better than sorting everything when `k << n`.
- **BFS vs DFS:** use `ArrayDeque` for BFS (shortest path in unweighted graphs, level-order tree traversal) and recursion or an explicit stack for DFS (connected components, backtracking, topological sort).

## Building an LRU Cache in Java
An LRU (Least Recently Used) cache supports O(1) `get` and `put` with eviction of the oldest unused entry. Java's `LinkedHashMap` supports this directly when constructed with `new LinkedHashMap<>(capacity, 0.75f, true)` and overriding `removeEldestEntry(Map.Entry<K, V> eldest)` to return `size() > capacity`. In interviews, also be ready to implement it manually using a `HashMap` plus a doubly linked list.

## Common Interview Questions
- **Why should you use `ArrayDeque` instead of `java.util.Stack`?** `Stack` is a legacy class extending `Vector`, so every operation is synchronized unnecessarily and its API exposes random-access list mutations. `ArrayDeque` is unsynchronized, faster, and recommended by the JDK docs for both stacks and FIFO queues.
- **How do you implement an LRU cache with O(1) `get` and `put`?** Combine a `HashMap` (key -> node) for O(1) lookup with a doubly linked list ordered by recency (move accessed nodes to the head, evict from the tail). Alternatively, use Java's `LinkedHashMap` with `accessOrder = true` and override `removeEldestEntry`.
- **How do you find the top K largest elements in a huge stream?** Maintain a **min-heap** (`PriorityQueue`) of size `K`. For each incoming value, offer it to the heap and if `heap.size() > K`, poll the smallest element. At the end, the heap holds the K largest elements in O(n log K) time and O(K) memory.
- **Why write `left + (right - left) / 2` instead of `(left + right) / 2` in binary search?** When `left` and `right` are large positive `int` values, `left + right` can overflow `Integer.MAX_VALUE` and become negative, causing `ArrayIndexOutOfBoundsException`. Subtracting first avoids overflow.
- **How do you count subarrays whose sum equals `k` when numbers can be negative?** Sliding window fails with negative numbers because shrinking the window doesn't guarantee a smaller sum. Instead, use prefix sums with a `HashMap<Integer, Integer>` tracking frequency of each prefix sum seen so far; at each index add `freq.getOrDefault(currentSum - k, 0)` to the count in O(n) time.
