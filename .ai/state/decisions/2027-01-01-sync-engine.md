# G7-5b: how the sync engine behaves where D06A leaves room

- **Date:** 2027-01-01. **Task:** F-009. Approved rules: `docs/06-architecture.md` 4 to 4.3. Show the items marked * to the owner in phase 7.

## Decisions

- **Conflict on a plan (H01).** The newer server version is stored in the row itself (`theirs`), so the question survives a restart. The row is not sent until it is answered. A newer server version refreshes the question. The screen for it is F-010.
- **Session that is being continued.** Sending stays allowed, but a version from another device waits until the session is finished again. Nothing changes under the user's hands. *
- **Merge that breaks the total of a session (G7-4-13, G7-4-16 on two devices).** Refused. Both versions stay as they are, S12 names the session and the way out. The owner's rule: if it is not safe, block and keep the data. *
- **Deleted on one device, continued on the other.** The deletion wins, as the approved table says. The new sets are lost without a question. *
- **Version the screen has read (R14).** Every document write carries it. Exercise, guide and equipment merge field by field. For a plan the write is stored as if the newer version was never seen, so the next send asks H01.
- **Retry.** From 5 seconds, doubled up to 5 minutes, only when visible and online. An ended session and an empty server wait for the user.
- **Sign-in is asked again only when the service ended the session.** An old access token without a network does not ask for a password.
- **One window syncs at a time** through a Web Lock. The other windows are told to read again.
- "Đã đồng bộ" never shows while an item is waiting, refused or not accepted. While a version waits for the running session, S12 says so in its own line.
- **Written by a newer app (QC-17).** An older app never overwrites such a row. The write is refused and not kept in the queue, the draft stays, and the message asks for an update. A newer plan is not treated as deleted. The list on S01 does not show it until the app is updated. *
- **Lost reply, then another edit of the same plan.** The row remembers what was sent without an answer (`sent`, last 5). If the server holds exactly that, it is this device's own version and no question is asked.
- **A write based on an older version than the stored one** is marked `apart`, so a push that finishes meanwhile does not turn it into a follow-up edit.
- **Confirming a deletion** is valid only for the version in the question. If it changed, the question comes again and says so.

## The H01 question from the send queue (F-010)

- It opens on S01 only, also when the data arrives while the user is already there. An open question of another kind comes first. During a session it waits.
- The dialog holds the exact two versions it names. If either changes, it becomes a new question that says so. An answer is written only if the stored row still holds those two versions.
- A dialog that can open by itself ignores answers for half a second, so a tap meant for the screen below does not choose. QC-01 does not list H01. *
- Choosing the other device's version stores it as synced and sends nothing. Otherwise the other device would be asked about its own version.
- Two plans with the same name and rows, or both deleted, count as equal. `by`, `dev` and `made` are not compared.
- No common base, for example after the server was rebuilt: "Giữ cả hai" keeps every exercise of both sides. After a rebuild the other device is asked too. *
- If the server version came from this same device, the text says "ở nơi lưu" and not "máy khác". *
- The question after "Lưu" in S06 and after a workout follows the same rule: it is tied to the version it names.
- An edit saved while the answer before it is still waiting for storage is never dropped. If the answer no longer fits, the next send asks again.

## Schema review

`app/supabase/schema.sql` ran on PostgreSQL 16: grants, row-level security, security invoker, repeated operations and epochs behave as specified. Gap: no storage bucket for photos, now task F-014. Until then a stored photo blocks sign-out, so none is lost.

## Not verified

The Data API and the auth service are emulated. The real Supabase project, Safari and a real iPhone are open.
