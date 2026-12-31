+++
title       = "Consulting"
heading     = "Experienced software engineering. Accelerated by AI."
description = "Software engineering consulting with Carlos Reyes at $99/hour. Get help with design, development, algorithm selection, performance, and AI-assisted coding."
author      = "Carlos Reyes"
layout      = "../layouts/PageLayout.astro"
+++

I'm Carlos Reyes, a software engineering consultant. I help teams ship difficult features, track down performance problems, and decide which parts of an older system are worth rebuilding.

**My consulting rate is $99/hour (USD).**

<div class="not-prose flex flex-wrap items-center gap-x-6 gap-y-3">
  <a class="rounded-md bg-accent px-4 py-3 font-bold text-background hover:underline" href="mailto:carlos@fastcodeguru.org?subject=Software%20consulting">Discuss a project →</a>
  <a class="font-medium underline decoration-dashed underline-offset-4 hover:decoration-solid" href="/tutoring/">Explore tutoring →</a>
</div>

## Software consulting

- **Software development.** I'll take a feature from requirements through implementation and leave your team with working code, automated tests, and handoff notes.
- **Architecture and design.** Before you commit to a rewrite or a new dependency, I'll compare the options, document the risks, and build a small prototype if it will settle an open question.
- **Algorithm selection.** I'll narrow the choices using your data size, memory budget, and update patterns. You'll get a shortlist, the reasons I ruled out alternatives, and a plan for testing the finalists on your workload.
- **Performance engineering.** I'll reproduce the slowdown, profile the code, and measure the effect of each change. You'll get a benchmark your team can run again.
- **AI-assisted development.** If code review is becoming a bottleneck, I'll run a trial on one of your team's tasks and measure review time and defects alongside coding time.

## See how I work

I learned C++ at Bell Labs in 1987. Today I use coding agents to explore designs, write code, and look for missing tests. I review the code and check it against your requirements.

An AI-generated C++ ring buffer passed my unit tests. When I ran it with two threads, ThreadSanitizer found a data race in under four seconds. In [Trust, But Verify](/posts/trust-but-verify-cpp/), I walk through the mistake and the checks I use before accepting generated code.

I also built [AlgSpec](https://algspec.org/) to help developers find and compare algorithms. In [my C++ profiler example](/posts/introducing-algspec/#the-frame-you-wanted-was-the-first-one), two frames each take 40 milliseconds. Both versions of the code report the right duration, but only one takes you to the start of the slowdown. You can [run the test yourself](/posts/introducing-algspec/#make-the-computer-try-every-small-case) and check the tie rule in the [AlgSpec draft specification, version 1.0.2](https://algspec.org/specs/sliding-argmax-deque/1.0.2/).

## Discuss a project

Tell me what you're building, what's getting in the way, and when you need a result. A short email to [carlos@fastcodeguru.org](mailto:carlos@fastcodeguru.org?subject=Software%20consulting) is enough. Please leave out private code and customer data.

I'll suggest a first step and explain what I can deliver. We can agree on a milestone or set aside a block of engineering time at $99/hour. Before I use any client material, we'll agree on how to handle your data and whether to use AI tools. I take responsibility for the design, code review, and testing.
