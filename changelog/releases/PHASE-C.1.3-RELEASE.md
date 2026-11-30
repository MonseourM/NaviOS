# NaviOS Phase C.1.3

The compact/mobile Documents search field now receives its own direct 10 px top margin when it is a child of the sticky controls container. C.1.2 placed spacing on the header, but an existing responsive grid/flex rule collapsed that separation. Applying the gutter to the search element itself prevents the Expand, Collapse, and document-count row from touching the search border.
