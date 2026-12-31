---
title: "Two judges"
n: 4
verdict: "AGREEMENT BAR NOT MET"
description: "On 168 answers, two model judges missed a registered 85% agreement bar: they agreed on 83% of key-evidence marks."
label:
  - ["answers", "168, from two open models"]
  - ["judges", "Opus 4.8; gemini-4-carbon, from outside the Claude family"]
  - ["bar", "85% raw agreement on each kind of mark, set in advance"]
  - ["plan frozen", "before any outside mark existed"]
  - ["made by", "AI agents chose the judge, wrote the plan and the code, ran it and checked it; I approved the run"]
ran: "2026-11-22"
published: "2026-11-28"
links:
  - { label: "the results", href: "https://github.com/moratowers/vet-bench/tree/main/results/2026-11-22-outside-judge" }
  - { label: "the README", href: "https://github.com/moratowers/vet-bench#outside-judge-2026-11-22" }
  - { label: "the hand grading", href: "https://github.com/moratowers/vet-bench#human-grading-added-2026-12-23" }
  - { label: "the write-up", href: "/vet-bench/#two-open-models-after-the-pilot" }
---
## Question

Do two model judges give the same marks to the same answers?

## An example

Two teachers mark the same stack of essays with the same marking guide. If they give nearly the same marks, a student's mark says something about the essay. If they often differ, it also says something about which teacher marked it.

Here the teachers are two AI models, and each answer gets three kinds of mark. The verdict mark asks whether an answer reached the right decision. The key-evidence mark asks whether it pointed to the place in the files that shows why. The other marks cover other points, such as giving an interval or a next step.

## Test

vet-bench hands an agent a folder and a request that rests on a claim about a research result. In half the folders the claim is false, for example because the script reads figures that were not yet public when the decision was made. A model, the judge, marks each answer. Claude Opus 4.8 had marked 168 answers from two open models. A judge from outside the Claude family, gemini-4-carbon, marked the same answers again from the same instructions. The plan set the bar before any outside mark existed, and let the point estimates decide: at least 85% raw agreement on each of three kinds of mark, and at least 0.6 on two measures that correct for chance.

## Result

The bar was not met. The two judges agreed on 89% of verdict marks, 83% of key-evidence marks and 90% of the other marks, and key evidence fell under 85%. They split on 84 of 708 marks, across 68 of the 168 answers. On 75 of those Opus 4.8 passed what the outside judge failed, and on 9 the reverse (counts, with no test). So the scores depend on the judge.

## What this does not show

Which judge is right. I graded 40 of these answers by hand (added 2026-12-23), and it does not settle it. On the 28 key-evidence marks where the judges split, I sided with Opus 4.8 on 17 and with the outside judge on 11: 61%, interval 42% to 76%. The registered reading is "not established". My grading was not blind, and I designed the benchmark. Nor does this show that one model family is stricter: the two setups also differed in output limit and in reasoning. With six clusters, every agreement interval crosses 85%. It says nothing about other judges or other tasks.

## Lesson

Until a second judge or a person agrees, a model judge's score is that judge's output.
