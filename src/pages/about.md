+++
title       = "About"
heading     = "I’m Carlos Reyes, a software engineer and mentor."
description = "Meet Carlos Reyes, the engineer behind Fast Code Guru and AlgSpec. See how he uses AI, tests software, and works with teams and individual programmers."
author      = "Carlos Reyes"
layout      = "../layouts/PageLayout.astro"
+++

<img src="/carlos-reyes.png" alt="Carlos Reyes" width="600" height="600" class="w-36 rounded-lg sm:float-right sm:ms-7 sm:w-48" />

I like problems where the code looks right and the answer is wrong. Say your profiler finds the slowest frame in a game. Two frames took exactly 40 milliseconds. Which one should it show you?

If you're trying to find out where the slowdown started, you want the first one. A test that checks only the time will happily pass either answer.

That's the kind of question I ask when I work with a team. Here at Fast Code Guru, I write about how I get from that question to code you can run and check for yourself.

## How I use AI

I use coding agents to explore alternatives, write code, and suggest tests. Before I turn an agent loose on a feature, I want an example of what the software should do and a way to tell when it gets the answer wrong.

I review the design and the code myself. If we're trying to make something faster, I measure it before and after the change on a workload that looks like yours. We agree up front on which tools, if any, can use your code or data.

## Selected work

- [Context Is All You Need—Almost](/posts/context-all-you-need-almost/). I compare two jobs that look alike. One checks a payment's status. The other creates a charge. I show why a timeout can justify retrying the first request while retrying the second could charge someone twice.
- [Trust, But Verify](/posts/trust-but-verify-cpp/). An AI-generated C++ ring buffer passed my single-threaded tests. I ran the producer and consumer on separate threads under ThreadSanitizer. It caught a data race in under four seconds. I show how to add that check to your own build.

## Why I built AlgSpec

Go back to that profiler. While the game is running, you want the slowest frame in the last 60 frames. Afterward, you want to drag the mouse over any part of the recording and ask the same question. The algorithm I'd use for the live display may have already thrown away the frame you need.

I built [AlgSpec](https://algspec.org/) so you can describe a problem in your own words, discover algorithms you might have overlooked, and see which requirements rule them out. On this blog, I show [how I tested the profiler's tie rule in C++](/posts/introducing-algspec/#make-the-computer-try-every-small-case). You can use the [test cases in the draft AlgSpec specification](https://algspec.org/specs/sliding-argmax-deque/1.0.2/) to check your own implementation in another language.

## A little background

I sold my first video game in high school, written in 6502 assembly. I've been programming professionally since 1980. I studied computer science at Columbia, learned C++ at Bell Labs in 1987, and founded Giopler, a tool for profiling and debugging software.

I've written two technical books and more than 350 articles, and I've taught over 1,000 one-on-one sessions. Away from the keyboard, I fly sailplanes, both full-size and radio-controlled. Sometimes that brings me right back to the keyboard to work on a flight simulator.

## Working together

I help teams design and build software, investigate bottlenecks, and improve how they use coding agents. If you'd like to learn how to do the work yourself, I offer one-on-one tutoring and mentorship for students of all ages. **My rate is $99/hour for both.**

<div class="not-prose flex flex-wrap items-center gap-x-6 gap-y-3">
  <a class="rounded-md bg-accent px-4 py-3 font-bold text-background hover:underline" href="/consulting/">Discuss a consulting project →</a>
  <a class="font-medium underline decoration-dashed underline-offset-4 hover:decoration-solid" href="/tutoring/">Explore tutoring</a>
</div>

## Stay in touch

Did you find a case I missed, or get a different result when you ran an example? Email [carlos@fastcodeguru.org](mailto:carlos@fastcodeguru.org). I usually reply within two business days.

[LinkedIn](https://www.linkedin.com/in/creyes123/) · [GitHub](https://github.com/carlos-reyes-123) · [Browse articles](/posts/) · [Licensing and legal notices](/legal/)
