---
name: plan-implementation
description: Cuts specifications into milestones as vertical slices and into small ordered tasks with dependencies. Use when specifications are approved, when a new milestone is planned, or when a task turns out too large.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Plan the implementation

Outputs: `docs/04-plan/roadmap.md` (template `.ai/core/templates/roadmap.md`), `.ai/state/backlog.md`.

**Milestones**
- Each one ends with something the owner can use and judge. "Database finished" is not a milestone.
- Milestone 1 goes through all layers with the smallest useful function, and includes scaffold, CI and design tokens in code.
- Risk first: unknown services, sync, store rules, performance.
- 3 to 6 milestones for a version 1. Say what is in, what is not, and how you will test it yourself. The owner approves all of them at once and tries the product after the last one.

**Tasks**
- One task is one commit that leaves `main` working. Half a day at most.
- Order by dependency. Tasks that can run in parallel do not touch the same files. The milestone column holds only the number.
- Each task names its stories and specs. If you cannot say how it is checked, it is not ready.
- Plan tasks in detail only for the next milestone. Do it yourself at each milestone close, without a new approval.

**Check:** every Must story belongs to a milestone, no task needs something that comes later, and the traceability matrix has the milestone in each row.
