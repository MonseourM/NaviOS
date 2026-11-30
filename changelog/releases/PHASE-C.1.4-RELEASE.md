# NaviOS Phase C.1.4

The Documents controls/search separation no longer depends on CSS margins. A dedicated, noninteractive 10 px block now exists in the markup between the controls row and search input. Its block, flex, and grid dimensions are fixed, preventing responsive rules from collapsing the gap.
