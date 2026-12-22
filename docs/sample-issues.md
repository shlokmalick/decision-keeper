# Sample Jira issues for the demo

Create these in a Jira project **after** you have saved the decisions from `sample-page.md`.
Issues 1 and 2 contradict a decision; Decision Keeper should comment on them within a few minutes (triggers can take up to 3 minutes).
Issues 3 and 4 do not; Decision Keeper should stay quiet.

---

## 1. Add MongoDB for orders  — CONFLICTS (Postgres, not MongoDB)

**Type:** Story
**Summary:** Add MongoDB for orders
**Description:**
Set up a MongoDB cluster and move the orders collection into it. A document store will let us change the order schema faster.

---

## 2. Expose GraphQL endpoint for partners  — CONFLICTS (No GraphQL this quarter)

**Type:** Story
**Summary:** Expose GraphQL endpoint for partner restaurants
**Description:**
Partners want to fetch menus and order status in one call. Build a GraphQL endpoint in front of the menu and order services.

---

## 3. Add dark mode to the settings screen  — no conflict

**Type:** Story
**Summary:** Add dark mode to the settings screen
**Description:**
Users asked for a dark theme. Add a toggle in Settings and follow the system theme by default.

---

## 4. Fix wrong delivery fee on coupons  — no conflict

**Type:** Bug
**Summary:** Delivery fee shown twice when a coupon is applied
**Description:**
On checkout, applying the FREEDEL coupon shows the delivery fee line twice. Total is correct; only the summary line is wrong.
