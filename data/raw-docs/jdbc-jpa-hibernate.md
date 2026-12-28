# JDBC, JPA, and Hibernate

Database persistence is a staple of Java backend interviews, covering raw JDBC fundamentals, ORM lifecycle management, query performance, and transaction handling.

## JDBC Essentials
JDBC is the low-level standard API for executing SQL from Java. Always prefer `PreparedStatement` over `Statement` when passing parameters: it prevents **SQL injection** by separating SQL structure from bound values and enables query plan reuse. Use `try-with-resources` so `Connection`, `Statement`, and `ResultSet` are closed reliably, and use connection pooling (such as HikariCP, the Spring Boot default) rather than opening a new physical connection per request.

## JPA Entity Lifecycle
A JPA entity transitions through four states inside an `EntityManager` persistence context:
1. **Transient:** newly instantiated with `new`, not tracked by JPA, no DB row.
2. **Managed (Persistent):** attached to the persistence context; Hibernate tracks changes via **dirty checking** and flushes SQL automatically on commit.
3. **Detached:** previously managed, but the persistence context closed (or `detach()`/`clear()` was called). Changes are no longer tracked automatically until merged.
4. **Removed:** scheduled for deletion on flush/commit via `remove()`.

## Fetch Types and the N+1 Query Problem
- **`LAZY` fetch:** loads related entities only when accessed (default for `@OneToMany`, `@ManyToMany`). Accessing a lazy relation outside an open session causes `LazyInitializationException`.
- **`EAGER` fetch:** loads related entities immediately with the parent (default for `@ManyToOne`, `@OneToOne`), often pulling unnecessary data.

The **N+1 problem** happens when 1 query fetches N parent entities and then N additional queries fetch each parent's related collection one by one. Fix it with:
- JPQL `JOIN FETCH`
- `@EntityGraph`
- Batch fetching (`@BatchSize` / `hibernate.default_batch_fetch_size`)
- Direct DTO projections for read-heavy endpoints

## `@Transactional`, Propagation, and Locking
- **Propagation** controls how transactions interact across method calls: `REQUIRED` (default—join existing or start new), `REQUIRES_NEW` (suspend current and start independent transaction), `SUPPORTS`, `MANDATORY`, `NEVER`.
- **Isolation** controls visibility of concurrent changes (`READ_COMMITTED`, `REPEATABLE_READ`, `SERIALIZABLE`) to mitigate dirty reads, non-repeatable reads, and phantom reads.
- **Optimistic locking** (`@Version`): assumes rare conflicts; checks version column on `UPDATE` and throws `OptimisticLockException` if modified concurrently. Great for high-read workloads.
- **Pessimistic locking** (`PESSIMISTIC_WRITE`): acquires a database row lock (`SELECT ... FOR UPDATE`). Prevents conflicts on high-contention writes at the cost of reduced concurrency and deadlock risk.

## First-Level vs Second-Level Cache
- **L1 cache:** enabled automatically per `EntityManager` / Hibernate `Session` (scoped to a single transaction/request).
- **L2 cache:** optional shared cache across sessions (e.g., Ehcache, Redis), suited for mostly-read reference data.

## Common Interview Questions
- **What is the N+1 query problem and how do you fix it?** Fetching N parent records in 1 query and triggering N separate queries to load each child relationship causes severe latency. Fix it using `JOIN FETCH` in JPQL, `@EntityGraph`, batch fetching, or tailored DTO projections—and inspect generated SQL in tests.
- **Why does `@Transactional` roll back only on unchecked exceptions by default?** Spring follows EJB/JPA convention where `RuntimeException` and `Error` trigger rollback while checked exceptions do not. Use `@Transactional(rollbackFor = Exception.class)` if a checked exception must roll back the transaction.
- **What causes `LazyInitializationException`?** Accessing an uninitialized `LAZY` association after the Hibernate `Session` / transaction has closed. Fix it by fetching the needed data eagerly for that specific query (`JOIN FETCH` or `@EntityGraph`) or mapping to a DTO inside the transaction boundary rather than turning `FetchType.EAGER` on globally.
- **What is the difference between optimistic and pessimistic locking?** Optimistic locking avoids holding DB locks by checking a `@Version` column at commit time and failing if another writer updated the row. Pessimistic locking acquires a DB lock up front during read/update to block concurrent modifiers, useful under heavy write contention.
- **How does `save()` vs `saveAndFlush()` differ in Spring Data JPA?** `save()` persists or merges the entity in the persistence context, deferring the actual SQL execution until flush or transaction commit. `saveAndFlush()` forces SQL synchronization immediately (while still inside the transaction, so it still rolls back if an exception occurs later).
