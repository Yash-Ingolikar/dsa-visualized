# 8-week plan: DSA + system design (1 to 2 hours a day)

Goal: interview-ready for product companies and MNCs as a **Java backend engineer**, by mid-February 2027.

- **120 core problems** in 8 weeks (marked *core* on the site). The other 80 are **stretch**: do them if a week goes well, or after week 8.
- **System design** on weekends, built on what you already do at work (Spring Boot, Kafka, Oracle partitioning, Kubernetes incidents).

## Daily routine

| Day | Time | What |
|---|---|---|
| Mon to Fri | 60 to 90 min | 2 core problems using the 5-step method below, plus 10 min re-solving one ↻ Revisit problem |
| Saturday | 2 hours | 1 to 2 problems, then system design (topic of the week) |
| Sunday | 1 to 2 hours | System design, then a timed mini-mock: 2 problems from this week in 45 minutes, no hints |

**The 5-step method for one problem** (also on the site's home page):

1. Read it on the *Understand* tab. Stop. Say the brute force and its complexity out loud.
2. Read the *Spot the pattern* cues. What is the brute force wasting?
3. *Visualize*: run brute force, then optimal. Step with ← →, predict each step before it happens. Try your own input.
4. Close the site. Code it in Java on LeetCode. 20 minutes max, then look at the *Java code* tab.
5. Mark ✓ Solved (did it alone) or ↻ Revisit. Re-solve Revisit problems 3 days and 7 days later.

## DSA schedule

| Week | Dates (approx.) | Patterns | Core problems |
|---|---|---|---|
| 1 | Dec 14 to 20 | Arrays & Hashing, Two Pointers, Sliding Window | 22 (mostly Easy, so it's doable) |
| 2 | Dec 21 to 27 | Prefix Sum, Binary Search, Stack & Monotonic Stack | 19 |
| 3 | Dec 28 to Jan 3 | Linked List, Intervals, Heap | 18 |
| 4 | Jan 4 to 10 | Trees (DFS/BFS/BST), Tries | 15 |
| 5 | Jan 11 to 17 | Backtracking, Graphs (BFS/DFS) | 15 |
| 6 | Jan 18 to 24 | Topological Sort & Union-Find, Shortest Paths, Greedy, Bits, Math | 15 |
| 7 | Jan 25 to 31 | Dynamic Programming 1-D and 2-D | 16 |
| 8 | Feb 1 to 7 | Revision: every ↻ Revisit problem, 2 timed mocks per day, stretch problems from weak patterns | |
| buffer | Feb 8 to 14 | Mock interviews, applications, weak spots | |

Behind schedule? Drop stretch problems first, then the Hard core problems of that week. Never skip the re-solve step: re-solving is what makes the pattern stick.

## System design track (weekends)

| Week | Topic | Tie it to your work |
|---|---|---|
| 1 | Fundamentals: client-server, HTTP/REST, latency numbers, back-of-the-envelope estimates (QPS, storage) | Estimate the load of your 1M+ records/day matrix APIs |
| 2 | Scaling: vertical vs horizontal, load balancers, stateless services, caching (Redis, cache-aside, TTL, eviction), CDN | |
| 3 | Databases: SQL vs NoSQL, indexes, replication, partitioning vs sharding, transactions, CAP and consistency | Your Oracle date-based partitioning of ERROR_TRACE |
| 4 | Async systems: message queues, Kafka (topics, partitions, consumer groups, ordering), retries, idempotency, outbox pattern, rate limiting | Your Kafka audit logging and the 30+ orchestrated API jobs with retries |
| 5 | HLD practice: URL shortener, rate limiter | |
| 6 | HLD practice: notification system, chat (WebSockets), news feed | |
| 7 | LLD in Java: SOLID, Strategy / Factory / Observer / Builder / Singleton, then design a parking lot, LRU cache (ties to LeetCode 146), and a job scheduler | |
| 8 | Mocks: 2 HLD + 2 LLD, 45 minutes each, drawn on paper or Excalidraw | |

**HLD answer template (45 min):** requirements (functional + non-functional, 5 min) → estimates (5 min) → API design → data model → high-level diagram → deep dive on 1 to 2 components (scaling, failure, consistency) → trade-offs and bottlenecks.

**Java backend topics to refresh alongside** (30 min on a few weekdays from week 3): `HashMap` internals and `equals/hashCode`, `ConcurrentHashMap`, `ExecutorService` and `CompletableFuture`, JVM memory and GC basics, Spring Boot internals (bean lifecycle, `@Transactional` pitfalls), connection pooling (HikariCP), REST error handling.

**Behavioral (week 8):** write 5 STAR stories from real work: the Kubernetes connection-pool / JVM incident, the 20-minute query fixed with partitioning, automating 30+ API jobs, the SBI YONO timeout reduction, a disagreement or deadline you handled.

## How the site grows

New patterns get animated in batches, roughly one week ahead of the schedule above. Every problem stays on the site from day one with a LeetCode link, so you're never blocked.
