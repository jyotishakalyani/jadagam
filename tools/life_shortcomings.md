# Known shortcomings of the predictions, found on known lives

The charts and their facts are in `tools/life_charts.json`. `node tools/life_check.mjs` checks every topic verdict,
flag and dated event against them, and rewrites the status table at the bottom of this file: an entry turns to
"fixed" when the check passes, and back to "open" if a later change breaks it again.

Caution: two lives are few. A fix should be a general rule that the classical texts support, not a tweak that
makes one chart come out right; check that the grading over the 60 reference charts stays balanced
(`node tools/verdict_calibrate.mjs`, `node tools/conditions_check.mjs`) after any change.

| Id | Found on | Shortcoming | Likely cause |
|---|---|---|---|
| SH1 | Sri Aurobindo | Parents comes out favourable, with minor setbacks. In life his mother was insane, and he was parted from both parents at 7 and lost his father while abroad. | The exalted 9th lord Guru in the Lagna outweighs Chandra, the karaka of the mother, afflicted by Shani in H6. The karakas of the parents weigh too little against the bhava lords. Update 2027-01-01: natural karakas now weigh as much as the bhava lords (BPHS), but Parents did not move, because the Real strength rates Chandra 99% (strong) despite Shani's affliction in H6; the affliction of the mother's karaka needs to count in its strength. Later the same day: a BPHS affliction now always lowers strength (Chandra 99% to 91%), but the parivartana with exalted Guru (+35) keeps Chandra strong, so Parents is still too good. |
| SH2 | Sri Aurobindo | No serious or caution flag for Enemies, though he was arrested and spent a year in jail. | The Lagna lord Chandra with the 8th lord Shani in H6 is not a flag: the rules fire only for a graha that is outright weak, and Chandra scores moderate. |
| SH3 | Sri Aurobindo | No flag for Parents, though his mother was insane. | Same as SH2: Chandra, the karaka of the mother, is afflicted in a dusthana but scores moderate. |
| SH4 | Sri Aurobindo | (Fixed by the arudha padas: Ketu in the 2nd and Rahu in the 8th from the upapada.) Marriage was only mixed, leaning difficult; in life the couple were apart after 1910 and never met again. | The 7th lord Shani in H6 and Mangal aspecting H7 are outweighed by the Dara karaka Surya exalted in the D9. |
| SH5 | Sri Aurobindo | Spiritual life (Other) only favourable, with minor setbacks, for one of the great yogis of his age. | The grading is relative (about 1 chart in 10 reaches favourable), and no rule looks for the classical marks of renunciation (Ketu, the 12th, Shani-Chandra links). |
| SH6 | Sri Aurobindo | Career difficult; misses his world fame as leader and philosopher. | Career reads the D10 and the 10th lord (debilitated Mangal) only; fame and status (Surya in its own rasi, yogas) are not weighed. |
| SH7 | Mohandas Gandhi | Parents favourable; he lost his father at 16 and his mother at 21, while abroad. | As SH1: the parents' karakas and the timing of the loss are not weighed. |
| SH8 | Mohandas Gandhi | Spiritual life (Other) only favourable, with minor setbacks, for the Mahatma. | As SH5. |
| SH9 | Mohandas Gandhi | The dasa at his mother's death (Shukra–Guru) has no link to the 4th, 5th or 10th or to Chandra. | Not every event will show by these simple house links; kept to see if better timing rules catch it. |
| SH11 | Mohandas Gandhi | The dasa at his father's death (Shukra–Mangal) has no link to the 9th, 10th or 3rd or to Surya. | As SH9. |
| SH12 | Mohandas Gandhi | The dasa at his six-year prison sentence (Mangal–Chandra, 1922) has no link to the 6th, 8th or 12th or to Shani. | As SH9; imprisonment may need the 12th from the arudha or the 22nd drekkana. |
| SH13 | both | The timing test proves little: the hits (9 of 12) are no more than luck would give (8.8), because each event's set of grahas covers half the chart or more. | Timing needs sharper rules — the sub-period of the most specific graha, transits of Shani and Guru, or other dasa systems — before hits mean anything. |
| SH14 | Sri Aurobindo | After the arudha padas were added, Enemies moved from mixed, leaning difficult, to mixed: Mangal in the 3rd from AL reads as victory over rivals. Partly true (he was acquitted and evaded later cases), but the year in jail is not weighed. | The arudha shows how the struggle looked to the world (he won); the jail itself (Chandra and the 8th lord Shani in H6) is not yet a flag — see SH2. |
| SH15 | Ronald Reagan | Wealth comes out difficult for a wealthy film star and politician. | Not yet looked into. |
| SH16 | Ronald Reagan | Children comes out difficult; in life one child died at birth and some relations were strained, but he raised four children — expected mixed. | Not yet looked into. |
| SH17 | Ronald Reagan | Health comes out mixed, leaning difficult, for a man who survived being shot and lived to 93. | Not yet looked into. |
| SH18 | Ronald Reagan | Enemies comes out favourable with minor setbacks; expected mixed (an assassination attempt). Arguably right — he survived and won his elections by landslides — but kept as recorded. | The expectation may be too cautious; check against more lives before changing either. |
| SH19 | Ronald Reagan | The dasa when he became President (Shani–Shani, January 1981) has no link to the 10th, 1st or 11th, Surya or the AmK by these simple rules. | As SH9: timing needs sharper rules. |
| SH20 | all three | The marriage window misses the date of the first marriage in every life: Sri Aurobindo 1901 (window Surya–Surya, 1896), Gandhi 1883 (main 1889–1892, early 1879–1882), Reagan 1940 (main 1935–1936, early 1926–1927). Births before 1970 are read with lower ages (main window 18–32, early possibility from 12, against 21–36 and 15 for later births), since people married younger then; Gandhi married at 13. | The window takes the first clearly favourable period linked to marriage, which often comes too early; as SH13, timing needs sharper rules (the Dara karaka's and 7th lord's own sub-periods, Guru's transit over the 7th, or Vimshottari pratyantardasas). |
| SH10 | all | The timing lines quote today's transits (2026 and later) even for a native who has died. | The site has no date of death and reads transits from today. |

<!-- status:start -->
Last run 2027-01-01: topics and flags 19/34 as expected; events 14/18 hit (13.5 expected by luck).

| Id | Status | What the run found |
|---|---|---|
| SH1 | open | Sri Aurobindo Parents: strong, expected mixed/mixed-/weak/challenging |
| SH2 | fixed | Sri Aurobindo Enemies flag: serious |
| SH3 | open | Sri Aurobindo Parents flag: none |
| SH4 | fixed | Sri Aurobindo Marriage: weak, expected weak/challenging |
| SH5 | fixed | Sri Aurobindo Other: strong, expected strong |
| SH6 | open | Sri Aurobindo Career: mixed-, expected mixed/mixed+/good/strong |
| SH7 | open | Mohandas Gandhi Parents: good, expected mixed/mixed-/weak/challenging |
| SH8 | open | Mohandas Gandhi Other: good, expected strong |
| SH9 | open | Mohandas Gandhi mother's death: Shukra–Guru |
| SH10 | open | Sri Aurobindo: timing texts quote 2027, 2026, after death in 1950; Mohandas Gandhi: timing texts quote 2026, 2027, after death in 1948; Ronald Reagan: timing texts quote 2027, 2026, after death in 2004 |
| SH11 | open | Mohandas Gandhi father's death: Shukra–Mangal |
| SH12 | open | Mohandas Gandhi six-year prison sentence: Mangal–Chandra |
| SH13 | open | 14 of 18 hits against 13.5 by luck |
| SH14 | fixed | Sri Aurobindo Enemies: mixed-, expected mixed-/weak/challenging |
| SH15 | open | Ronald Reagan Wealth: challenging, expected strong/good/mixed+ |
| SH16 | open | Ronald Reagan Children: challenging, expected mixed/mixed-/mixed+ |
| SH17 | fixed | Ronald Reagan Health: mixed, expected strong/good/mixed+/mixed |
| SH18 | open | Ronald Reagan Enemies: strong, expected mixed/mixed+/mixed- |
| SH19 | open | Ronald Reagan becomes President: Shani–Shani |
| SH20 | open | Sri Aurobindo married 1901: main Surya–Surya 1896–1896, early none; Mohandas Gandhi married 1883: main Shukra–Guru 1889–1892, early Shukra–Shukra 1879–1882; Ronald Reagan married 1940: main Chandra–Shukra 1935–1936, early Surya–Shukra 1926–1927 |
<!-- status:end -->
