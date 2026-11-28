# Alert: intentional differences

- Tinted fill only (AlignUI light); no white "stroke"/floating variant (Untitled) and no solid "filled" variant: DESIGN.md puts status banners on the subtle tints and the solid status fills fail contrast for long text.
- No "feature" status (AlignUI): four meanings only, matching Badge and Toast.
- No sizes (AlignUI xsmall/small): one size, 14/20 text, so it lines up with Badge and Toast.
- Icon without Untitled's featured ring: plain 20 status icon (D-C1), as AlignUI.
- Visually hidden status word before the message (not in either reference): status never relies on colour or icon.
- Title is caption-bold (700) where AlignUI uses 500 and Untitled 600: RSSB type scale has no 600 caption.
