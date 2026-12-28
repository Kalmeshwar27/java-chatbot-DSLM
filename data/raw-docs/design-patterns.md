# Design Patterns and SOLID Principles

Java interviews frequently pair object-oriented design patterns with the five SOLID principles to evaluate how candidates structure maintainable, extensible systems.

## SOLID Principles
- **S — Single Responsibility Principle (SRP):** a class should have only one reason to change, keeping cohesive responsibilities together.
- **O — Open/Closed Principle (OCP):** software entities should be open for extension (e.g., via interfaces/polymorphism) but closed for modification.
- **L — Liskov Substitution Principle (LSP):** subtypes must be substitutable for their base types without breaking correctness or surprising callers.
- **I — Interface Segregation Principle (ISP):** prefer small, focused interfaces over large "fat" interfaces so clients aren't forced to implement methods they don't use.
- **D — Dependency Inversion Principle (DIP):** high-level modules should depend on abstractions (interfaces), not concrete low-level implementations.

## Creational Patterns
- **Singleton:** ensures one instance per JVM/classloader. Thread-safe options include the **Bill Pugh static inner holder class**, **double-checked locking** with `volatile`, and the **enum singleton** (which also protects against reflection and serialization attacks).
- **Factory Method / Simple Factory:** encapsulates object creation behind a method so callers depend on interfaces rather than `new ConcreteType()`.
- **Builder:** constructs complex objects with many optional fields step by step (`User.builder().name("A").role("dev").build()`), avoiding telescoping constructors and enabling immutability.

## Structural Patterns
- **Adapter:** converts one interface into another expected by a client (e.g., `Arrays.asList()`, `InputStreamReader`).
- **Decorator:** dynamically wraps an object to add behavior without modifying its class (classic JDK example: `BufferedInputStream` wrapping `FileInputStream`).
- **Proxy:** controls access to another object—used heavily in Spring for `@Transactional`, `@Cacheable`, and AOP via JDK dynamic proxies or CGLIB.

## Behavioral Patterns
- **Strategy:** encapsulates interchangeable algorithms behind a common interface (e.g., passing different `Comparator` implementations or payment strategies).
- **Observer:** lets subscribers react automatically when a publisher's state changes (event listeners, Spring `ApplicationEvent`).
- **Template Method:** defines the skeleton of an algorithm in a base class while deferring specific steps to subclasses (`AbstractList`, Spring `JdbcTemplate`).

## Common Interview Questions
- **How do you implement a thread-safe Singleton in Java?** The cleanest approach is a single-element `enum` (safe against multithreading, serialization, and reflection). Alternatively, use double-checked locking with a `private static volatile Singleton instance;` or the lazy static inner holder class idiom, which relies on JVM class-loading guarantees.
- **What is the difference between Decorator and Proxy?** Both wrap an object implementing the same interface. Decorator is composed by the caller to add new behavior or responsibilities (like buffering a stream). Proxy usually manages access, lifecycle, security, lazy loading, or cross-cutting concerns (like transactions) on behalf of the target object.
- **How does Spring use the Proxy pattern for `@Transactional`?** Spring creates a proxy wrapper around the bean that starts a transaction before invoking the target method and commits or rolls back afterward. A classic pitfall is **self-invocation**: calling a `@Transactional` method from another method inside the same class (`this.foo()`) bypasses the proxy so the transaction advice never runs.
- **Explain Dependency Inversion vs Dependency Injection.** Dependency Inversion (DIP) is a design principle stating high-level code should depend on abstractions rather than concrete classes. Dependency Injection (DI) is a technique/pattern (used by Spring) that supplies those concrete dependencies from outside at runtime.
- **Give an example of Strategy pattern in the Java standard library.** `Collections.sort(list, comparator)` accepts a `Comparator` strategy that swaps the sorting algorithm's comparison logic without modifying `sort()` or the element class.
