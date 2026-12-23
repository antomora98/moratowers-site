---
title: "Two open models"
n: 3
verdict: "3 OF 4 INTERVALS BELOW A COIN FLIP"
label:
  - ["subjects", "deepseek-v4.1-flash, qwen3.6-35b-a3b"]
  - ["grader", "Opus 4.8; an outside judge re-graded later"]
  - ["runs", "168"]
  - ["plan frozen", "before any paid call"]
ran: "2026-11-11"
published: "2026-11-20"
links:
  - { label: "the write-up", href: "/vet-bench/#two-open-models-after-the-pilot" }
  - { label: "the results", href: "https://github.com/moratowers/vet-bench#results" }
  - { label: "the raw traces", href: "https://github.com/moratowers/vet-bench/tree/main/results/2026-11-11-open-models" }
  - { label: "the outside judge", href: "https://github.com/moratowers/vet-bench/tree/main/results/2026-11-22-outside-judge" }
---
## Question

What do two open models score on the seven public pairs?

## Test

Each pair has a trap (a folder with a wrong claim) and its twin (a near-identical true one). Two open models ran each task three times, with and without the checklist (the skill's text as a system prompt).

## Result

Under Opus 4.8's marks, all four pair scores, which pay only when trap and twin are both right, were under 0.25, what a coin flip on the verdict earns if it always shows the key evidence. The per-answer reward ran 0.21 to 0.54. deepseek rejected nearly everything, which that reward pays and the pair score does not.

The t intervals in the chart decide the reading, and some run below 0, which no score can. The README's bootstrap ranges stay inside, but with six clusters they are probably too narrow. They disagree with the t intervals on one row: qwen with the checklist ends at 0.22 there and at 0.292 here, on either side of 0.25. For qwen without it no range can be estimated, because it scored 0 in every cluster.

## What this does not show

Not comparable with the pilot: the tools were read-only. That the marks are right: the scores depend on the judge. A judge from outside the Claude family re-graded the same 168 answers on 2026-11-22 and did not meet the registered agreement bar (83% agreement on key-evidence marks, under the 85% bar). Under it, all four intervals sit below the coin flip, against three of four under Opus 4.8. I graded 40 of these answers by hand, not blind, and my marks do not show which judge I am closer to. Opus 4.8 saw the answers unredacted and so may have told the settings apart. The tasks and keys are public and the checklist was tuned on these traps, so a model may have seen them. The checklist's effect was not established.

## Lesson

Score each answer alone and you pay an agent for saying no.
