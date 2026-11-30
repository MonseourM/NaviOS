# NaviOS Phase C.1.1

This corrective build removes the remaining live B.7 stage watermark created by `phase-b6-runtime.js` while preserving its Documents-header repair observer.

NaviWriter's true-mobile document cards are reshaped to match the supplied compact reference: 8 px vertical card padding, a 10 px radius, a narrow disclosure gutter, icon/title/count/status on one row, and clipped 9 px metadata beneath. Nesting and connector geometry remain visible. The rules apply only below 720 px while `data-layout-mode="mobile"` is active, so desktop and compact workspace layouts are unchanged.

NaviWriter iframe, stylesheet, runtime, and service-worker cache generations were advanced to C.1.1 for Chromium cache replacement.
