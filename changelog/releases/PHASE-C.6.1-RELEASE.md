# NaviOS Phase C.6.1 — mobile TV switcher isolation

TV mode now explicitly removes the mobile Library/Player/Context switcher from layout, painting, hit testing, and reserved height. On true mobile widths the TV transport uses 8 px side insets and a 10 px safe-area-aware bottom inset, while the video reserves 82 px for the transport. Ordinary mobile workspace navigation is unchanged outside TV mode.
