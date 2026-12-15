<!--
The hand-written part of the next release: what is new, why it matters, and
what an upgrade needs. It is placed above the list of commits in the GitHub
release and in CHANGELOG.md.

Write below this comment. Use "###" for headings -- "##" is the level of the
version itself. A release with nothing written here is refused. A beta from
dev keeps the text; the stable release from main empties this file again.

Nothing inside an HTML comment is published.
-->

### Dialogs answer to Return

- **Confirmations can be answered from the keyboard.** Return confirms a question where
  nothing is lost, such as writing a record again or taking over a value. Where records
  are deleted, released, parked or taken off a provider, focus starts on Cancel, so Return
  cancels and going ahead takes Tab first. Before, every dialog put the focus on its ×
  button, and Return closed it.
- **"Adopt" and "Change sites" take Return.** Return adopts the entries into the chosen
  site, and in "Change sites" it saves the choice. The question that follows behaves like
  any confirmation: Return goes ahead where nothing is lost, and goes back where records
  would be parked or taken off a provider.

### Fixed

- **Escape in the second step of "Change sites" goes back** to the choice instead of
  closing the dialog and losing it. That step has no × anymore; Back and the confirmation
  are its two ways out.
- **A site in a selection list is ticked with Space only.** Return ticked it too, which
  left the dialog around the list no way to save from the keyboard.

### Dependency updates

- `@stefgo/react-ui-components` 4.12.1 → 4.13.0
