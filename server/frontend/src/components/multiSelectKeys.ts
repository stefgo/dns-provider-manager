/**
 * Which key ticks a row of `MultiSelectField`: Space, as on any checkbox.
 *
 * Return used to tick it too. It does not anymore, because the list sits in dialogs whose
 * Return is their primary action -- "Save" in the sites dialog -- and a row that took
 * Return for itself would leave that action unreachable from the keyboard: focus starts
 * on the first row.
 */
export const isRowToggleKey = (key: string): boolean => key === " ";
