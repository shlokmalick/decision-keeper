# Architecture sync — 12 Nov 2026

**Team:** QuickBite (food delivery app) — Platform & Mobile
**Attendees:** Priya Nair (Tech Lead), Arjun Mehta (Backend), Sara Thomas (Mobile), Dev Kapoor (Product), Leena Rao (SRE)
**Date:** 2026-11-12

> Copy everything below this line into a new Confluence page in your test space, then publish it.

## Context

Order volume doubled after the Diwali campaign. We now run four app instances behind the load balancer, and the checkout service is the slowest part of the order flow. This sync was to settle the open architecture questions before the December release.

## Discussion and decisions

### 1. Session caching
Sessions are stored in memory today, so a user who hits a different instance is logged out.
**Decision:** We decided to cache sessions in **Redis**, not in-memory. Priya owns this. *Reason:* we run multiple app instances and sessions must be shared between them.

### 2. API style
Dev asked whether the new partner API should be GraphQL.
**Decision:** We agreed **no GraphQL this quarter**. All new endpoints stay REST. Arjun decided, with Priya's agreement. *Reason:* the team has no GraphQL experience, and the partner deadline is in January.

### 3. Database for orders
Arjun compared MongoDB and Postgres for the new orders service.
**Decision:** We are going with **Postgres, not MongoDB**, for orders. Decided by Arjun. *Reason:* orders need transactions across payments and inventory, and the team already runs Postgres.

### 4. Feature flags
**Decision:** All new features ship behind feature flags managed in **LaunchDarkly**. No hard-coded flags in config files. Decided by Leena. *Reason:* we need to roll back without a deploy.

### 5. Minimum iOS version
**Decision:** The mobile app's minimum supported version will be **iOS 16** from the December release. Decided by Sara. *Reason:* fewer than 2% of active users are on iOS 15 or older, and iOS 16 unlocks the new Live Activities for order tracking.

## Open questions (not decided yet)

- Should we move image hosting to a CDN, or keep it on our own servers? Leena to collect costs.
- Could we try a Kotlin Multiplatform pilot for shared mobile code next year? Just an idea for now.
- Is it worth adding a read replica for reporting queries? Arjun will check load first.

## Action items

- Priya: Redis setup in staging by 20 Nov
- Arjun: orders schema in Postgres by 25 Nov
- Sara: update App Store listing for iOS 16 minimum
