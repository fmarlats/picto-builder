# Picto Builder visual review

The acceptance criteria were recognizable game artwork, a clear first action,
visible section controls, reachable footer links, unobstructed icons and
compatible build links.

## Local verification

Chrome 159 loaded the Vite development server and the static build from
`npm run preview`. External HTTPS requests were blocked during the UI checks.
The widths tested for horizontal overflow were 320, 360, 375, 390, 412, 580,
600, 768, 821, 900, 1101, 1280 and 1487 CSS pixels.

- Opening the root page showed six characters. Choosing one opened Skills.
  Browsing without a character opened the inventory. Switching characters
  removed skills and preserved the selected Lumina.
- All six portrait images, 163 skill images and 233 Picto rows decoded in
  Chrome. See the [artwork sources](README.md#artwork-sources) for the
  distinction between individual glyphs and 23 category images.
- At 1440 and 375 pixels wide, selecting Maelle and Burning Canvas, then
  searching for “burn”, returned 16 of 233 items. Equipping Burn Affinity at
  level 30 and adding Burning Shots produced the expected share URL.
  Toggling between Picto and Lumina, adding AP Discount, filtering to the
  three selections, editing notes, reopening the link and resetting passed.
- All six Popular Builds opened in Summary and preserved their selections
  and notes when shared again. A link without a character also round-tripped.
- At 1204 × 525, the closest Source icon was about 16 CSS pixels inside
  the scrollable content edge with default scrollbars and with a forced
  17-pixel scrollbar. The narrow layout placed Source below each description.
- At 667 × 320 a fixed footer initially left almost no space for the summary.
  Short screens now scroll the whole builder. The footer was reachable at
  the end of the page and the document fit the viewport width.

These checks used browser viewport emulation. Native mobile browsers and
operating-system scrollbar animations were outside this test.
