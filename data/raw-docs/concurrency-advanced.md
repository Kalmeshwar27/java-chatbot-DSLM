# Advanced Java Concurrency

Beyond creating `Thread` instances and using `synchronized`, production Java systems rely on `java.util.concurrent`, the Java Memory Model (JMM), and asynchronous composition.

## Java Memory Model: Visibility, Atomicity, and Ordering
- **Visibility:** one thread's write might stay in a CPU cache unless synchronized via `volatile`, locks, or atomic classes establishing a *happens-before* relationship.
- **Atomicity:** compound actions like `count++` (read-modify-write) are not atomic even on a `volatile` field. Use `synchronized`, `Lock`, or `AtomicInteger`.
- **Ordering:** compilers and CPUs may reorder instructions without changing single-threaded semantics; `volatile` and locks insert memory barriers to prevent unsafe reordering.

## `volatile` vs `synchronized` vs `Atomic*`
- **`volatile`:** guarantees visibility and ordering for single reads/writes, with no locking. Does **not** make compound operations atomic. Best for status flags (`volatile boolean running`).
- **`synchronized`:** guarantees both mutual exclusion (atomicity) and visibility by acquiring a monitor lock. Supports wait/notify, but cannot be interrupted while waiting for lock acquisition and has no timeout.
- **`Atomic*` (`AtomicInteger`, `AtomicReference`, `LongAdder`):** lock-free thread safety using CPU Compare-And-Swap (CAS) instructions. Under high contention for counters, `LongAdder` outperforms `AtomicLong` by striping counts across cells.

## `ExecutorService` and Thread Pools
Creating raw threads per task wastes memory and risks exhausting OS resources. `ExecutorService` decouples task submission from thread management. Key pool parameters in `ThreadPoolExecutor`:
- `corePoolSize` and `maximumPoolSize`
- `keepAliveTime` for idle extra threads
- `workQueue` (e.g., bounded `ArrayBlockingQueue` to apply backpressure)
- `RejectedExecutionHandler` (`AbortPolicy`, `CallerRunsPolicy`, etc.)

Prefer explicit `ThreadPoolExecutor` configuration in production rather than `Executors.newFixedThreadPool()` or `newCachedThreadPool()`, which use unbounded queues or unbounded thread counts that can cause `OutOfMemoryError`.

## `CompletableFuture`
`CompletableFuture` represents an asynchronous computation that can be chained non-blockingly:
- `supplyAsync(fn, executor)` runs a task asynchronously (pass a custom executor for I/O work so you don't block the common `ForkJoinPool`).
- `thenApply` transforms a result; `thenCompose` flattens nested futures (`flatMap` equivalent); `thenCombine` merges two independent futures.
- `allOf` waits for all futures; `anyOf` completes when the first finishes.
- `exceptionally` / `handle` recover from errors cleanly.

## Locks, Concurrent Collections, and Synchronizers
- **`ReentrantLock`:** explicit lock offering `tryLock(timeout)`, interruptible locking, optional fairness, and multiple `Condition` objects. Always unlock in a `finally` block.
- **`ConcurrentHashMap`:** thread-safe map using fine-grained bin-level synchronization and CAS on updates (no global lock, lock-free reads). Does not allow `null` keys or values.
- **Synchronizers:** `CountDownLatch` (one-shot wait for N events), `CyclicBarrier` (reusable rendezvous for N threads), `Semaphore` (limit concurrent access to N permits).

## Deadlocks and Prevention
A deadlock occurs when threads wait cyclically for locks held by one another (mutual exclusion, hold-and-wait, no preemption, circular wait). Prevent deadlocks by acquiring locks in a consistent global order, using `tryLock` with timeouts, minimizing lock scope, and diagnosing stuck processes via thread dumps (`jstack` / `jcmd`).

## Common Interview Questions
- **Does `volatile` make `counter++` thread-safe?** No. `counter++` is a three-step read-modify-write operation. `volatile` ensures threads read the latest value, but two threads can still read the same value and overwrite each other's increment. Use `AtomicInteger.incrementAndGet()` or synchronization.
- **Why avoid `Executors.newFixedThreadPool()` in high-throughput services?** It uses an unbounded `LinkedBlockingQueue`. If task submission outpaces execution, queued tasks grow without bound and can trigger `OutOfMemoryError`. A bounded `ThreadPoolExecutor` with a rejection policy provides backpressure.
- **What is the difference between `thenApply()` and `thenCompose()` in `CompletableFuture`?** `thenApply()` takes a synchronous mapping function (`T -> U`) and wraps the result. `thenCompose()` takes an async function returning another `CompletableFuture` (`T -> CompletableFuture<U>`) and flattens it, preventing `CompletableFuture<CompletableFuture<U>>`.
- **How does `ConcurrentHashMap` achieve high concurrency?** In Java 8+, reads are mostly lock-free using `volatile` reads, while writes lock only the specific bucket head node (and use CAS when inserting into an empty bucket), allowing many threads to update different buckets concurrently.
- **What is the difference between `CountDownLatch` and `CyclicBarrier`?** `CountDownLatch` lets one or more threads wait until a counter reaches zero and cannot be reset. `CyclicBarrier` makes a fixed group of threads wait for each other at a barrier point and automatically resets for reuse across phases.
