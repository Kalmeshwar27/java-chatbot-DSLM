# Java 8 to 21 Modern Features

Java has evolved substantially from Java 8 through Java 21 LTS, introducing functional programming idioms, concise data modeling, pattern matching, and lightweight concurrency.

## Java 8: Lambdas, Functional Interfaces, and Optional
A **functional interface** has exactly one abstract method (annotated with `@FunctionalInterface` for compiler safety), such as `Predicate<T>`, `Function<T, R>`, `Consumer<T>`, `Supplier<T>`, and `BiFunction<T, U, R>`. Lambda expressions provide concise implementations of functional interfaces without anonymous inner class boilerplate. Method references (`Class::method`) shorten lambdas that simply delegate to an existing method.

`Optional<T>` is a container object that explicitly represents a potentially absent value, reducing `NullPointerException` risk. It is designed primarily as a method return type rather than for fields or method parameters. Use `map`, `flatMap`, `filter`, `orElse`, and `orElseGet` (prefer `orElseGet` for expensive defaults because `orElse` always evaluates its argument).

## Java 10–11: Local Variable Type Inference and HTTP Client
`var` (Java 10) enables local variable type inference inside methods while keeping Java statically typed—the compiler infers the type from the initializer. It cannot be used for fields, method parameters, return types, or uninitialized variables. Java 11 standardized `java.net.http.HttpClient`, added string helpers (`isBlank`, `strip`, `lines`, `repeat`), and introduced `var` in lambda parameters.

## Java 14–17: Switch Expressions, Records, and Sealed Classes
- **Switch expressions** return values using arrow syntax (`->`) with no fall-through and compile-time exhaustiveness checking; `yield` returns a value from a block case.
- **Text blocks** (`"""..."""`) simplify multi-line strings such as SQL, JSON, and HTML with automatic indentation stripping.
- **Records** (`record User(String name, int age) {}`) are concise, immutable data carriers. The compiler generates private final fields, a canonical constructor, accessor methods (`name()`, `age()`), `equals`, `hashCode`, and `toString`. Records are implicitly `final` and cannot extend another class, though they can implement interfaces and define compact constructors for validation.
- **Sealed classes and interfaces** (`sealed interface Shape permits Circle, Rectangle`) restrict which classes may extend or implement them. Permitted subtypes must be declared `final`, `sealed`, or `non-sealed`.

## Java 21: Pattern Matching and Virtual Threads
Pattern matching for `instanceof` and `switch` lets you test a type and bind a typed variable in one step, including guarded patterns (`when`) and record deconstruction (`case Point(int x, int y)`). Combined with sealed hierarchies, `switch` becomes exhaustive without a `default` branch.

**Virtual threads** (Project Loom, finalized in Java 21) are lightweight user-mode threads managed by the JVM rather than mapped 1:1 to OS platform threads. Creating millions of virtual threads is cheap because the JVM unmounts a virtual thread from its carrier platform thread when it blocks on I/O, making thread-per-request servers highly scalable. They are ideal for I/O-bound workloads, not CPU-bound computation.

## Common Interview Questions
- **What is the difference between `orElse()` and `orElseGet()` in Optional?** `orElse(value)` always evaluates its argument eagerly even when the `Optional` is non-empty. `orElseGet(supplier)` is lazy and only invokes the supplier when the `Optional` is empty, making it better when computing the fallback is expensive or has side effects.
- **What are Java Records and when shouldn't you use them?** Records are immutable, shallowly final data carriers with compiler-generated accessors, `equals`, `hashCode`, and `toString`. Avoid them for JPA entities (which require mutable proxies and no-arg constructors), classes needing mutable state, or hierarchies requiring inheritance.
- **How do sealed classes improve domain modeling?** They let you define a closed set of subtypes explicitly via `permits`. When paired with pattern matching in `switch`, the compiler verifies that every subtype is handled, catching missing cases at compile time instead of runtime.
- **What is the difference between platform threads and virtual threads?** Platform threads wrap OS threads, consume significant memory (~1 MB stack by default), and are limited in number. Virtual threads are lightweight JVM-managed threads that park off their carrier thread during blocking I/O, allowing massive concurrency for I/O-bound workloads with familiar blocking code.
- **Can virtual threads still cause pinning issues?** In Java 21, entering a `synchronized` block or native method while performing blocking I/O can pin the virtual thread to its carrier platform thread, reducing scalability. Prefer `ReentrantLock` for long blocking operations inside critical sections on Java 21 (later JDK releases also address `synchronized` pinning).
