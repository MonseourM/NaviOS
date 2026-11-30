# Phase A audit register

Severity: P0 data loss/corruption/app cannot launch; P1 blocked workflow or unrecoverable state; P2 visible bug with workaround; P3 visual/polish defect; P4 enhancement.

| ID | Area | Severity | Environment | Storage impact | Status | Evidence / reproduction | Expected | Actual | Regression test |
|---|---|---|---|---|---|---|---|---|---|
| A-001 | Workspace status | P2 | Both; desktop/mobile | None | Fixed in Phase A | Open any app window. Previous status pill floated above the window. | Status is reachable without covering app content. | Status obscured content because it used a fixed overlay. | `tests/phase-a/phase-a-static-check.py` confirms dock mounting and non-fixed dock CSS. |
| A-002 | NaviWriter | P0 | Both | Possible workflow loss | Monitoring | Launch `navi://writer`; verify all local entry assets and app mount. | App opens. | Previously reported not opening; complete payload now included. | Static asset-reference validation plus runtime launch test required. |
| A-003 | NaviPlayer | P0 | Both | Media access may be unavailable | Monitoring | Launch `navi://player`; verify all local entry assets and app mount. | App opens. | Previously reported not opening; complete payload now included. | Static asset-reference validation plus runtime launch test required. |

Add findings without rewriting IDs. Runtime-only defects remain unconfirmed until reproduced in an actual target browser.
