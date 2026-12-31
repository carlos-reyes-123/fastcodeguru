+++
draft       = false
featured    = true
title       = "Introducing AlgSpec: Design Patterns for the AI Age"
slug        = "introducing-algspec"
description = "Two C++ implementations find the same peak frame time. Only one finds the first frame where it happened. Here’s how I tested the difference across 31,164 cases."
ogImage     = "./introducing-algspec.png"
pubDatetime = 2026-12-30T16:00:00Z
author      = "Carlos Reyes"
tags        = [
    "Algorithm Specifications",
    "Algorithm Selection",
    "Algorithm Discovery",
    "AI-Assisted Programming",
    "Design Patterns",
    "Algorithm Verification",
    "Specification-Driven Development",
    "Bloom Filters",
    "Binary Fuse Filters",
    "Sliding Window Algorithms",
    "Monotonic Deque",
    "Circular Buffers",
    "Algorithm Invariants",
    "Differential Testing",
    "Exhaustive Testing",
    "Modern C++20",
    "Computational Complexity",
    "Performance Engineering",
    "Software Correctness",
    "Technical Tutorial"
]
+++

![Introducing AlgSpec: Design Patterns for the AI Age](./introducing-algspec.png "Introducing AlgSpec: Design Patterns for the AI Age")

## Table of Contents

---

# Introducing AlgSpec: Design Patterns for the AI Age

I can give you a program that correctly identifies the worst frame time in every 60-frame stretch of a game, passes a test against a slow, obviously correct implementation, and sends you to the wrong frame in the debugger.

The bug is one character long.

The interesting question is how I managed to write an obviously correct implementation, compare the answers, and miss the bug. We'll do that in a few minutes. You can run the code yourself.

First, I want to tell you why I've been spending so much time writing documents about algorithms when I have perfectly good AI models that can write the code for me.

## The part of the conversation I wanted to keep

For as long as I've used AI this way, I've followed pretty much the same procedure.

1. I describe the problem to a frontier AI model and work with it to decide which algorithm to use.
2. I have that model write a detailed specification for the algorithm.
3. I hand the specification to a coding model and have it implement the algorithm in my project.

People tend to be interested in step three. Which coding model do I use? How much does it cost? How much of the code do I have to fix?

I'm more interested in what happens to the first two steps when I'm done.

Suppose I'm trying to avoid unnecessary disk reads. I've explained how the files get created, how often they change, how much memory I can spare, and what happens if the algorithm gives me the wrong answer. We've eliminated several perfectly good algorithms. We've found one I hadn't heard of. We've figured out the circumstances under which I'd go back to my original choice.

Then I get the code working and all that lovely information winds up somewhere in a very long chat transcript.

Six months later you come along with essentially the same problem. You're writing Rust. I'm writing C++. You have precious little use for my C++ class, complete with my ideas about error handling and a dependency on a memory allocator you don't have.

How much of that earlier conversation could you use?

Quite a bit, I suspect. Including the part where we ruled out the algorithm that might be exactly right for _you_.

That's why I started [AlgSpec](https://algspec.org/). **I want to make those first two steps reusable.**

For the first step, that means preserving enough of the reasoning behind a choice that you can make your own decision when the facts change. For the second, it means giving you a programming-language-independent blueprint detailed enough to implement and verify.

I used the most powerful AI model I could find, GPT Astra 6.3, to write the initial algorithm specification documents. I wanted to put that much effort into a document that a lot of people could use. I also wanted those people to have a practical way to catch mistakes in it. More on that shortly.

## Why I call these design patterns

One of the things I liked about _Design Patterns_ by Erich Gamma, Richard Helm, Ralph Johnson, and John Vlissides was what happened to a design discussion once two programmers had read the book.

Say I'm writing an editor and I want to support undo. We start talking about the Command pattern. Very quickly we get to an interesting question. How much information do I have to save to undo a delete?

If I delete a paragraph, saving its position and length is going to make for a very short demonstration of the undo feature.

The name gives us a place to start. The value of the write-up is that it gets us thinking about the consequences while changing our minds is still cheap.

Algorithms already have names. In fact, some have so many names that finding out two papers are discussing the same idea can be a small research project. What I'd like to borrow from the patterns book is the habit of putting the problem, the circumstances that favor a solution, and the consequences of choosing it together in one place.

AI adds a nice wrinkle. The same document that helps me decide what to build can go straight into the working context of the software that's going to build it.

That changes what I'm willing to leave as an exercise for the reader.

## Try finding an algorithm whose name you don't know

Let's go back to those disk reads. Imagine a web service that stores records in a collection of large files. You know the key of the record you're looking for. Most files don't contain it. You'd like to skip them.

