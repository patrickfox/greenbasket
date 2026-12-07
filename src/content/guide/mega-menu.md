---
id: mega-menu
title: Mega menu
wcag: ["1.4.13", "2.1.1", "2.4.3", "2.4.7", "4.1.2"]
apg: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/
audiences: [design, dev]
pages: [home]
status: draft
---

## What it is

A navigation bar where each top-level category is a button that opens a large panel of grouped links, often with a promotion beside them. It's a set of disclosures (show and hide), not an application menu.

## Requirements

- Both: Each category opens with a button that works with a mouse, touch and the keyboard, not with hover alone. (WCAG 2.1.1)
- Dev: The button exposes whether its panel is open, with `aria-expanded` or by pointing at its panel with `popovertarget`. (WCAG 4.1.2)
- Dev: An open panel comes right after its own button in the focus order, so Tab moves from the button into its links. (WCAG 2.4.3)
- Dev: Escape closes the open panel. (APG)
- Both: If hover opens a panel, the pointer can move into the panel without it closing, and Escape closes it without moving the pointer. (WCAG 1.4.13)
- Design: Category buttons and panel links show a visible focus indicator. (WCAG 2.4.7)

## What's broken here

### Home page

#### Inaccessible version

- The open panel is placed after the last category button, not after its own button, so pressing Tab on an open Shop menu moves to the next category button instead of into Shop's links.

#### Accessible version

- Each panel is a popover placed right after its button, so Tab moves from the button straight into its links.
- Escape or a click outside closes the open panel (light dismiss, built into the Popover API).
- When focus leaves an open panel, the panel closes.
- Panels open and close only with their button, so nothing appears or disappears on hover.

## Common mistakes

### Designers

- Panels that open on hover only, with nothing to press on touch screens or with the keyboard.
- Category labels that look the same whether they open a panel or go to a page, so people can't tell which is which.

### Developers

- One shared panel rendered at the end of the menu bar, which breaks the focus order.
- `role="menu"` and `menuitem` on site navigation. Those roles are for application menus, change how the keys are expected to work, and hide the links' normal behavior.
- `aria-expanded` on a wrapper element instead of the button, or never updated when the panel closes.

## How to test

### Keyboard

1. Tab to the Shop button and press Enter. Its panel opens.
2. Press Tab. Focus moves to the first link in Shop's panel.
3. Press Escape. The panel closes.

### Checklist

- [ ] Every category button and panel link has a visible focus indicator.
- [ ] The button's expanded state changes when its panel opens and closes (check the browser's accessibility tree).
- [ ] Tab from an open category button reaches that panel's links next.
- [ ] Escape closes the open panel.
- [ ] If hover opens panels, the pointer can move into a panel without it closing.

## Screen reader notes

Not yet tested.

## Code

### Inaccessible version

```excerpt megamenu/shared-panel
```

### Accessible version

```excerpt megamenu/popover-panel
```
