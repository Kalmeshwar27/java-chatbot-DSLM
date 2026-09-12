# Java Multithreading and Concurrency

Multithreading allows a Java program to execute multiple parts (threads) concurrently, improving performance for tasks that can run in parallel or that involve waiting (like I/O).

## Creating Threads
There are two primary ways to create a thread in Java:
1. **Extending the Thread class** and overriding its run() method, then calling start() on an instance.
2. **Implementing the Runnable interface**, defining the run() method, and passing an instance to a Thread object's constructor, then calling start().

Implementing Runnable is generally preferred over extending Thread, because Java doesn't support multiple inheritance of classes, so extending Thread uses up the one class a Java class can extend, while implementing Runnable leaves that option open and separates the task logic from the threading mechanism.

## start() vs run()
Calling start() creates a new thread of execution and eventually calls run() on that new thread. Calling run() directly just executes the method like a normal function call on the current thread, with no new thread created. This is a common interview trap.

## Thread Lifecycle
A thread moves through several states: New (created but not started), Runnable (eligible to run, waiting for CPU time), Blocked/Waiting (waiting for a monitor lock or another thread's action), Timed Waiting (waiting for a specified period), and Terminated (finished execution).

## Synchronization
When multiple threads access shared mutable data, race conditions can occur. Java provides the `synchronized` keyword to ensure only one thread can execute a block of code or method at a time for a given object lock (monitor). Synchronized methods lock on the instance (`this`) by default, or the Class object for static synchronized methods. Overuse of synchronization can lead to reduced performance or deadlocks.

## Deadlock
A deadlock occurs when two or more threads are blocked forever, each waiting for a resource held by the other. Classic deadlock example: Thread A holds Lock 1 and waits for Lock 2, while Thread B holds Lock 2 and waits for Lock 1. Avoiding deadlock typically involves acquiring locks in a consistent global order, using timeouts, or using higher-level concurrency utilities that avoid manual lock management.

## java.util.concurrent Package
Java provides a rich set of concurrency utilities beyond raw threads and synchronized blocks:
- **ExecutorService:** manages a pool of worker threads, avoiding the overhead of creating a new thread for every task. Common factory methods include Executors.newFixedThreadPool(), newCachedThreadPool(), and newSingleThreadExecutor().
- **Future and CompletableFuture:** represent the result of an asynchronous computation, allowing you to check completion status, retrieve results, or chain further asynchronous operations.
- **ConcurrentHashMap:** a thread-safe alternative to HashMap that allows concurrent reads and writes without locking the entire map, using finer-grained locking internally.
- **CountDownLatch and CyclicBarrier:** synchronization aids for coordinating groups of threads waiting for each other to reach a common point.
- **Atomic classes (AtomicInteger, AtomicLong, etc.):** provide lock-free, thread-safe operations on single variables using compare-and-swap (CAS) operations under the hood.

## volatile Keyword
The volatile keyword ensures that a variable's value is always read from and written to main memory, rather than a thread's local cache, guaranteeing visibility of changes across threads. However, volatile does not guarantee atomicity for compound operations (like incrementing a counter), it only guarantees visibility and ordering, not mutual exclusion.

## Common Interview Questions
- **What is the difference between process and thread?** A process is an independent execution unit with its own memory space, while a thread is a lightweight unit of execution within a process that shares the process's memory space with other threads.
- **What causes a race condition?** When two or more threads access shared mutable data concurrently, and the outcome depends on the unpredictable timing of thread execution, without proper synchronization.
- **Why is ConcurrentHashMap preferred over synchronizing a HashMap?** ConcurrentHashMap allows higher throughput because it doesn't lock the entire map for every operation, it uses segment-level or bucket-level locking (implementation varies by Java version), allowing multiple threads to read and write concurrently in most cases.
- **What is the purpose of the wait(), notify(), and notifyAll() methods?** They allow threads to communicate about the state of a shared object, wait() releases the lock and pauses the thread until notified, notify() wakes up one waiting thread, and notifyAll() wakes up all waiting threads. These methods must be called from within a synchronized block on the same object.