Here's a **bad prompt** for the selection step.

```text
Write a really fast Bloom filter in C++20.
```

There's a fair chance you'll get a Bloom filter. You've just made the most consequential decision in the whole exercise yourself. Did you mean to?

Here's a **better prompt**. You can give it to an agent with access to the catalog.

```text
Each file is built once from a known set of keys and never modified.
Before opening a file, I want to know if I can skip it. An occasional
unnecessary open is fine. Skipping a file that contains the key is a bug.

Search AlgSpec for candidate algorithms. Include one I might overlook
if I started with a Bloom filter. For each candidate, explain what I
pay when building the file and what stays in memory while serving queries.
Identify any guarantee you couldn't establish from the spec.

What change in my requirements would make you reverse your choice?
Stop before writing code.
```

The phrase I'd underline on the whiteboard is _built once_.

A conventional Bloom filter lets you add keys as they arrive. You're paying for an ability you may never use. Once you have the complete set, you can consider a static structure such as a binary fuse filter. You get to do more work during construction in exchange for the possibility of a smaller filter in memory. The [binary fuse filter paper by Thomas Mueller Graf and Daniel Lemire](https://arxiv.org/abs/2201.01174) is well worth reading if that describes your application.

Now suppose the service also has one file that's open for appends. Every new record has to be searchable immediately. What's the best filter?

I'd question the assumption that I need the same filter for every file.

| What happens to the file?           | What I'd try first                                                                         | What could change my mind?                                     |
| ----------------------------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| It's still accepting records.       | An ordinary Bloom filter updated as keys arrive.                                           | I need to remove individual keys from the filter.              |
| It's sealed and queried frequently. | Compare a binary fuse filter with the Bloom filter at the same target false positive rate. | Peak memory during construction exceeds the builder's budget.  |
| It's tiny and usually in memory.    | Look up the key directly.                                                                  | Measurements show enough expensive misses to justify a filter. |

A false positive here means the filter says “possibly present” for an absent key. You open the file, check the real index, and find nothing. You wasted some time.

There's a much nastier way to get this wrong. Build a perfectly good filter for yesterday's file and install it alongside today's file. A new key can now be missing from the filter. A guarantee about the set you used to construct the filter won't save you.

I'd put the file generation in the design for that service. I'd also write a test that deliberately pairs the wrong generations and checks that the service falls back to a real lookup or rejects the pair.

That's the boundary between the reusable specification and the engineering you still owe your project.

## What I want a search to turn up

Discoverability is the whole point of the AlgSpec website, for people and for AIs.

A human might type “skip files that can't contain this key.” An experienced programmer might go straight to Bloom filters and look for alternatives. A coding agent might already have a list of candidates and need to eliminate any that require the complete input up front.

I'd like all three to get somewhere useful.

That's why an AlgSpec document has room for ordinary descriptions of problems, alternate names, search terms, and common applications. It also has structured fields for facts a program can use to narrow a search. A relationship to another algorithm can say _when_ you'd want to follow that link.

