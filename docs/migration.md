# Migration behavior inventory

This inventory was derived from the original Express controllers, Mongoose models, React pages, and API consumers before retiring the JavaScript apps. Both applications switch together; there is no legacy API adapter or database migration.

## Preserved workflows

| Area      | Behavior                                                                                                                                                                    |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth      | Registration, case-normalized email login, bcrypt passwords, seven-day default JWT, current user, profile/password updates, protected routes, and restoration after refresh |
| Leads     | CRUD, search/stage/priority/source filters, tags, deal values, CSV export, selection/bulk deletion, drawer, AI summary, and email drafting                                  |
| Contacts  | CRUD, tag/search filters, favorites, grid/table views, drawer, and FLIP ordering animation; server order remains favorite first, then name                                  |
| Pipeline  | Five existing stages, optimistic drag interaction, persisted order, stage totals, and AI suggestions                                                                        |
| Tasks     | CRUD, status toggling, completion timestamp rules, priority/date grouping, and populated related records                                                                    |
| Notes     | CRUD, pinning, content search, relationship filters, and populated related records                                                                                          |
| Analytics | Existing won/pipeline totals, conversion calculation, open-task count, six-month trend, and recent leads                                                                    |
| AI        | Authenticated status/summary/email/insights, owned lead lookup or inline lead, persisted summary/risk score, 503 when unconfigured, and 502 on generation failure           |

MongoDB collections remain `users`, `leads`, `contacts`, `tasks`, and `notes`. Field names, enums, defaults, timestamps, and primary ownership filters remain. Shared constants replace duplicated enums. Lists still load whole collections and the UI filters/sorts locally.

The UI retains its routes, visual components, responsive layout, charts, and controls. The two repaired blockers were duplicate AI exports preventing startup and mock leftovers preventing real lead creation.

## Deliberate contract changes

- All public entity identifiers are string `id` fields. MongoDB `_id` and `__v` stay internal.
- Resource URLs retain `/api`; partial updates change from PUT to PATCH. Creates use 201, reads/updates/actions use 200, deletes use 204, and pipeline reorder returns `{ data: null }`.
- Single responses use `{ data: value }`; lists use `{ data: values, meta: { count } }`. Login/registration wrap `{ user, token }` inside `data`.
- Errors use `{ error: { code, message, details? } }`, covering validation, auth, missing resources, duplicates, and AI failures. Internal exception details are hidden.
- Write DTOs expose explicit writable fields and reject unknown properties. Null is allowed only for nullable inputs. Relationship responses consistently contain summaries or `null`, including after creation and updates.
- TanStack Query owns server state, invalidation, and cache isolation. Pipeline failure/cancel behavior remains deferred.

## Deferred issues

These existing behaviors remain under the agreed migration boundary:

- A 401 removes the stored token but can leave AuthContext's user stale until refresh or explicit logout. Cookie auth, refresh tokens, organizations, and role enforcement are not introduced.
- Pipeline persistence failure does not restore the prior board; cancelling a drag does not restore its starting stage/order. Reorder is not transactional.
- Related lead/contact ownership is not independently verified on task/note writes. Deleting linked records does not clean dependent references.
- Search strings retain regular-expression semantics.
- Most existing list failure displays remain empty states rather than dedicated error screens.
- Dashboard growth badges are fixed values, the monthly/annual toggle does not change data, and navigation search/notification controls are placeholders.
- Lead drawer analysis and editable email draft state can remain stale when switching leads.
- Demo login credentials are a convenience shortcut; a seed account/script is not supplied.

No product redesign, pagination, database redesign, data conversion, production deployment, or live-client compatibility layer is included.
