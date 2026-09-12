# JVM Internals and Memory Management

Understanding how the Java Virtual Machine manages memory and executes code is a common area of deeper interview questions, especially for mid-level and senior roles.

## JVM Architecture Overview
The JVM consists of several major components:
- **Class Loader Subsystem:** loads, links, and initializes class files into memory.
- **Runtime Data Areas:** memory regions including the Heap, Stack, Method Area, PC Registers, and Native Method Stacks.
- **Execution Engine:** includes the interpreter, Just-In-Time (JIT) compiler, and garbage collector, responsible for actually executing bytecode.

## Heap vs Stack
- **Heap:** shared across all threads, stores all objects and their instance variables. Managed by the garbage collector. Divided into generations (Young Generation, Old/Tenured Generation) for generational garbage collection.
- **Stack:** each thread has its own stack, storing method call frames, local variables, and partial results. Stack memory is automatically reclaimed when a method call completes, no garbage collection needed here. A StackOverflowError occurs when a thread's stack space is exhausted, commonly from deep or infinite recursion.

## Young Generation and Old Generation
The heap is typically divided into:
- **Young Generation:** further split into Eden space and two Survivor spaces. New objects are allocated in Eden. Minor garbage collection runs frequently here, since most objects die young (the "weak generational hypothesis").
- **Old Generation (Tenured):** objects that survive multiple garbage collection cycles in the young generation get promoted here. Major/full garbage collection runs less frequently but takes longer since the old generation is typically larger.

## Garbage Collection
Garbage collection automatically reclaims memory occupied by objects that are no longer reachable from any live thread, root reference, or static field. Common garbage collectors in modern JVMs include:
- **Serial GC:** single-threaded, best for small applications with small heaps.
- **Parallel GC:** uses multiple threads for garbage collection, focused on throughput.
- **G1 (Garbage First) GC:** the default in modern JVMs, divides the heap into regions and prioritizes collecting regions with the most garbage first, balancing throughput and pause times.
- **ZGC and Shenandoah:** low-latency collectors designed for very large heaps with minimal pause times, useful for latency-sensitive applications.

## Memory Leaks in Java
Even with automatic garbage collection, memory leaks can still occur when objects remain reachable (and therefore uncollectable) even though they are no longer needed. Common causes include:
- Static fields holding references to large objects or collections that grow unbounded.
- Unclosed resources like streams, connections, or listeners.
- Inner classes holding implicit references to their outer class instance, keeping the outer object alive longer than intended.
- Caches without eviction policies.

## JIT Compilation
The JVM initially interprets bytecode, but the Just-In-Time compiler identifies "hot" methods (frequently executed code) and compiles them directly to native machine code at runtime, significantly improving performance for long-running applications compared to pure interpretation.

## Common Interview Questions
- **What causes an OutOfMemoryError vs a StackOverflowError?** OutOfMemoryError typically occurs when the heap is full and the garbage collector cannot free enough space for a new object allocation. StackOverflowError occurs when a single thread's stack exceeds its allocated size, most commonly from excessive or infinite recursion.
- **What makes an object eligible for garbage collection?** An object becomes eligible when it is no longer reachable from any GC root, meaning there is no chain of references from active threads, static variables, or local variables leading to that object.
- **Why is the heap divided into generations?** Because empirically most objects have short lifespans (the weak generational hypothesis), so frequently collecting a small young generation is far more efficient than repeatedly scanning the entire heap, which is the design goal behind generational garbage collection.
- **What is the difference between minor GC and major/full GC?** Minor GC cleans the young generation and is fast and frequent. Major/full GC cleans the old generation (and sometimes the entire heap), is less frequent, but causes longer pause times since it processes more memory.