Let me show you a little piece of the sliding maximum example from version 1.2 of the specification format. The files are written in [TOML](https://toml.io/en/v1.0.0). You can read this much of one without learning TOML.

```toml
[discovery]
problems = ["Find the first occurrence of the highest value in each moving window"]
search_terms = ["rolling peak location", "sliding window maximum index"]
common_applications = ["Sensor monitoring", "Time-series analysis"]

[capabilities]
supports_arbitrary_ranges = false
returns_position = true
```

I find that little `false` particularly useful.

Imagine a profiler with two views. While the game is running, it shows you the slowest frame in the last 60 frames. After the run, you drag the mouse across any part of the recording and it shows you the slowest frame in the selection.

Those look like the same feature. Try dragging the left edge of the selection backward. The live algorithm may already have thrown away the very frame you now need.

An agent can reject that method for arbitrary selections before spending any time generating code. It can still recommend it for the live display.

> **Pro tip:** If a capability is missing from a spec, have the agent report “unknown.” There's a big difference between finding an explicit limitation and failing to find an answer. I want to know which one happened.

Notice, too, that `returns_position = true` leaves a pretty important question unanswered. Which position?

For that you have to read the contract.

## The frame you wanted was the first one

Say we record frame times in whole milliseconds. I've made the window three frames wide so we can work the example in our heads. Frames are numbered starting at zero.

| Frame                |   0 |   1 |   2 |   3 |   4 |
| -------------------- | --: | --: | --: | --: | --: |
| Time in milliseconds |  12 |  40 |  40 |  11 |  10 |

I want to click on the live display and go to the **earliest** frame that took the longest in the current window. I'm interested in the onset of a slowdown. If two frames tie, taking me to the second one may put me a frame past the event I want to investigate.

Work out the answer before reading the code.

| Window      | Worst time | Frame I want | Frame I'd get by keeping the latest tie |
| ----------- | ---------: | -----------: | --------------------------------------: |
| 0 through 2 |         40 |            1 |                                       2 |
| 1 through 3 |         40 |            1 |                                       2 |
| 2 through 4 |         40 |            2 |                                       2 |

If your test compares frame times, both implementations get a perfect score.

Here's a plausible piece of AI-generated C++20 that demonstrates the problem. I've included the inadequate test. Save it as `frames.cpp`.

```cpp
// C++20
#include <algorithm>
#include <cstddef>
#include <deque>
#include <iostream>
#include <stdexcept>
#include <vector>

std::vector<std::size_t> peaks(const std::vector<int>& x, int width) {
    if (width <= 0) throw std::invalid_argument("width");
    const auto k = static_cast<std::size_t>(width);
    std::deque<std::size_t> q;
    std::vector<std::size_t> out;

    for (std::size_t i = 0; i < x.size(); ++i) {
        if (i >= k && !q.empty() && q.front() <= i - k)
            q.pop_front();
        while (!q.empty() && x[q.back()] <= x[i])
            q.pop_back();
        q.push_back(i);
        if (i >= k - 1) out.push_back(q.front());
    }
    return out;
}

int main() {
    const std::vector<int> x{12, 40, 40, 11, 10};
    constexpr int k = 3;
    const auto got = peaks(x, k);
    if (got.size() != x.size() - k + 1) return 1;

    auto first = x.begin();
    for (auto index : got) {
        auto best = std::max_element(first, first + k);
        if (x.at(index) != *best) return 1;
        std::cout << index << ' ';
        ++first;
    }
    std::cout << "passed\n";
}
```

Compile each example separately. With GCC 14.2 I used the following command for the first one.

```sh
g++ -std=c++20 -O2 -Wall -Wextra -pedantic frames.cpp -o frames
./frames
```

It prints `2 2 2 passed`.

My favorite detail in this example is that [std::max_element](https://en.cppreference.com/w/cpp/algorithm/max_element.html) actually found the first occurrence for us. We had the right answer in our hands. Then we dereferenced the iterator and threw away the part of the answer we needed to check.

> **Gotcha:** A test can use a completely independent algorithm and still confirm the same mistake. Look at what the test compares. Here it quietly changed the question from “Which frame?” to “How slow?”

The test needs to compare `index` with `static_cast<std::size_t>(best - x.begin())`. Make that change first. Watch the test fail. Then change the `<=` in the **back** removal loop to `<`. Leave the expiration test alone.

Why does that work?

## The sentence I'd hate to lose in a translation

A deque is a double-ended queue. We can add and remove items at either end. Ours holds the frame numbers that still have a chance of winning a window.

Suppose a 12 comes in, followed by a 40. Can that 12 ever win a future window? By the time the 40 falls out of the window, the 12 will already be gone. We can throw the 12 away immediately.

Now suppose a second 40 comes in. Apply the same reasoning. The new 40 will be around longer. Can we throw away the old one?

No. The old one is winning _right now_.

That's the sentence I'd hate to lose if you rewrote my C++ in another language. Once you understand it, you can reconstruct the comparison operator. You can also tell me how to change the algorithm if the product manager decides she'd prefer to see the most recent bad frame.

The spec records an _invariant_, a statement that has to be true at a particular point in the algorithm. After each insertion the frame numbers increase from front to back and their frame times never increase. The largest time is at the front.

Here's a nice little code review question. Does the buggy program obey that invariant?

It does. Strictly decreasing times certainly never increase. Even an assertion that checked the invariant after every insertion would happily let the bug through.

We need another fact. Every frame still in the window that we've discarded from the back has a **strictly slower** frame after it that's still in the window. If that slower frame was itself discarded, follow the chain. Frame numbers increase at every step, so the chain ends. A discarded frame can't be the winner.

Try making that argument for the first 40 in the buggy program. You get stuck immediately.

That's why I want the reasoning in the document along with the steps. It's also why verification of implementations is one of my major goals for AlgSpec.

## Make the computer try every small case

If I asked you to come up with a hundred test cases for this routine, how many would have two equal maxima separated by a smaller value, with the first maximum about to expire?

I'd rather arrange for the computer to have very little choice in the matter. Give it just three values, −1, 0, and 1. Have it generate every sequence of length zero through seven. For each sequence of length _n_, try every integer width from −1 through _n_ + 1.

That last bit comes from the contract. Reject nonpositive widths. If the width is valid but there aren't enough samples to fill a window, produce no results. An empty sequence with width zero is an especially good test of which rule takes precedence.

Here's a second, self-contained C++20 program. Save it as `check.cpp` and compile it the same way. This time the deque stores the values along with their positions, so the algorithm can forget old samples even if the source is a stream. The test keeps the whole input for the reference implementation.

```cpp
// C++20
#include <algorithm>
#include <cstddef>
#include <deque>
#include <iostream>
#include <stdexcept>
#include <vector>

using Samples = std::vector<int>;
using Positions = std::vector<std::size_t>;

Positions rolling(const Samples& x, int width) {
    if (width <= 0) throw std::invalid_argument("width");
    const auto k = static_cast<std::size_t>(width);
    struct Sample { std::size_t pos; int value; };
    std::deque<Sample> q;
    Positions out;
    std::size_t i = 0;
    for (int value : x) {
        if (i >= k && !q.empty() && q.front().pos <= i - k)
            q.pop_front();
        while (!q.empty() && q.back().value < value)
            q.pop_back();  // Equal samples keep their place in line.
        q.push_back({i, value});
        if (i >= k - 1) out.push_back(q.front().pos);
        ++i;
    }
    return out;
}

// Called only for positive widths.
Positions scan(const Samples& x, int width) {
    Positions out;
    for (auto p = x.begin(); x.end() - p >= width; ++p) {
        auto best = std::max_element(p, p + width);
        out.push_back(static_cast<std::size_t>(best - x.begin()));
    }
    return out;
}

bool agrees(const Samples& x, int width) {
    try {
        auto got = rolling(x, width);
        return width > 0 && got == scan(x, width);
    } catch (const std::invalid_argument&) {
        return width <= 0;
    }
}

int main() {
    int cases = 0;
    int sequences = 1;
    for (int n = 0; n <= 7; ++n, sequences *= 3) {
        Samples x(n);
        for (int id = 0; id < sequences; ++id) {
            int digits = id;
            for (int& v : x) {
                v = digits % 3 - 1;
                digits /= 3;
            }
            for (int k = -1; k <= n + 1; ++k) {
                if (!agrees(x, k)) {
                    std::cerr << "Failed at width " << k << " with";
                    for (int v : x) std::cerr << ' ' << v;
                    std::cerr << '\n';
                    return 1;
                }
                ++cases;
            }
        }
    }
    std::cout << cases << " cases passed\n";
}
```

The little loop that takes remainders is counting in base three. Each digit chooses one sample. Leading zeroes are useful here. They give us runs of −1.

The program checks 31,164 cases. Now put the equals sign back in the removal loop and run it again. The first failure is a window of width two containing `-1 -1`. That's my idea of a useful bug report.

> **Pro tip:** When a coding agent hands you a test suite, ask it to put a specific, plausible bug into a temporary copy of the implementation and show you which test fails. Pick the bug yourself. You'll learn something even if all the tests pass.

We haven't proved the program correct for arbitrary inputs. For one thing, a seven-element test is unlikely to tell us much about a counter wrapping after a long run. We have established that the test detects the exact mistake we're worried about, and we can hand the same experiment to somebody writing a Rust or Python implementation without handing them a line of C++.

That's a surprisingly useful thing to be able to share.

## Where I'd deviate from the blueprint

I wouldn't use either of those function signatures in a live game profiler. Why would I ask the profiler to give me a vector of all the frame times it's ever collected every time it finishes a frame?

I'd probably give the profiler an object with a `push` operation. It would accept one frame time and return an optional frame number. For the first 59 frames the optional would be empty. On the 60th I'd get my first answer.

For a fixed width of 60 I'd consider a circular buffer with room for 60 candidates. That lets me reserve the storage up front. And now a detail that looked fairly uninteresting in the specification becomes rather important. Do I expire the oldest candidate before or after inserting the new one?

Feed the profiler 61 identical frame times. At the end of frame 59, all 60 candidates are still in the queue. If I insert first, what happens to candidate number 61?

> **Gotcha:** A dynamically growing deque can hide a temporary need for an extra slot. In a fixed buffer, expire first. Also check how your ring distinguishes full from empty. A design that leaves one slot unused needs 61 physical slots to hold 60 candidates.

I'd keep the same reference scan and compare it with the sequence of answers produced by `push`. Then I'd run long enough to wrap the ring many times. I'd include a reset halfway through a window because somebody is going to start a new recording.

That's how I intend you to use an AlgSpec document. Treat it as a starting point. Change the storage, the interface, the error reporting, whatever makes sense for your application. When you change an observable result, write down the new rule and change the acceptance tests deliberately.

If you want the latest tied frame, by all means put the equals sign back. Just don't tell me you implemented the earliest one.

## How fast is a linear-time algorithm on frame 61?

Every sample enters the deque once and leaves at most once. Over a million samples we can do at most a million removals. That's where the linear running time comes from.

It says remarkably little about the cost of processing one particular frame.

Feed in 60 steadily decreasing times. All 60 survive. Now give the profiler a frame slower than any of them. One candidate expires and the other 59 come off the back in a single update.

For a desktop profiler I'd also try the embarrassingly simple approach of scanning the last 60 entries in a contiguous array. The scan does 59 comparisons per complete window. I know exactly how many before I run it. Whether it beats the deque on my machine is a measurement I'm willing to make.

For a sensor sampling system with a deadline on every reading, I'd want to know how much time I have to process that sudden peak. The fact that the previous 59 updates finished early may be of absolutely no use to me.

This is why the format has separate places for theoretical cost and expected real-world performance. A useful prediction tells you which experiment to run. A measured result tells you what happened under particular conditions. I want to be able to tell which one I'm reading.

> **Pro tip:** Time the steady decline followed by a spike separately from random input. If you care about the slowest update, averaging the spike into a million ordinary readings is a remarkably effective way of hiding it.

## Why trust a specification written by AI?

I'd start by trying to find something wrong with it.

The obvious objection to my whole scheme is that if a frontier model makes a mistake in a private chat, I get a bug. If I publish that mistake in a reusable document, lots of people can get the same bug. Worse, their implementations may all agree.

Suppose the document had said to discard equal values and the example had been generated by following those instructions. The code, the example, and a second model reviewing the code against the example could all agree on frame 2.

This is where I want a human being to point at the original requirement and ask, “What happened to frame 1?”

I can check that answer on a piece of paper. I can check the explanation about why a candidate can be discarded. I can compare a complicated implementation with a direct scan. Those are different ways of looking for errors, and the specification gives us a common place to record what we find.

There's a practical advantage to a versioned document here. If you find a counterexample, you can tell me exactly which revision you used, the input, the result you got, and the result you expected. I can turn your report into a permanent check. Somebody implementing the same algorithm in a language neither of us speaks can benefit from your discovery.

That's a much better return on a bug report than fixing one comparison operator in my copy of a C++ file.

## Give your coding model a better assignment

One perfectly reasonable response to all of this is, “I'd just use a library.”

So would I, if I found one that did the job. I'd still like to know what it does with ties. And I'd much rather run the small reference test against a library adapter than take on the maintenance of another data structure.

Here's the handoff I'd use once I'd picked a spec. Attach the exact version you selected and give the agent access to the relevant part of your project.

```text
Read the attached AlgSpec document and inspect our existing profiler.
We need the earliest slowest frame in the last 60 completed frames.
Frame numbering restarts at zero for each recording.

First check whether an existing dependency already does this. Explain
any mismatch with the contract before adding code.

Expose one update per frame. No allocation during updates. Document
what you changed from the blueprint and why. Keep the spec ID and
version with the tests.

Implement the reference check independently. Compare frame numbers.
Include a full window of equal times, repeated buffer wraparound,
and a recording reset. Show me a failing test with the tie rule
reversed, then restore the correct rule and run the suite.

Report what you ran, what failed, and what you couldn't verify.
```

Notice how much of that prompt is about _my profiler_. I didn't have to teach the model how a monotonic deque works. That's the part I wanted to write once.

## An experiment for your next code review

Pick a small piece of code where two reasonable people could disagree about the right answer. A cache deciding what to evict is a good one. So is a search routine deciding which of two equally good matches to return.

- Write down one input that forces the disagreement. Decide what you expect before you run anything.
- Search [AlgSpec](https://algspec.org/) using the problem in your own words. See if you find an alternative you hadn't considered.
- Give a coding model your usual assignment. In a fresh conversation, give it the same assignment with the specification attached.
- Run both implementations against the same independent tests. Keep your disagreement case out of both prompts.

If both pass, look at how much work you had to do to convince yourself they were right. That's time I'd count.

If they disagree, you have the makings of a very good code review. And if the spec itself doesn't settle the question, you've found something worth adding to it.

If you'd like to work through one of those decisions with me in a [mentoring session](/tutoring/), bring the smallest input that makes the two implementations disagree. [Book a free 15-minute call](https://cal.com/fastcodeguru/free-consult).
