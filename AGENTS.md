# Architecture notes

- Keep public marketing pages separate from the protected `/admin` workspace so client visitors never enter internal operations.
- Store persistent workspace records in Lovable Cloud with access enforced by database row policies; never trust browser state for authorization.
- Store staff profile details separately from role assignments; maintain all privilege levels only in `public.user_roles`.
- Keep dashboard preview fixtures isolated from Cloud-backed records so the review interface never implies unsaved changes are persistent.