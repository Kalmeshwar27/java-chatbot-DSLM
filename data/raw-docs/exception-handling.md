# Java Exception Handling

Exception handling in Java provides a structured way to detect and respond to runtime errors, allowing a program to handle problems gracefully instead of crashing abruptly.

## Exception Hierarchy
All exceptions and errors in Java derive from the Throwable class, which has two main subclasses:
- **Exception:** represents conditions a reasonable application might want to catch. Divided further into checked and unchecked exceptions.
- **Error:** represents serious problems that a reasonable application should not try to catch, such as OutOfMemoryError or StackOverflowError, typically caused by conditions outside the application's control.

## Checked vs Unchecked Exceptions
- **Checked exceptions** (e.g., IOException, SQLException) are checked at compile time. A method that can throw a checked exception must either handle it with a try-catch block or declare it using the `throws` keyword in the method signature.
- **Unchecked exceptions** (RuntimeException and its subclasses, e.g., NullPointerException, ArrayIndexOutOfBoundsException, IllegalArgumentException) are not checked at compile time. They typically represent programming errors rather than recoverable conditions, and the compiler does not force you to handle or declare them.

## try-catch-finally
A try block contains code that might throw an exception. One or more catch blocks handle specific exception types, catching the most specific exception types before more general ones. The finally block always executes, whether or not an exception occurred, and is commonly used for cleanup like closing resources (though try-with-resources is now preferred for that purpose).

## try-with-resources
Introduced in Java 7, try-with-resources automatically closes resources that implement the AutoCloseable interface (such as streams or database connections) at the end of the try block, without needing an explicit finally block to close them. This reduces boilerplate and helps prevent resource leaks.

## throw vs throws
- **throw** is used inside a method body to actually throw an exception instance: `throw new IllegalArgumentException("message")`.
- **throws** is used in a method signature to declare that a method might throw one or more checked exceptions, informing callers they need to handle or propagate it.

## Custom Exceptions
Developers can create custom exception classes by extending Exception (for a checked exception) or RuntimeException (for an unchecked exception). This is useful for representing domain-specific error conditions with meaningful names and additional context/fields.

## Multi-catch
Since Java 7, a single catch block can handle multiple exception types using the pipe symbol: `catch (IOException | SQLException e)`. This reduces code duplication when the same handling logic applies to several exception types.

## Common Interview Questions
- **What is the difference between throw and throws?** throw actually throws an exception instance at a specific point in the code; throws is a declaration in a method signature indicating what checked exceptions the method might propagate to its caller.
- **Can finally be skipped?** Yes, in rare cases, such as if the JVM exits during the try or catch block (via System.exit()), or if the thread running the code is forcibly killed.
- **Why prefer try-with-resources over a manual finally block for closing resources?** It's more concise, automatically handles suppressed exceptions (if both the try block and the close() call throw exceptions), and eliminates the risk of forgetting to close a resource in a finally block.
- **What happens if an exception is thrown in a finally block?** It can suppress an exception that was already being thrown from the try or catch block, and only the exception from the finally block propagates, unless try-with-resources is used, which preserves the original exception and adds the later one as a suppressed exception.
- **Is it good practice to catch generic Exception?** Generally no, catching overly broad exception types can hide bugs and make debugging harder. It's better to catch specific exception types and only catch broadly at a top-level boundary (like a web framework's global error handler) where you genuinely need to handle anything unexpected.
