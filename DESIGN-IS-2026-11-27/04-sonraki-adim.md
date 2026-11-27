```
/make-plan Refine Matematik Bölümü Ders Notları based on a Dieter Rams audit (total 21/30).

Verdict paragraph:
> REFINE — the bones are good; no principle scored 0. Mobile tab overflow, off-scale font sizes and a truncated search placeholder were already fixed.

Keep (do NOT touch): honest copy about local-only storage (footer, index.html); empty/404/no-result states; :focus-visible and prefers-reduced-motion rules in css/stil.css.

Fix in priority order:
1. #9 Environmentally friendly: consider dropping one of three Google Font families (Inter / Fraunces / JetBrains Mono) or self-hosting them. Evidence: index.html font link.
2. #2 Useful: on the course page at ≤720px, the progress summary + two rows of tabs push the notebook ~400px down; consider collapsing the progress summary on mobile. Evidence: css/stil.css .ders-ozet.
3. #7 Long-lasting: tone down the logo text-shadow glow. Evidence: css/stil.css:79.

Out of scope: notebook contents in defterler/, theme colours, account system.
```
