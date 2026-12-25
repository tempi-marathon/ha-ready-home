# Panel UI components (maintainers)

The Ready Home panel is built with the shared package `@tempi-marathon/ha-panel-ui`. Callouts,
dialogs, sheets, buttons, cards and similar parts should come from that package, so the panel looks
and behaves the same as the other panels that use it.

## When the package is missing something

Do not build a custom version on your own. Stop and ask the owner. They pick one of two routes:

1. **Add it to the package.** The component is built in the package and then used here.
2. **Fix it locally.** Add a short code comment saying what the package lacks and why this is local,
   and mention it in the PR description so it can move into the package later.

No silent workarounds. Plans (`specs/*/plan.md`) list, for each UI part, the package component it
uses, or why none fits and which route was chosen.
