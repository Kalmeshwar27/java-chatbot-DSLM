# REST APIs and Spring Security

Modern Java backend roles routinely test REST API design, error handling, validation, and authentication/authorization flows with Spring Security.

## REST API Fundamentals
REST models resources as nouns in URLs (`/api/orders/{id}`) manipulated using HTTP methods:
- **`GET`:** safe and idempotent read.
- **`POST`:** create a resource (not idempotent).
- **`PUT`:** full replacement of a resource (idempotent).
- **`PATCH`:** partial update.
- **`DELETE`:** remove a resource (idempotent).

Common HTTP status codes: `200 OK`, `201 Created` (with `Location` header), `204 No Content`, `400 Bad Request` (invalid syntax/validation), `401 Unauthorized` (unauthenticated), `403 Forbidden` (authenticated but lacking permission), `404 Not Found`, `409 Conflict`, `429 Too Many Requests`, `500 Internal Server Error`.

## Validation and Global Error Handling
Use Jakarta Bean Validation (`@Valid`, `@NotNull`, `@NotBlank`, `@Size`, `@Email`) on request DTOs rather than exposing JPA entities directly in controllers. Centralize error responses with `@RestControllerAdvice` and `@ExceptionHandler` so clients receive consistent error payloads (or RFC 7807 `ProblemDetail`, supported natively in Spring Boot 3) without leaking stack traces.

## Spring Security Architecture
Every incoming HTTP request passes through the `SecurityFilterChain`. Key components:
- **`AuthenticationManager` & `AuthenticationProvider`:** verify credentials (e.g., loading a user via `UserDetailsService` and comparing hashed passwords with `BCryptPasswordEncoder`).
- **`SecurityContextHolder`:** stores the authenticated `Authentication` for the current thread/request.
- **Authorization:** configured declaratively on URL matchers (`requestMatchers(...).hasRole(...)`) or on methods (`@PreAuthorize`).

## Stateless JWT Authentication vs Sessions
- **Server-side sessions:** store session state in memory or Redis, identified by an `HttpOnly`, `Secure`, `SameSite` cookie. Easy to revoke immediately.
- **JWT (JSON Web Token):** signed token (`header.payload.signature`) containing claims like `sub`, `roles`, and `exp`. Enables stateless horizontal scaling because servers verify the signature without a session store. Drawback: revoking an active access token before expiry requires short lifetimes plus refresh tokens or a denylist. Never store sensitive unencrypted data in a JWT payload because it is Base64URL-encoded, not encrypted.

## CORS and CSRF
- **CORS (Cross-Origin Resource Sharing):** browser policy restricting requests to a different origin (scheme + host + port) unless the server explicitly permits it via `Access-Control-Allow-Origin` headers.
- **CSRF (Cross-Site Request Forgery):** tricks a logged-in user's browser into sending unintended requests using automatically attached cookies. Session-based apps must keep CSRF protection enabled; stateless APIs using `Authorization: Bearer <token>` headers typically disable CSRF safely.

## Common Interview Questions
- **What is the difference between `401 Unauthorized` and `403 Forbidden`?** `401` means the caller is not authenticated (missing, invalid, or expired credentials). `403` means the server knows who the caller is, but they lack permission/role to perform the requested action.
- **What is the difference between `PUT` and `PATCH`, and which HTTP methods are idempotent?** `PUT` replaces the entire resource representation, whereas `PATCH` applies a partial update. `GET`, `HEAD`, `PUT`, and `DELETE` are idempotent (repeating the exact request produces the same server state); `POST` is not.
- **Why shouldn't you return JPA entities directly from a `@RestController`?** It couples your public API contract to database schema changes, risks exposing sensitive fields (like password hashes), can trigger unintended lazy-loading queries (`LazyInitializationException` or N+1), and allows mass-assignment vulnerabilities on input. Use explicit request/response DTOs instead.
- **Why is JWT payload unsafe for secrets?** A JWT is normally signed (JWS), not encrypted (JWE). Anyone holding the token can Base64URL-decode the header and payload immediately. Signing guarantees integrity and authenticity, not confidentiality.
- **What is the difference between Authentication and Authorization?** Authentication verifies identity ("Who are you?"), e.g., checking a password or JWT signature. Authorization checks permissions ("What are you allowed to do?"), e.g., verifying `ROLE_ADMIN` before deleting a record.
