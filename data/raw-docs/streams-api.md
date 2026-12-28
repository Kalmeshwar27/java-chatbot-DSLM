# Java Streams API

The `java.util.stream` API introduced in Java 8 provides a declarative, functional pipeline for processing sequences of elements from collections, arrays, or I/O channels without mutating the underlying source.

## Stream Pipeline Stages
A stream pipeline has three parts:
1. **Source:** e.g., `list.stream()`, `Arrays.stream(arr)`, `Stream.of(...)`, `Files.lines(path)`.
2. **Intermediate operations (lazy):** return a new `Stream` and do not execute until a terminal operation runs. Examples: `filter`, `map`, `flatMap`, `distinct`, `sorted`, `limit`, `skip`, `peek`.
3. **Terminal operation (eager):** triggers execution and produces a result or side effect, consuming the stream. Examples: `collect`, `toList`, `forEach`, `reduce`, `count`, `findFirst`, `anyMatch`, `allMatch`, `min`, `max`.

A stream can only be consumed once. Calling a second terminal operation on the same stream throws `IllegalStateException`.

## `map` vs `flatMap`
- **`map`** applies a one-to-one function to each element, transforming `Stream<T>` into `Stream<R>`.
- **`flatMap`** applies a one-to-many function returning a `Stream<R>` per element and flattens all inner streams into a single `Stream<R>`. Use it to process nested structures like `List<List<String>>` or `Optional<Optional<T>>`.

## Common Collectors
`Collectors` provides ready-made mutable reductions:
- `Collectors.toList()`, `Collectors.toSet()`, `Collectors.toUnmodifiableList()` (or Java 16+ `stream.toList()`).
- `Collectors.toMap(keyFn, valFn, mergeFn)`: always supply a merge function when duplicate keys are possible, otherwise it throws `IllegalStateException`.
- `Collectors.groupingBy(classifier, downstream)`: groups elements into a `Map<K, List<T>>`, or computes aggregates with downstream collectors like `counting()`, `summingInt()`, or `mapping()`.
- `Collectors.partitioningBy(predicate)`: splits elements into a `Map<Boolean, List<T>>`.
- `Collectors.joining(delimiter, prefix, suffix)`: concatenates strings cleanly.

## Stateful vs Stateless and Short-Circuiting
Stateless intermediate operations (`map`, `filter`) process each element independently. Stateful operations (`sorted`, `distinct`, `limit`) may need to buffer elements across the stream. Short-circuiting operations (`findFirst`, `findAny`, `anyMatch`, `limit`) stop processing as soon as the answer is determined, even on infinite streams.

## Parallel Streams
`parallelStream()` splits work across the common `ForkJoinPool`. It is only beneficial when the dataset is large, operations are CPU-intensive and independent, and the data source splits efficiently (like `ArrayList` or arrays rather than `LinkedList`). Never mutate shared non-thread-safe state inside a parallel stream, and avoid blocking I/O because it starves the shared `ForkJoinPool`.

## Common Interview Questions
- **What is lazy evaluation in Java Streams?** Intermediate operations like `filter` and `map` are recorded as pipeline steps and do not execute when called. Elements flow through the pipeline only when a terminal operation runs, allowing fusion and short-circuiting so unnecessary work is skipped.
- **What is the difference between `map()` and `flatMap()`?** `map()` transforms each element into exactly one output element (`T -> R`), which can yield nested streams like `Stream<List<String>>`. `flatMap()` maps each element to a stream (`T -> Stream<R>`) and flattens the resulting streams into a single flat `Stream<R>`.
- **Why is `Collectors.toMap()` dangerous without a merge function?** If two elements produce the same key, `toMap(k, v)` throws `IllegalStateException: Duplicate key`. Also, `toMap()` throws `NullPointerException` if any mapped value is `null`. Provide a merge function `(oldVal, newVal) -> newVal` to resolve conflicts safely.
- **How is `findFirst()` different from `findAny()`?** `findFirst()` always returns the first element according to encounter order. `findAny()` may return any matching element, which allows better performance in parallel streams where ordering does not matter.
- **When should you avoid parallel streams?** Avoid them for small collections (splitting overhead outweighs gains), I/O-bound tasks (blocks the global `ForkJoinPool`), order-sensitive operations on poorly splittable sources like `LinkedList`, and any logic that mutates shared state.
- **How do you group objects and count per category using Streams?** Use `items.stream().collect(Collectors.groupingBy(Item::getCategory, Collectors.counting()))`, which produces a `Map<String, Long>`.
