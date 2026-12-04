# Content Governance Readiness — Phase 0.7

Status: readiness assessment only. This document does not implement a CMS, assign reviewers, or approve content.

## Verdict

The governance model is **documented conceptually** in `docs/content/editorial-policy.md`, `docs/content/source-licensing.md`, and `docs/admin-cms-plan.md`, but it is **not operationally implemented**.

- `REVIEWER NOT YET ASSIGNED`
- No production source/license/version snapshot is approved.
- No CMS forms, queues, or reviewer workflow are built.
- No religious content may be published.

## Roles and authority

| Role | Minimum responsibility | Current state |
| --- | --- | --- |
| Content author | Creates drafts; records text, translation, references, and source metadata. | Conceptually defined; no assigned content authors. |
| Translator / content contributor | Supplies translation variants with named translator and methodology. | Conceptually defined; no active production translation work. |
| Editorial reviewer | Checks language, clarity, presentation, and editorial consistency. | Conceptually defined; not assigned. |
| Research Reviewer | Grants religious authenticity approval; must be distinct from translator/content editor. | `REVIEWER NOT YET ASSIGNED` |
| Publication authority | Publishes only after source, license, provenance, reviewer, version, and permission checks pass. | Permission concept exists (`CONTENT_PUBLISH`); no operational publisher assignment. |
| Auditor | Reads immutable review/admin/session audit history. | Audit services exist in foundation; external immutability and operational review remain open. |

Reviewer qualifications and the reviewer-approval process are **not yet defined**. Do not invent credentials or appoint people in this phase.

## Minimum requirements before publishing religious content

1. **Reviewer role**
   - Named Research Reviewer with religious approval authority.
   - Independent from translator/content author.
   - Approval recorded with role snapshot and timestamp.
   - Current state: `REVIEWER NOT YET ASSIGNED`.

2. **Qualifications/approval process**
   - Written qualification criteria for Research Reviewers.
   - Process for appointing, approving, revoking, and expiring reviewer authority.
   - Current state: not documented; outstanding.

3. **Content author**
   - Authenticated actor recorded as creator.
   - Draft includes content type, module, language, canonical text/source fields, and references.
   - Current state: policy/model direction exists; CMS not implemented.

4. **Editorial reviewer**
   - Checks presentation, language, attribution, and separation of evidence types.
   - Cannot grant religious authenticity approval.
   - Current state: conceptually defined; not implemented.

5. **Publication authority**
   - Server-enforced `CONTENT_PUBLISH` permission plus `assertCanPublishContent`.
   - Publication requires verified source/license/provenance/reviewer/version records.
   - Current state: server policy exists; no real content can pass the gate.

6. **Source verification**
   - Source must be `VERIFIED`, with source name, author/institution, publisher, edition, rights holder, license, attribution text, usage permissions, source URL, and verification status.
   - Current state: only demonstration placeholder source/license; no production source approved.

7. **Translation edition identification**
   - Named translation, edition, translator/publisher, version/date, language, and license.
   - Translator must not approve their own translation.
   - Current state: QuranEnc candidate recommended; exact edition not selected.

8. **Provenance requirements**
   - Provider, edition/resource ID, source URL, license URL, version/date, fetched timestamp, checksum, attribution text, reviewer ID, and publication status.
   - Current state: specified in Phase 0.6; not implemented in data records.

9. **Version tracking**
   - Immutable `ContentVersion` created at draft and publish.
   - Published canonical text cannot be edited in place.
   - Current state: schema model exists; no approved production version snapshot.

10. **Correction history**
    - Public correction submissions are evidence intake only.
    - Corrections never directly modify published content.
    - Current state: policy documented; emergency correction process not fully specified; outstanding.

11. **Approval records**
    - Review and publish transitions write `ReviewAudit`.
    - Privileged mutations write `AdminAuditLog` in the same transaction.
    - Current state: services/models exist; workflow UI/implementation absent.

12. **Audit trail**
    - Append-only from application perspective.
    - Store hashed IP/user-agent; never log credentials/tokens/secrets.
    - Current state: foundation services exist; external immutability/retention is deferred.

13. **Content status lifecycle**
    - `editorial-policy.md:33-35`: `draft -> translated -> referenced -> reviewed -> approved -> published -> archived`.
    - `admin-cms-plan.md:83`: `DRAFT -> IN_REVIEW -> APPROVED -> PUBLISHED -> ARCHIVED`, rejection returns to `DRAFT`.
    - Current state: documented, not operationally implemented.

14. **Rejection workflow**
    - Rejection returns item to `DRAFT`, retains review history, and records evidence.
    - Current state: documented in `admin-cms-plan.md:98`; not implemented.

15. **Re-review workflow**
    - Source version, translation version, or content change requires re-review and a new version snapshot.
    - Current state: Phase 0.6 specification requires it; not implemented.

16. **Emergency correction process**
    - Not fully specified.
    - Must define who can temporarily unpublish, who approves replacement, required audit records, and re-review path.
    - Current state: outstanding.

17. **Separation of evidence**
    - Quranic text, Hadith text, translation, transliteration, scholarly interpretation, editorial explanation, and opinions must remain separate entities.
    - Current state: policy and schema intent exist; no production content to validate end-to-end.

## Operational gaps

- No reviewer assigned or qualification process.
- No approved production source/license/edition/checksum/attribution records.
- No CMS implementation.
- No operational enforcement of rejection, re-review, or emergency correction.
- No published content to test provenance and separation end-to-end.
- No governance sign-off for launch.

## Conclusion

Governance requirements are documented well enough to specify future work, but not well enough to publish religious content. The next implementation of governance must precede any content ingestion/publication, and must be separately authorized.

No content publication is currently permitted.
