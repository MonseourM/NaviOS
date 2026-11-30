# NaviOS Phase F.1 and F.2

Windows now maintain logical normal bounds independently from temporary host constraints. Desktop host shrinkage clamps only enough geometry to keep a title edge reachable; the saved normal width, height, and position are not overwritten while constrained. When space returns, the logical bounds return. Maximized windows recalculate against every host resize. Mobile is a distinct full-screen stack model.

A debounced root ResizeObserver drives reflow. Per-app minimum sizes protect NaviWriter, NaviPlayer, and NaviCamera. Each window is a CSS query container, allowing shell controls and Settings to respond to the actual app container rather than only the browser viewport.

Settings now includes Window management. The upper title bar can be shown or hidden independently for NaviWriter, NaviPlayer, NaviCamera, NaviPhotos, Files, Settings, NaviStatus, and Navigator. A small top-center reveal tab remains available on hidden-bar windows so the choice is reversible without reopening Settings. Preferences persist locally.
