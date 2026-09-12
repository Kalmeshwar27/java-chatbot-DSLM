# Java Generics

Generics allow classes, interfaces, and methods to operate on types specified as parameters, providing compile-time type safety and eliminating the need for explicit casting.

## Why Generics?
Before generics (pre-Java 5), collections stored Object references, requiring manual casting when retrieving elements and risking ClassCastException at runtime if the wrong type was inserted. Generics catch these type mismatches at compile time instead, making code safer and more readable.

## Generic Classes
A generic class is defined with a type parameter in angle brackets, conventionally a single uppercase letter like T (Type), E (Element), K (Key), V (Value). For example, a Box<T> class can hold any type, and creating `Box<String>` or `Box<Integer>` produces type-safe versions without duplicating code.

## Generic Methods
Methods can also declare their own type parameters, independent of the class they belong to. This is useful for static utility methods, such as a generic method that finds the maximum of two comparable values.

## Bounded Type Parameters
Generics support bounding a type parameter to a specific type or its subtypes using `extends`, for example `<T extends Number>` restricts T to Number or its subclasses (Integer, Double, etc.), allowing the method to call Number-specific methods on values of type T.

## Wildcards
Wildcards represented by `?` are used when the exact type doesn't matter or needs flexibility:
- **Unbounded wildcard (`<?>`):** accepts any type, used when the method doesn't care about the specific type.
- **Upper bounded wildcard (`<? extends T>`):** accepts T or any subtype, commonly used when only reading from a structure (producer).
- **Lower bounded wildcard (`<? super T>`):** accepts T or any supertype, commonly used when only writing to a structure (consumer).

This relates to the mnemonic PECS: "Producer Extends, Consumer Super."

## Type Erasure
Java implements generics using type erasure, meaning generic type information exists only at compile time and is removed (erased) at runtime, replaced with Object or the bound type. This is why you cannot create an array of a generic type directly, cannot use instanceof with a parameterized type, and cannot overload methods that would have the same erasure. Type erasure was chosen for backward compatibility with pre-generics code compiled before Java 5.

## Common Interview Questions
- **Why can't you create a generic array like `new T[10]`?** Because of type erasure, the JVM doesn't know the actual type T at runtime, so it cannot safely create an array of that specific type. Workarounds include creating an Object array and casting, or using reflection with Array.newInstance().
- **What is the difference between `List<Object>` and `List<?>`?** `List<Object>` can hold any type of object and you can add elements of any type to it. `List<?>` (unbounded wildcard) represents a list of some unknown type, and you cannot add elements to it (except null), since the compiler doesn't know what specific type it actually is.
- **Can you use primitive types as generic type parameters?** No, generics only work with reference types. Primitives like int or double must be used via their wrapper classes (Integer, Double) due to type erasure treating generic parameters as Object.
