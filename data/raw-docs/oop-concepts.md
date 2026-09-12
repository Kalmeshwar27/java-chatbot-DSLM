# Java OOP Concepts

Java is an object-oriented programming language built around four core principles: encapsulation, inheritance, polymorphism, and abstraction.

## Encapsulation
Encapsulation means bundling data (fields) and the methods that operate on that data into a single unit, a class, while restricting direct access to internal details. In Java this is achieved using access modifiers like private, protected, and public, along with getter and setter methods. Encapsulation protects the internal state of an object from unintended external interference and makes code easier to maintain, since the internal implementation can change without affecting external code that uses the class.

## Inheritance
Inheritance allows one class (the subclass or child class) to acquire the fields and methods of another class (the superclass or parent class), using the `extends` keyword. This promotes code reuse and establishes an "is-a" relationship between classes. Java supports single inheritance for classes (a class can extend only one other class) but supports multiple inheritance through interfaces. The `super` keyword is used to call the parent class's constructor or methods from within a subclass.

## Polymorphism
Polymorphism means "many forms" and allows objects of different classes to be treated as objects of a common superclass. Java supports two types of polymorphism:
- **Compile-time polymorphism (method overloading):** multiple methods in the same class share the same name but differ in parameter list (number, type, or order of parameters).
- **Runtime polymorphism (method overriding):** a subclass provides its own implementation of a method already defined in its superclass, using the same method signature. Which version runs is determined at runtime based on the actual object type, not the reference type.

## Abstraction
Abstraction means hiding complex implementation details and showing only the necessary features of an object. Java achieves abstraction through:
- **Abstract classes:** declared with the `abstract` keyword, can have both abstract methods (no body) and concrete methods (with implementation). Cannot be instantiated directly.
- **Interfaces:** define a contract of methods that implementing classes must provide. Since Java 8, interfaces can also have default and static methods with implementations.

## Constructors
A constructor is a special method used to initialize objects, sharing the same name as the class and having no return type. Java provides a default no-argument constructor if none is defined. Constructor overloading allows multiple constructors with different parameter lists in the same class.

## Common Interview Questions
- **What is the difference between an abstract class and an interface?** An abstract class can have constructors, instance variables, and both abstract and concrete methods, and a class can extend only one abstract class. An interface (traditionally) only declared method signatures, cannot have instance state (only constants), and a class can implement multiple interfaces. Since Java 8, interfaces can have default/static methods, narrowing some differences, but abstract classes still allow full state and constructors.
- **What is method overloading vs overriding?** Overloading happens within the same class with different parameter lists and is resolved at compile time. Overriding happens between a superclass and subclass with the same method signature and is resolved at runtime based on the actual object.
- **Can a constructor be overridden?** No, constructors cannot be overridden because they are not inherited. They can, however, be overloaded within the same class.
- **What is the `this` keyword used for?** It refers to the current instance of the class, commonly used to differentiate instance variables from parameters with the same name, or to invoke another constructor of the same class using `this(...)`.
