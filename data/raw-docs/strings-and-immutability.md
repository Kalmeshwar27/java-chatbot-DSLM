# Strings and Immutability in Java

`String` is one of the most heavily used and frequently interviewed types in Java. Understanding its memory model, pooling, and immutability explains both performance and security characteristics.

## Why `String` is Immutable
Once a `String` object is created, its internal character/byte array cannot be changed. Any operation that appears to modify a `String` (like `concat`, `replace`, or `toUpperCase`) actually returns a new `String`. Key reasons for immutability:
- **String pool safety:** multiple references can share the same literal without risking unintended mutations elsewhere.
- **Security:** strings represent class names, file paths, network URLs, and credentials; immutability prevents tampering after validation.
- **Thread safety:** immutable objects can be shared across threads without synchronization.
- **Hash code caching:** `String` computes and caches its `hashCode()` once, making it fast and reliable as a `HashMap` key.

## The String Pool and `intern()`
String literals (`"hello"`) are stored in the **String Pool**, a special hash table inside the Heap (moved from PermGen to the Heap in Java 7). If a literal already exists, Java reuses the same reference. Using `new String("hello")` always allocates a separate object on the regular Heap outside the pool. Calling `str.intern()` returns the canonical pooled instance (adding it to the pool if not already present).

Since Java 9, **Compact Strings** store Latin-1 strings using a `byte[]` with 1 byte per character instead of UTF-16 `char[]` (2 bytes per character), cutting memory usage roughly in half for ASCII-heavy apps.

## `String` vs `StringBuilder` vs `StringBuffer`
- **`String`:** immutable; repeated concatenation in a loop creates many intermediate objects (O(n^2) copying).
- **`StringBuilder`:** mutable, not synchronized, fast. Preferred for single-threaded string construction and inside loops.
- **`StringBuffer`:** mutable, synchronized (thread-safe), slightly slower due to locking overhead. Rarely needed unless multiple threads explicitly mutate the same buffer.

Note: modern `javac` optimizes simple `+` expressions (`"a" + b + "c"`) into `invokedynamic` (`StringConcatFactory`), but inside loops you should still use `StringBuilder`.

## Designing an Immutable Class
To make a custom class truly immutable:
1. Declare the class `final` so subclasses cannot override methods or add mutable state.
2. Make all fields `private final`.
3. Provide no setters or mutating methods.
4. Perform **defensive copies** in the constructor for any mutable inputs (like `Date`, `List`, or arrays).
5. Return **defensive copies** or unmodifiable views from getters instead of exposing internal mutable references.

## Common Interview Questions
- **What is the difference between `==` and `.equals()` for Strings?** `==` compares object references (whether both point to the exact same object in memory). `.equals()` compares character contents. Two `new String("java")` objects return `false` for `==` and `true` for `.equals()`.
- **How many objects are created by `String s = new String("abc")`?** If `"abc"` is not yet in the String Pool, two objects are created: one literal in the pool and one new `String` instance on the Heap. If `"abc"` is already pooled, only one new Heap object is created.
- **Why is `char[]` sometimes preferred over `String` for passwords?** A `String` stays in memory (and potentially the String Pool) until garbage collection and cannot be overwritten. A `char[]` can be explicitly zeroed out (`Arrays.fill(pwd, '\0')`) immediately after use, reducing the window of exposure in heap dumps.
- **Why should you use `StringBuilder` inside a loop?** Because `String` is immutable, `result += item` inside a loop allocates a new `String` and copies previous characters on every iteration, causing quadratic time and heavy GC pressure. `StringBuilder` appends in amortized O(1) time.
- **How do you make a class immutable if it contains a `List` field?** Mark the class and field `final`, copy the incoming list in the constructor (`List.copyOf(items)`), and return that unmodifiable copy from the getter so callers cannot mutate internal state.
