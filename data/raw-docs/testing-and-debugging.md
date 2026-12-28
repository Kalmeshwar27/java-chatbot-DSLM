# Testing and Debugging in Java

Writing fast, deterministic tests and diagnosing runtime failures cleanly are essential engineering skills tested across mid- and senior-level Java interviews.

## JUnit 5 Essentials
JUnit 5 consists of JUnit Platform, JUnit Jupiter (the modern programming model), and JUnit Vintage (backward compatibility for JUnit 4). Key annotations:
- `@Test`, `@DisplayName`, `@Disabled`
- Lifecycle hooks: `@BeforeAll` / `@AfterAll` (static by default), `@BeforeEach` / `@AfterEach`
- Parameterized tests: `@ParameterizedTest` with `@ValueSource`, `@CsvSource`, or `@MethodSource` to avoid duplicating test methods across input cases.
- Exception verification: `assertThrows(IllegalArgumentException.class, () -> service.parse(""))`.
- Follow the **Arrange–Act–Assert (Given–When–Then)** structure so tests stay readable and focused on one behavior.

## Mockito Basics
Mockito isolates the unit under test from slow or external dependencies (databases, HTTP clients, clocks):
- **`@Mock`:** creates a fake instance with default empty return values unless stubbed with `when(...).thenReturn(...)`.
- **`@Spy`:** wraps a **real** object so real methods execute unless selectively stubbed (use `doReturn(...).when(spy).method()` to avoid calling the real method during stubbing).
- **`@InjectMocks`:** constructs the class under test and injects matching mocks/spies (constructor injection makes this cleanest—or skip Mockito annotations and call `new MyService(mockRepo)` directly).
- **`verify(repo).save(any())`:** checks behavioral interactions when side effects matter.

## Unit vs Integration vs Slice Tests in Spring Boot
- **Unit tests:** plain JUnit + Mockito, no Spring context, execute in milliseconds. Best for business logic and edge cases.
- **Slice tests:** boot only one layer for fast feedback:
  - `@WebMvcTest(OrderController.class)` tests routing, validation, serialization, and security filters with `MockMvc` (mocking services with `@MockitoBean`).
  - `@DataJpaTest` tests repository queries and entity mappings against an embedded or containerized DB.
- **Full integration tests (`@SpringBootTest`):** boot the entire application context; pair with **Testcontainers** to verify behavior against real PostgreSQL/Kafka rather than relying solely on H2 compatibility quirks.

## Practical Debugging and Production Diagnostics
- **Thread dumps (`jstack` / `jcmd <pid> Thread.print`):** diagnose deadlocks, thread pool exhaustion, and blocked threads.
- **Heap dumps (`jcmd <pid> GC.heap_dump`):** analyze `OutOfMemoryError` and memory leaks in tools like Eclipse MAT.
- **GC logs & JVM flags:** inspect pause times, allocation rates, and heap sizing (`-Xms`, `-Xmx`, `-XX:+HeapDumpOnOutOfMemoryError`).
- **Java Flight Recorder (JFR):** low-overhead continuous profiling built into modern JDKs.

## Common Interview Questions
- **What is the difference between `@Mock` and `@Spy` in Mockito?** `@Mock` creates a complete dummy whose methods do nothing and return default values unless explicitly stubbed. `@Spy` wraps a real instance and invokes its real methods unless you selectively override specific methods.
- **Why prefer `@WebMvcTest` over `@SpringBootTest` for controller tests?** `@WebMvcTest` loads only the web layer (controllers, filters, validation, JSON serialization), making tests much faster and isolating HTTP-layer regressions without needing a database or full service graph.
- **Why is testing JPA queries against H2 risky when production uses PostgreSQL?** SQL dialects, JSON/array types, locking semantics, and constraint behavior differ between H2 and PostgreSQL. Queries passing on H2 can fail in production; Testcontainers runs real PostgreSQL inside Docker for faithful integration tests.
- **How do you make time-dependent Java code easy to test?** Inject a `java.time.Clock` dependency instead of calling `Instant.now()` or `LocalDate.now()` statically. In tests, pass `Clock.fixed(...)` so expiration and scheduling checks are completely deterministic.
- **What is the first thing you check when a Java service throws `OutOfMemoryError: Java heap space`?** Capture and analyze a heap dump (ideally automatically generated via `-XX:+HeapDumpOnOutOfMemoryError`) to inspect dominator trees and find which objects or static collections retain unexpected references, alongside checking GC logs and recent traffic/batch-size changes.
