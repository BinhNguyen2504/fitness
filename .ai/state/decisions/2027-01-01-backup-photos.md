# G7-5d, G7-5e: backup, restore, sign-out and photos where the specification leaves room

- **Date:** 2027-01-01. **Tasks:** F-011, F-014. Approved rules: `docs/06-architecture.md` 8 and 8.1, `docs/screens/S12`. Show the items marked * to the owner in phase 7.

## Backup and sign-out

- **What the file covers** is recorded by content, not by write id: a hash of each document, draft, question and photo that exists only on this device. Any later change uncovers that item and sign-out is blocked again.
- **Before the file is made,** waiting writes are flushed. An item still waiting counts as covered only if the stored version is in the file too.
- **Closing the share sheet** is not a saved file. If the browser asks for a fresh tap because making the file took long, the file is kept for two minutes and the text asks for a second tap. The file may then miss an edit made in between; sign-out stays blocked for it.
- **A file that could not be loaded again is not made.** If a draft is too long, the message names it.
- **"Gửi rồi đăng xuất"** can be left with "Ở lại" at any time. The upload goes on, the sign-out does not. *
- **Server found empty.** The mark that blocks sign-out is removed in the same transaction that queues everything again.
- **A question about a deleted plan** cannot be shown by S01, so it does not block sign-out.

## Restore

- Every document, draft and question is checked with the rules of `check.js` before the preview. One bad item refuses the whole file and changes nothing.
- Restoring merges by the same rules as sync and never overwrites a newer version in silence.

## Photos

- `app/supabase/photos.sql` creates a private bucket with policies per user folder. **Running it on the real project needs the owner.**
- A photo is sent before the document that names it. A photo id is never reused, so "already there" counts as sent.
- **The photo store refuses for good** (bucket missing, no permission): only the exercises with new photos stay behind and S12 says so. Sessions and plans are still sent.
- "Gửi lại tất cả" also sends the photos again.
- **Limit:** if only the photo store loses files while the database keeps its rows, no device notices. The device that made the photo still has it, and a backup holds it.
- "Tập khi mất mạng" in S12 lists what the coming sessions still miss and offers "Tải ngay". *

## Navigation

- A second step back within a second of an unfinished one is ignored. Without this, a tap on back at the moment S10 left by itself closed the app. Found by `test/fuzz.mjs hai 250 110872`.

## Not verified

Real Supabase Storage, Safari's share sheet, a real iPhone.
