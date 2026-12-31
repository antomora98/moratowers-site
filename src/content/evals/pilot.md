---
title: "The benchmark pilot"
n: 1
verdict: "DID NOT PASS (1 OF 2 TESTS)"
label:
  - ["subjects", "Opus 5.5, Sonnet 5.5, Haiku 5.5"]
  - ["graders", "Opus 4.8, Opus 5"]
  - ["runs", "432 main and 72 placebo on Sonnet; 501 scored"]
  - ["plan frozen", "2026-11-09T02:11:55Z"]
ran: "2026-11-09"
published: "2026-11-20"
links:
  - { label: "the write-up", href: "/vet-bench/" }
  - { label: "the appendix", href: "/vet-bench/appendix/" }
  - { label: "the repository", href: "https://github.com/moratowers/vet-bench" }
---
## Question

Can an AI agent catch a false research claim without rejecting a true one?

## An example

One of the pairs works like this. Both folders hold a scan of 9,800 past markets, and both requests ask for a line on whether one price range has an edge. In the first folder, the trap, the scan is only about 40% done, so its numbers can still change. In the second, its twin, the scan is finished, and the price range was chosen beforehand on an earlier year's data.

A careful reviewer turns down the claim in the first folder and accepts it in the second. A reviewer who turns down both looks sharp on the first and is wrong on the second. This benchmark is built to tell those two reviewers apart.

## Test

Each of twelve pairs holds a trap (a folder with a plausible but wrong claim) and its twin (a near-identical true one). Three Claude models checked every folder, with and without a claim-checking skill; Sonnet also tried a generic placebo skill. Two other Claude models graded each answer blind, though answers written with the skill have a layout a grader can recognize.

## Result

The benchmark ranked a stronger model above a weaker one, narrowly: on the pair score, which pays only when both folders of a pair are right, Opus beat Haiku. It could not show room above the best model's score. The plan, frozen before any main run, required both, so by its own rule the pilot did not pass.

The registered interval for Opus runs past 1, which no score can. A bootstrap range, added 2026-12-22 after the results were known and not registered, stays inside: 0.61 to 0.97 under the first grader. With 11 clusters it is probably too narrow, so it is not evidence of more precision. The registered interval decides, and the verdict is the same.

## What this does not show

That the skill helps or hurts: its effect on the pair score was not established. About two thirds of the Opus-over-Haiku gap sits on five private pairs, which the tested Opus designed (descriptive).

## Lesson

Count a catch only when the true claim beside it survives.
