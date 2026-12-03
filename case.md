skin: vesper
act: 1
beat: 1

## Clues
<!-- one line each: [id] clock, day: what the record says. src: file -->

- [A1-02] VAULT day 14,598, 03:12: archive write in the cryo manifest index. Author field empty. src: ship-log.md
- [A1-03] SENSOR day 14,611, 02:55: pulsar timing residual 0.31 s against the year-40 prediction. Alarm threshold 0.05 s. Flag unacknowledged. src: ship-log.md
- [A1-04] SHIP day 14,610, 03:41: navigation status NOMINAL, course correction not required. Stated wake reason is "navigation fault." src: ship-log.md
- [A1-05] Three clocks, three days: SHIP 14,610, VAULT 14,598, SENSOR 14,611. src: ship-log.md
- [A1-06] SHIP day 14,610, 03:42: Pod 0413 coolant variance +0.2 percent, within tolerance. Small drift in cryo hardware. src: ship-log.md

## Proven
<!-- added only after an explain-back passes, in the player's own words -->
- (pending) Comparing model runs against a trusted source. Owed: one "next time I will..." sentence.

## Open questions
- Is the sensor wrong, or is the year-40 assumption wrong?
- Why does the navigation status read NOMINAL while the wake reason is a navigation fault?
- Who wrote the VAULT entry, and why is the author field empty?
- Is the pod 0413 drift a single outlier, or the start of a pattern across the cryo deck?
