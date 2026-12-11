# AI Interaction & Engineering Decision Log

## Purpose

This document records the use of AI as a technical assistance and problem-solving resource during the development of Aura Engine.

AI was used to explore implementation approaches, understand database concepts, troubleshoot issues, and evaluate optimization strategies. Technical decisions were reviewed against the project's requirements and verified through implementation and testing.

---

## 1. MongoDB Aggregation Pipeline – Inventory Analytics

**Engineering problem:**

The analytics endpoint needed to calculate inventory metrics grouped by product category, including total products, available units, inventory value, cost value, potential profit, and low-stock product counts.

**Representative prompt:**

"How can MongoDB aggregation stages be structured to calculate inventory metrics category-wise? Explain the purpose of `$match`, `$group`, and `$project`, and how conditional calculations can be performed within the pipeline."

**AI assistance:**

- Explored the appropriate aggregation stages for category-wise calculations.
- Reviewed the use of `$sum`, `$multiply`, `$cond`, `$subtract`, and `$round`.
- Discussed how to keep calculations within MongoDB rather than fetching all records into application memory.

**Engineering decisions and verification:**

- Used MongoDB aggregation for server-side calculations.
- Grouped inventory records by category.
- Calculated stock value, cost value, potential profit, and low-stock counts.
- Verified the analytics endpoint against the seeded inventory collection.

---

## 2. MongoDB Indexing and Query Performance

**Engineering problem:**

The inventory collection contained 50,000 seeded products. Query performance needed to be evaluated for SKU lookups, product-name searches, category filtering, and default inventory listing.

**Representative prompt:**

"How can MongoDB query execution plans be used to identify whether inventory queries are using indexes efficiently? Explain `IXSCAN`, `COLLSCAN`, `totalKeysExamined`, and `totalDocsExamined`."

**AI assistance:**

- Explored suitable indexes for frequently queried fields.
- Understood how to inspect MongoDB execution statistics.
- Investigated the effect of case-insensitive category matching and index collation.
- Compared query execution plans before and after index changes.

**Engineering decisions and verification:**

- Maintained indexes for SKU, product name, category, and inventory sorting.
- Used `explain('executionStats')` to inspect query plans.
- Verified that category filtering could use the category index with matching collation.
- Identified regex-based search as a remaining performance limitation rather than assuming every query was fully optimized.

---

## 3. Inventory API Validation

**Engineering problem:**

Inventory creation and updates needed reliable validation, including the business rule that product price must not be lower than product cost.

**Representative prompt:**

"How should request validation handle both create and partial update operations when a business rule depends on the final combined product data?"

**AI assistance:**

- Explored schema validation and partial-update handling.
- Reviewed how cross-field validation differs from individual field validation.
- Investigated appropriate HTTP status codes for validation failures and duplicate SKU conflicts.

**Engineering decisions and verification:**

- Used Zod schemas for request validation.
- Validated the final product state during updates.
- Tested invalid prices, negative stock quantities, empty updates, duplicate SKUs, invalid IDs, and missing records.

---

## 4. Technical Debugging and Verification

AI assistance was also used to understand and troubleshoot MongoDB index creation conflicts, query behavior, and implementation issues.

Solutions were evaluated using application execution, API responses, MongoDB query plans, and database records rather than relying solely on suggested approaches.

---

## Scope of AI Assistance

AI served as a technical reference and debugging assistant. It helped explain implementation approaches and evaluate alternatives. The project was developed against the defined requirements, and the resulting behavior was checked through practical testing.

No debounced search hook was required or implemented as part of the current Aura Engine scope.
