# equals(), hashCode(), and Object Ordering

Correctly implementing `equals()`, `hashCode()`, `Comparable`, and `Comparator` is essential for hash-based collections (`HashMap`, `HashSet`), sorted structures (`TreeSet`, `TreeMap`), and reliable domain modeling.

## The `equals()` Contract
`Object.equals()` defaults to reference equality (`==`). When overriding `equals()`, it must be:
- **Reflexive:** `x.equals(x)` is `true`.
- **Symmetric:** `x.equals(y)` equals `y.equals(x)`.
- **Transitive:** if `x.equals(y)` and `y.equals(z)`, then `x.equals(z)`.
- **Consistent:** repeated calls return the same result while objects are unmodified.
- **Null-safe:** `x.equals(null)` must return `false`.

## The `equals()` and `hashCode()` Contract
1. If `a.equals(b)` is `true`, then `a.hashCode() == b.hashCode()` **must** be `true`.
2. If `a.hashCode() == b.hashCode()`, `a.equals(b)` does **not** have to be `true` (a hash collision is allowed, though fewer collisions mean better performance).
3. Whenever you override `equals()`, always override `hashCode()` using the same fields (for example with `Objects.hash(...)` or manual prime multiplication).

## Why Hash-Based Collections Break Without It
`HashMap` and `HashSet` first compute the key's hash code to locate the bucket, then call `equals()` only on entries inside that bucket:
- If you override `equals()` without `hashCode()`, two logically equal keys can land in different buckets, so `map.get(key2)` returns `null` and `HashSet` stores duplicates.
- If you mutate a field used in `hashCode()` after inserting a key into a `HashMap`, the entry stays in the old bucket while future lookups compute the new bucket, effectively "losing" the entry.

## `Comparable` vs `Comparator`
- **`Comparable<T>`** defines a class's **natural ordering** by implementing `compareTo(T other)` inside the class itself (e.g., `String`, `Integer`, `LocalDate`).
- **`Comparator<T>`** defines an external or **custom ordering** by implementing `compare(T a, T b)` outside the class, allowing multiple sort criteria without modifying the class (e.g., `Comparator.comparing(User::age).thenComparing(User::name)`).

Note on consistency with `equals`: `TreeSet` and `TreeMap` determine key equality using `compareTo()` / `compare() == 0`, not `equals()`.

## Common Interview Questions
- **What happens if two unequal objects return the same `hashCode()`?** That is a valid hash collision. Both objects are stored in the same bucket (as a linked list, or a balanced red-black tree in Java 8+ when a bucket exceeds the treeify threshold of 8 and table capacity is at least 64). Lookups degrade from O(1) toward O(log n) for that bucket.
- **What happens if you override `equals()` but forget `hashCode()`?** Two equal objects will likely inherit distinct identity-based hash codes from `Object`, causing `HashMap.get()` to miss existing keys and `HashSet` to allow logical duplicates.
- **Why shouldn't mutable objects be used as `HashMap` keys?** Changing any field that contributes to `hashCode()` after insertion changes the lookup bucket, so future `get()` or `remove()` calls won't find the entry, causing silent bugs and memory leaks.
- **When should you prefer `Comparator` over `Comparable`?** Use `Comparable` when a type has one obvious natural order (like dates or amounts). Use `Comparator` when you need multiple ways to sort, cannot modify the target class, or want to compose sorting rules fluently.
- **Why is subtracting integers (`return a.id - b.id`) unsafe in `compareTo()`?** It can overflow for large positive and negative values (e.g., `Integer.MIN_VALUE - 1`). Always use `Integer.compare(a.id, b.id)` instead.
