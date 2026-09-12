# Spring Boot Basics

Spring Boot is a framework built on top of the Spring Framework, designed to simplify the setup and development of production-ready Spring applications by reducing boilerplate configuration.

## Why Spring Boot?
Traditional Spring applications required extensive XML or Java-based configuration to wire up beans, data sources, and web servers. Spring Boot introduces "convention over configuration," auto-configuring sensible defaults based on the dependencies present on the classpath, while still allowing full customization when needed. It also embeds a web server (like Tomcat) directly into the application, so you can run a Spring Boot app as a standalone executable JAR without deploying to an external server.

## Dependency Injection and Inversion of Control
Spring's core concept is Inversion of Control (IoC): instead of objects creating their own dependencies, the Spring container creates and injects them. This is called Dependency Injection (DI). Common ways to inject dependencies:
- **Constructor injection** (recommended): dependencies are provided via the class constructor, making dependencies explicit and enabling immutability with final fields.
- **Setter injection:** dependencies are set via setter methods after object construction.
- **Field injection:** dependencies are injected directly into fields using `@Autowired`, generally discouraged since it hides dependencies and makes testing harder.

## Key Annotations
- **@SpringBootApplication:** a combination of @Configuration, @EnableAutoConfiguration, and @ComponentScan, typically placed on the main class.
- **@RestController:** marks a class as a controller where every method returns data directly (typically JSON) rather than a view, combining @Controller and @ResponseBody.
- **@RequestMapping / @GetMapping / @PostMapping / @PutMapping / @DeleteMapping:** map HTTP requests to specific handler methods.
- **@Service:** marks a class as a service-layer component, typically containing business logic.
- **@Repository:** marks a class as a data-access-layer component, typically interacting with a database, and translates persistence exceptions into Spring's unified exception hierarchy.
- **@Component:** a generic stereotype annotation for any Spring-managed bean that doesn't fit @Service, @Repository, or @Controller specifically.
- **@Autowired:** tells Spring to inject a matching bean automatically.

## Spring Bean Lifecycle and Scope
By default, Spring beans are singletons, meaning only one instance is created per application context and shared everywhere it's injected. Other scopes include prototype (a new instance every time it's requested), and web-specific scopes like request and session.

## application.properties / application.yml
Spring Boot applications are configured using a properties or YAML file, typically defining things like server port, database connection details, logging levels, and custom application settings. Spring Boot also supports profile-specific configuration files (e.g., application-dev.properties, application-prod.properties) activated via the `spring.profiles.active` property.

## Spring Data JPA
Spring Data JPA simplifies database access by allowing developers to define repository interfaces (extending JpaRepository or CrudRepository) without writing implementation code. Spring automatically generates the implementation at runtime, and supports deriving queries from method names (e.g., `findByLastName(String lastName)`) as well as custom queries via the `@Query` annotation.

## Common Interview Questions
- **What is the difference between @Component, @Service, and @Repository?** Functionally they're all detected by component scanning and registered as beans, but they carry different semantic meaning: @Service indicates business logic, @Repository indicates data access (and adds exception translation), and @Component is the generic catch-all. Using the more specific annotation improves code readability and enables Spring-specific behavior like exception translation for @Repository.
- **What is the default scope of a Spring bean, and why does it matter?** Singleton is the default. It matters because if a singleton bean holds mutable state, that state is shared across every place the bean is injected, which can cause subtle bugs in multi-threaded environments if not handled carefully.
- **What does @Transactional do?** It wraps a method in a database transaction, automatically committing if the method completes successfully and rolling back if a runtime exception is thrown (by default; checked exceptions don't trigger rollback unless configured to).
- **Why is constructor injection generally preferred over field injection?** It makes dependencies explicit and required at construction time, supports immutability (fields can be declared final), and makes unit testing easier since dependencies can be passed directly without needing a Spring context or reflection-based mocking.
