# Module 06 — ECI — Sample Input Documents

Chat prompts and optional attachments for **Engineering Copilot Intelligence**.

**Status:** Reminder only — input files not yet created.

**Module doc:** [06-eci.md](../../modules/06-eci.md) · **Master tracker:** [../SAMPLE-INPUT-INDEX.md](../SAMPLE-INPUT-INDEX.md)

---

## Files to create

| Priority | File | Role |
|----------|------|------|
| 1 | `prompts.md` | Ready-made prompts per response mode |
| 2 | `BC7-GCDU-attach-PSV-excerpt.md` | PSV table attach — review mode demo |
| 3 | `BC7-GCDU-attach-TEG-spec-excerpt.md` | TEG 99.5% vs 99.7% — decision support demo |

---

## Suggested prompts (`prompts.md`)

| Mode | Example prompt |
|------|----------------|
| General Q&A | "What are API 521 requirements for blocked outlet on CT-7100?" |
| Engineering review | "Review attached PSV excerpt for relief conservatism vs P&ID Rev B." |
| Decision support | "TEG purity 99.5% in design basis vs 99.7% in project spec — options?" |
| Troubleshooting | "High dew point on DEH-7200 after compressor trip — root causes?" |
| Deliverable draft | "Draft a TQ to vendor on compressor spare rotor per MR-COMP-0001." |

---

## Upload in Petrolenz

1. Login → **ECI** (`/dashboard/eci`)
2. Set **Discipline:** Process · **Mode:** per prompt table
3. Attach excerpt file when prompt says "attached"
4. Send → review structured response → session auto-saves

---

## Demo continuity

Reuse Module 01 issues: PSV-7102 mismatch, TEG purity, missing TEG calc BC7-GCDU-PR-CALC-TEG-0001.
