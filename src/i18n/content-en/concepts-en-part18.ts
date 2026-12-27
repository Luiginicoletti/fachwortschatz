import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART18: Record<string, ConceptTranslationEn> = {
  "coyote-time": {
    "summary": "A short window in which the character can still jump after walking off a platform. It forgives a button press that arrives slightly late.",
    "technicalExplanation": "The jump stops depending on the \"is grounded\" boolean and depends on a timer. While there is ground, the timer stays full (T). In the air it loses dt on every update. A jump is allowed while the timer is above zero. In the published Celeste code, T = 0.1 s, about 6 frames at 60 Hz. Jump buffering is the counterpart for early presses: the press is stored in a second timer and fires on touching the ground. The jump requires both timers to be positive and clears both when it runs, which prevents an extra jump in mid-air. The cost is O(1). The window must be measured in time or fixed physics steps, otherwise it changes with the frame rate.",
    "howItWorks": "1. Grounded: coyote = T. Airborne: coyote = max(0, coyote - dt).\n2. On jump press: buffer = B. Otherwise: buffer = max(0, buffer - dt).\n3. If coyote > 0 and buffer > 0, apply the jump velocity and clear both.\nExample with T = 0.1 s at 60 Hz (dt ≈ 0.0167 s): the character leaves the ledge and presses on the 4th airborne frame. Before the test, 0.1 - 4 × 0.0167 ≈ 0.033 s remains, so the jump happens. By the 7th frame the timer has run out and the press no longer counts as a ground jump.",
    "problemsSolved": [
      "Why do players say they pressed jump at the edge and the character just fell?",
      "How can a platformer jump feel less strict without changing the level design?"
    ],
    "whenToUse": [
      "2D or 3D platformers where jumping off ledges is a frequent action",
      "Physics-based character controllers where ground contact flickers on corners and slopes",
      "Other actions whose precondition has just ended, such as jumping off a wall that was just released"
    ],
    "whenNotToUse": [
      "Grid or turn-based games, where position is discrete and reflexes are not involved",
      "Simulators that must reproduce physics without helping the player"
    ],
    "advantages": [
      "Fewer falls that players read as unfair",
      "Costs one timer and one comparison per character",
      "Forgiveness is tuned with a single number"
    ],
    "limitations": [
      "A long window becomes visible: the character seems to jump off thin air and may clear wider gaps than intended",
      "Counted in frames with a variable frame rate, the duration differs between machines",
      "If the timer is not cleared on jump, the player gets a second jump in mid-air",
      "Over a network, client and server need the same window, or the server will correct the jump"
    ],
    "applications": [
      "Platformers such as Celeste",
      "First and third-person character controllers",
      "Wall jumps and leaving ladders or ropes",
      "Game feel prototypes alongside jump buffering"
    ],
    "aiBasicPrompt": "Add 0.1 s of coyote time to my character controller. Allow a jump up to 0.1 s after walking off a ledge, use dt in seconds, and make sure there is only one jump each time the character leaves the ground.",
    "aiAdvancedPrompt": "Implement coyote time and jump buffering in the controller. Inputs: dt, grounded, jumpPressed (only on the frame the button goes down). Parameters: COYOTE = 0.1 s and BUFFER = 0.1 s, both tunable. Output: a boolean saying whether to jump on this step. Run it in the fixed physics step, clear both timers on jump, and grant no coyote time when the character left the ground by jumping. Acceptance: tests show a jump accepted 4 frames after the ledge at 60 Hz, rejected after 8, and no double jump.",
    "aiCaveats": [
      "If grounded is still true on the step after the jump, the timer refills and allows another jump. Ignore ground while vertical velocity points up.",
      "Check the unit of dt. In engines that report milliseconds, a window of 0.1 expires on the first frame.",
      "Reset the downward velocity on a late jump so the arc matches a ground jump. Adding the impulse on top of the fall gives a lower jump."
    ]
  },
  "hitstop": {
    "summary": "Freezes attacker and target for a few frames at the moment of impact, so the player registers the contact and feels the weight of the blow.",
    "technicalExplanation": "Hitstop is a per-object frame counter. While it is above zero, that object's animation and movement do not advance, but the game keeps reading input and can still update effects, camera and sound. Duration usually grows with damage and has a cap. In Super Smash Bros. Melee the base is floor(d/3 + 3), where d is damage, capped at 20 frames: 15 damage gives 8 frames, about 133 ms at 60 fps. Counting in fixed simulation steps keeps the duration the same on 60 and 144 Hz displays. It differs from hitstun, the following period in which the victim is already moving from knockback and still cannot act.",
    "howItWorks": "1. A hitbox and hurtbox overlap confirms the hit. 2. The game computes the duration: with 15 damage and the Melee base, floor(15/3 + 3) = 8 frames. 3. Attacker and victim get the counter; knockback and hitstun are stored. 4. On each fixed step, anyone with a counter above zero only decrements it. The victim may shake visually without moving its collision boxes. 5. Inputs made during the pause go into a buffer. 6. On the ninth step, animation resumes and knockback applies.",
    "problemsSolved": [
      "Why do my attacks seem to pass through enemies with no weight?",
      "How can the player tell which attack landed and how hard?"
    ],
    "whenToUse": [
      "Fighting, action and platform games with melee attacks",
      "To set weak and strong hits apart by pause length",
      "Decisive hits, such as a combo finisher or a counter"
    ],
    "whenNotToUse": [
      "Rapid-fire weapons or damage over time, where repeated pauses feel like stutter",
      "Fights with many players, where a long pause lets others attack those who are frozen",
      "Simulations that aim for physically continuous motion"
    ],
    "advantages": [
      "Costs one counter per object",
      "Conveys hit strength with no new art",
      "Gives the player a few frames to confirm the hit and prepare the next action"
    ],
    "limitations": [
      "Pausing the global clock also freezes menus, audio, particles and timers that should keep running",
      "Frame-based durations change in real time if logic is tied to the display rate",
      "Multi-hit moves stack pauses and drag the pace unless they have their own value or a cap",
      "In networked games the counter must be part of the state that is synced and restored on rollback"
    ],
    "applications": [
      "Attacks in fighting games",
      "Sword hits in action games",
      "Enemy stomps in platformers",
      "Parries and perfect blocks"
    ],
    "aiBasicPrompt": "Add hitstop to my combat: when a hit is confirmed, freeze attacker and victim for N fixed steps, scaled by damage and capped. Do not pause the whole game. Show a test where positions stay unchanged during those N steps.",
    "aiAdvancedPrompt": "Implement hitstop in a 60 Hz fixed loop. Inputs: hit event, damage, move multiplier and frame cap. Output: a freeze counter on attacker and victim; projectiles get their own rule. Freeze animation and movement, keep input buffering, sound, particles and UI running. Store knockback and apply it when the counter reaches zero. Shake only the victim's sprite or mesh, leaving hitboxes and hurtboxes in place. Test: with N = 8, positions hold for 8 steps and change on the 9th; a command entered during the pause runs afterwards; results match at 60 and 144 Hz rendering.",
    "aiCaveats": [
      "Do not sleep or block the thread: frames stop drawing and input can be lost",
      "Setting the global time scale to zero stops everything, including timers that rely on scaled time",
      "Convert frames to time using the simulation rate: 8 frames are 133 ms at 60 Hz and 56 ms at 144 Hz",
      "A new hit during the pause needs an explicit rule: replace or take the larger value, never add without limit"
    ]
  },
  "impact-frame": {
    "summary": "A very short inverted or high-contrast frame shown when a hit or explosion lands, marking the exact instant of impact.",
    "technicalExplanation": "It comes from Japanese animation, where stylized, often monochrome drawings interrupt the action on hits and explosions. In real time it is a brief change to the final image: inversion (output = 1 - color), a two-color silhouette from a luminance threshold, or a white flash. It lasts a few frames (1 to 3 is a good starting point; one frame at 60 fps is 16.7 ms). Plain inversion barely changes mid grays, so thresholding usually gives more contrast. Turning the effect on and off makes a pair of opposing luminance changes, which is one flash. WCAG 2.3.1 allows at most three general or red flashes in any one-second period, unless area or intensity stays below its thresholds.",
    "howItWorks": "1. The game detects contact and starts a timer counted in frames. 2. Before the effect runs, a limiter checks how many flashes happened in the last second. 3. A post-processing pass computes L = 0.2126 R + 0.7152 G + 0.0722 B in linear RGB. 4. Pixels above the threshold get one color and the rest get another. 5. After N frames the normal image returns. Example: an sRGB 40 gray background has L ≈ 0.021. With an inverted 0.18 threshold it turns white (L = 1), a change of 0.98. With a limit of 3, hits at 0, 100, 200 and 300 ms flash only on the first three.",
    "problemsSolved": [
      "How can I make a hit feel stronger without authoring a new animation?",
      "How can I mark the exact moment of contact among many effects?"
    ],
    "whenToUse": [
      "Rare finishers, critical hits or parries in action games",
      "Cutscenes and 2D or 3D animation with an anime look",
      "Explosions and shots that mark a turning point"
    ],
    "whenNotToUse": [
      "Common fast attacks that would repeat the flash several times per second",
      "When the player turned on reduced flashing or reduced motion",
      "Work interfaces or reading content"
    ],
    "advantages": [
      "Cheap: one full-screen pass for a few frames",
      "Works on top of any rendered scene",
      "Signals contact even with the sound off"
    ],
    "limitations": [
      "Repeated or large flashes can trigger seizures in photosensitive people",
      "A duration in frames changes between 30 and 144 Hz; define it in ms too",
      "Video compression and frame drops can blur or skip a one-frame effect",
      "It loses force when used on every hit"
    ],
    "applications": [
      "Fighting and action games",
      "Anime-style combat animation",
      "Trailers and cutscenes",
      "Explosion and special ability effects"
    ],
    "aiBasicPrompt": "Add an impact frame to the critical hit: for 2 frames, show the scene in inverted black and white, then restore it. Cap it at 3 flashes per second and add an option to disable it. Test by firing 10 hits in 1 s: at most 3 flashes.",
    "aiAdvancedPrompt": "Implement an impact frame post-processing pass. Inputs: scene texture, contact event, duration in ms (default 33), luminance threshold (default 0.18), two colors. Output: a two-tone final image while active, identical to the original otherwise. Compute luminance in linear RGB and avoid converting sRGB twice. Add a global limiter of 3 flashes per 1 s sliding window, shared with other flash effects, and an accessibility option that replaces the effect with a local outline. Verify with an automated test of the limiter and a capture of the active frame.",
    "aiCaveats": [
      "Inverting in linear space and in sRGB gives different results; pick one and document it",
      "1 - color on an HDR buffer produces negative values; apply it after tone mapping",
      "A per-effect limit lets several effects add up to more than 3 flashes per second",
      "If hitstop pauses the game clock, the flash stays on for the whole pause; use real time"
    ]
  },
  "perceived-latency": {
    "summary": "How long a wait feels to the user. Immediate visual feedback and staged content improve that feeling, even when total time stays the same.",
    "technicalExplanation": "Users judge the gap between an action and a visible response, plus what they see while waiting. Nielsen gives three limits: up to 0.1 s feels instantaneous; up to 1 s keeps the train of thought, although the delay is noticed; 10 s is the limit for holding attention on the task. On the web, INP sums up the page by one of its slowest interactions, measured from a click, tap or key press to the next painted frame: input delay + handler processing + presentation delay. It is good up to 200 ms and poor above 500 ms, at the 75th percentile of real visits. INP does not measure when server data arrives. That gives two targets: acknowledge the action early and finish the task early.",
    "howItWorks": "1. Measure each action: time to first feedback and time to result. 2. Paint an acknowledgment before heavy work, such as a pressed button. 3. Pick the indicator by duration: none below 1 s, skeleton or spinner up to 10 s, percentage and cancel beyond that. 4. Defer whatever does not affect the next frame. Example: 40 ms of input delay + 180 ms of processing + 30 ms of presentation give 250 ms; if it is the slowest interaction on the page, that is the INP. Moving 150 ms of processing after the paint brings it down to 100 ms.",
    "problemsSolved": [
      "Why does my app feel frozen when the server answers quickly?",
      "How do I show that a click registered while the data is still loading?"
    ],
    "whenToUse": [
      "Frequent actions where users expect direct response, such as clicking, typing and dragging.",
      "Screens that depend on the network and take over 1 s to show content.",
      "Long operations where progress can be reported."
    ],
    "whenNotToUse": [
      "To hide slowness that can be removed at the source with caching, a better query or less code.",
      "To show success before confirmation on irreversible actions, such as a payment."
    ],
    "advantages": [
      "Improves the sense of speed without requiring a faster backend.",
      "Immediate feedback keeps users from clicking again.",
      "The thresholds give measurable acceptance criteria."
    ],
    "limitations": [
      "It does not cut real time: a 15 s wait still breaks the task.",
      "An indicator that flashes on short responses draws attention to the delay.",
      "A skeleton sized differently from the final content causes layout shift.",
      "INP measured on a fast development machine hides the delay on modest phones."
    ],
    "applications": [
      "Feeds and dashboards with skeleton screens",
      "Like and send buttons with optimistic updates",
      "Uploads and exports with a progress bar",
      "Navigation that preloads the next screen"
    ],
    "aiBasicPrompt": "Review the given screen and list each user action with its time to first visual feedback and time to result. Propose feedback for those above 0.1 s. Deliver a table with action, current times and change.",
    "aiAdvancedPrompt": "Input: the code of a web flow and its critical interactions. Instrument INP with web-vitals and record input delay, processing and presentation. For each interaction above 200 ms, paint feedback before the heavy work and split or defer the rest. For loads above 1 s, use a skeleton with the final dimensions; above 10 s, progress and cancel. Output: diff and before/after measurements with a throttled CPU. Criterion: INP at or below 200 ms and no layout shift when the skeleton is replaced.",
    "aiCaveats": [
      "setTimeout or a resolved Promise does not guarantee a paint: a microtask runs before the next frame, and a timer may fire before it.",
      "Browser timings are in ms; Nielsen's limits are usually quoted in seconds.",
      "A fast INP with a spinner does not prove content arrived fast; measure the result separately.",
      "Optimistic updates need a visible rollback when the server rejects them."
    ]
  },
  "optimistic-ui": {
    "summary": "The interface shows the result of an action before the server replies. If the request fails, it undoes the change and tells the user.",
    "technicalExplanation": "The client keeps two things: the last state the server confirmed and a queue of pending operations. The screen is derived from them: visible = pending.reduce(apply, confirmed). Success moves an operation into the confirmed state. Failure drops it from the queue, so rollback comes for free and later actions survive. Restoring an old copy of the state is simpler, but with two requests in flight it can undo one that worked. Network latency stays the same; what changes is when the user sees the effect. The server remains the source of truth and may reject or correct the predicted value.",
    "howItWorks": "1. The user acts, say by liking a post that has 10 likes, in an app that allows several likes per person. 2. The client creates an operation with an id and a +1 delta and shows 11. 3. The request runs in the background; a second click adds another operation and the screen shows 12. 4. If the first request fails, it leaves the queue: 10 + 1 = 11. 5. If the second succeeds, the confirmed value becomes 11 and the queue is empty. 6. The failure is reported with a retry option, and a refetch realigns the client with the server.",
    "problemsSolved": [
      "How do I make a like button respond instantly on a slow network?",
      "How can users keep editing while their changes are still being saved?"
    ],
    "whenToUse": [
      "Frequent actions that usually succeed and whose result the client can predict, such as liking, checking off a task or reordering a list.",
      "Reversible changes, where showing a wrong state for a few seconds does no harm."
    ],
    "whenNotToUse": [
      "Payments, permanent deletions and submissions that must not look done before confirmation.",
      "When the result depends on rules only the server knows, such as stock or account balance."
    ],
    "advantages": [
      "The effect of an action appears without waiting for the network round trip.",
      "Users can chain actions without spinners blocking the interface."
    ],
    "limitations": [
      "Restoring a snapshot after an error wipes changes made by later requests that are still in flight or already succeeded.",
      "A refetch started before the mutation can arrive afterwards and overwrite the optimistic value, so it has to be cancelled or ignored.",
      "Items created on the client carry temporary ids. Actions on them before the reply must be queued or remapped.",
      "If the tab closes before the request finishes, the user saw a success that may never have been saved."
    ],
    "applications": [
      "Likes and reactions in social apps",
      "Sending chat messages with a pending state",
      "Drag and drop on kanban boards",
      "To-do lists"
    ],
    "aiBasicPrompt": "Add an optimistic update to the like button: show the new count on click, send the request, and roll back with an error message if it fails. Check: when the server returns 500, the count goes back to the confirmed value.",
    "aiAdvancedPrompt": "Add optimistic updates to the task list. Inputs: confirmed state, create, edit and delete actions, and the API. Output: visible state derived from the confirmed state plus a queue of pending operations with ids. In React, consider useOptimistic; with TanStack Query, use onMutate, cancelQueries, rollback in onError and invalidation in onSettled. Handle temporary ids and send an idempotency key on retries. Check: a test with two actions in flight where the first fails and the second stays on screen.",
    "aiCaveats": [
      "useOptimistic shows the optimistic value only while the Action is running. If the real state is not updated on success, the screen reverts to the old value.",
      "The useOptimistic setter must be called inside an Action or startTransition.",
      "Retrying a POST without an idempotency key can create duplicate records."
    ]
  },
  "graceful-degradation": {
    "summary": "Design a system so its essential function keeps working when a dependency, the network or an advanced feature fails, or when load exceeds capacity.",
    "technicalExplanation": "Label each function as essential or optional and turn hard dependencies into soft ones: when an optional one fails, the response goes out with cached data, a default, or without that block. Under overload there are two levers. Degrading lowers the cost per request. Load shedding rejects some requests. The invariant is served load × average cost ≤ capacity. Progressive enhancement approaches from the other side: start with a baseline that works and add features where the environment supports them. Degraded mode is a rarely run code path, and without testing it tends to fail right when it is needed.",
    "howItWorks": "1) Define the core and a fallback for each optional part. 2) Detect failure with timeouts, error rate or a circuit breaker, and overload with queue length, CPU or latency. 3) Switch to the fallback and, if that is not enough, reject low-priority traffic first. Example: capacity is 1000 units/s, a full response costs 10 and a reduced one 4. At 180 requests/s, about 74% must be reduced. At 300 requests/s, even with all of them reduced only 250 fit, and 50 are rejected. 4) Return to full mode once the signals recover.",
    "problemsSolved": [
      "How do I keep checkout working when the recommendation service is down?",
      "What should happen when more requests arrive than the server can handle?",
      "How can a page stay usable on a browser or network that lacks the advanced feature?"
    ],
    "whenToUse": [
      "Optional features depend on services that can fail or slow down.",
      "Traffic spikes can exceed provisioned capacity.",
      "The product runs on very different devices, browsers or networks."
    ],
    "whenNotToUse": [
      "The data must be correct and a stale or default value would cause harm, such as a balance or a permission check.",
      "No useful partial answer exists: fail clearly instead."
    ],
    "advantages": [
      "A local failure no longer takes down the whole flow.",
      "Lowers the risk of cascading failure from overload.",
      "Users can still finish their main task."
    ],
    "limitations": [
      "The fallback rarely runs and often breaks unnoticed.",
      "Caches and defaults go stale and can show a wrong price or stock level.",
      "A badly tuned trigger turns degraded mode on when it is not needed.",
      "Rejecting requests without limiting client retries can increase load."
    ],
    "applications": [
      "Stores that show best sellers when personalization fails",
      "Search that queries a smaller index during peaks",
      "Web apps that show a static image when WebGL is unavailable",
      "Offline apps that read data saved on the device"
    ],
    "aiBasicPrompt": "List this service's dependencies and mark each as essential or optional. For the optional ones, implement a timeout and a fallback. Acceptance: a test takes down each optional dependency and the main flow still succeeds and reports that it is degraded.",
    "aiAdvancedPrompt": "Input: dependency map, measured capacity, target latency and the priority of each route. Design degradation in levels: per-dependency fallback with timeout and circuit breaker, lower cost per request under overload, and priority-based load shedding. Output: code, triggers with hysteresis, a metric for time spent degraded, an alert and a manual switch for each level. Acceptance: a load test above capacity keeps the essential route within target latency, and fault-injection tests exercise every fallback.",
    "aiCaveats": [
      "Never use a permissive fallback for authentication, authorization or payment.",
      "State the unit of every timeout and add up retries: together they can exceed the caller's deadline.",
      "A fallback that calls another service can overload it during the very outage.",
      "Ask for tests that force the degraded path; happy-path tests do not cover it."
    ]
  },
  "progressive-disclosure": {
    "summary": "Shows the most used options first and keeps advanced ones on a second level, opened on request. It reduces what a person has to read to get started.",
    "technicalExplanation": "The interface is split into two levels: the first holds what most people use often; the second holds rare or advanced items and appears only on request. The cost moves around: people who stay on the first level read less and make fewer mistakes, while those who need the second pay one click and have to know it exists. The decision that matters is where to cut, based on task analysis, usage data and usability testing. The control that opens the second level must be visible, with a label that says what is behind it. Nielsen warns that going beyond two levels usually hurts usability because people get lost. The staged disclosure variant splits a task into linear steps, like a wizard, and breaks down when steps depend on each other.",
    "howItWorks": "1. List the options of the task. 2. Measure in how many sessions each one is used. 3. Set a cutoff, say 20% of sessions, a value chosen by the project. In 10 sessions, copies appears in 8, color in 5, margins in 1 and scale in 0: copies and color stay on the first screen, margins and scale move to the advanced panel. 4. Check coverage: 9 of 10 sessions finish without opening the panel. 5. Add a visible button with a specific label that exposes its open or closed state. 6. Test with people and adjust the cutoff.",
    "problemsSolved": [
      "How do I simplify a form full of options without removing features?",
      "How do I keep beginners from changing advanced settings by accident?",
      "How can one screen serve both beginners and experts?"
    ],
    "whenToUse": [
      "There are many options and few are used in most sessions",
      "Advanced settings confuse newcomers or lead them into errors",
      "The task splits into steps with little interdependence, the staged disclosure case"
    ],
    "whenNotToUse": [
      "Nearly all options are used often",
      "People must compare hidden values with visible ones to decide",
      "The hidden information is critical, such as cost, risk or an irreversible action"
    ],
    "advantages": [
      "Fewer items to read on the first screen",
      "Fewer beginner mistakes",
      "Experts do not have to scan past rare options on the main screen"
    ],
    "limitations": [
      "Hidden features may never be found, especially behind vague labels like \"More\"",
      "A wrong cut forces most people to open the panel in every session",
      "Hidden values that were changed still apply and may go unnoticed",
      "More than two levels tends to disorient"
    ],
    "applications": [
      "Print and export dialogs",
      "Advanced parameter panels in 3D and image editors",
      "Step-by-step setup wizards",
      "Additional search filters"
    ],
    "aiBasicPrompt": "Reorganize this form with progressive disclosure: keep the fields used in most sessions visible and move the rest into an advanced settings section, closed by default. Return the list for each group and the reason.",
    "aiAdvancedPrompt": "Input: a list of fields with usage frequency, default value, dependencies and risk. Split them into at most two levels. Keep required fields, high-risk fields and those above the given usage cutoff on the first level. Keep dependent fields on the same level. Build the second level with a button that toggles aria-expanded and points to the panel with aria-controls. Show a notice when a hidden value differs from its default. Acceptance: works with Enter and Space, values survive closing, validation errors open the panel.",
    "aiCaveats": [
      "Without usage data the cut is a guess: ask for data or label the split as a hypothesis",
      "A closed panel with an invalid field hides the error and blocks submission",
      "Hiding with opacity or zero height alone leaves fields in the keyboard focus order; use the hidden attribute"
    ]
  },
  "information-scent": {
    "summary": "Text and visual cues people use to judge whether a link or path leads to what they want, before paying the cost of following it.",
    "technicalExplanation": "The central idea in Pirolli and Card's information foraging theory, developed at Xerox PARC. People seeking information behave like foraging animals: they try to maximize gain per unit of time, R = G / (TB + TW), where G is the useful information gained, TB the time between sources and TW the time within them. Scent is the local estimate of a path's value, built from nearby cues: label, surrounding text, image and position. It depends on the goal: the same label is strong for one task and weak for another. Computational models score scent as the association between the words of the goal and those of the cues, then turn the scores into click probabilities.",
    "howItWorks": "1. A person has a goal, such as \"cancel subscription\". 2. They read the cues around each link. 3. They estimate how well each one matches the goal. 4. They follow the most promising one. 5. If the scent fades on the next page, they go back or leave the site. Softmax example: scores 2, 1 and 0 for three links give exp(2) = 7.39, exp(1) = 2.72 and exp(0) = 1. The sum is 11.11, so the chances are 67%, 24% and 9%. A vague label such as \"Learn more\" tends to score low for any goal.",
    "problemsSolved": [
      "Why do people pick the wrong menu item and give up even though the content is there?",
      "How do I write links and categories so visitors know where each one goes?",
      "How can I predict which path someone will try first to finish a task?"
    ],
    "whenToUse": [
      "When naming menu items, buttons, categories and search results.",
      "When tests or metrics show people bouncing back and forth between pages.",
      "When reviewing navigation in documentation, dashboards and large catalogs."
    ],
    "whenNotToUse": [
      "In linear flows with a single next step, where there is no path to choose.",
      "As a replacement for user testing: a word model does not measure what your audience understands."
    ],
    "advantages": [
      "Gives a concrete test for a label: does it announce the destination for that goal?",
      "Lets you compare navigation versions with tasks and the rate of correct first clicks.",
      "Explains abandonment that performance metrics do not."
    ],
    "limitations": [
      "Exact word matching misses synonyms, language and jargon: \"end plan\" shares no terms with \"cancel subscription\".",
      "Scent holds for a given goal and audience. A score measured for one task does not carry over to another.",
      "Strong but misleading scent makes things worse: people follow the link, find no answer and may conclude it does not exist."
    ],
    "applications": [
      "Site menus and information architecture",
      "Search result pages, with title and snippet",
      "Documentation portals and help centers",
      "Link text, buttons and thumbnails in catalogs"
    ],
    "aiBasicPrompt": "Review the link labels on this page for the goal \"cancel subscription\". Give each a scent score from 0 to 3, explain it in one sentence and rewrite those below 2. Each new label must name its destination without relying on the surrounding text.",
    "aiAdvancedPrompt": "Audit the navigation below using information foraging. Inputs: a menu tree with labels and descriptions, and 5 user tasks with the correct page for each. For each task, walk the tree level by level, score the scent of every option from 0 to 3 and convert the scores to probabilities with softmax (temperature 1). Output: a table with task, level, expected option, probability and main competitor. Propose new labels wherever the correct option falls below 50%. Acceptance: after the change, the correct option ranks first at every level of all 5 tasks, with no duplicate sibling labels. Treat the scores as a hypothesis to check with first-click testing.",
    "aiCaveats": [
      "Scores from a language model are not real click rates. Validate with tree testing or first-click testing.",
      "Without the goal and audience in the request, the agent only judges how clear a label is in general.",
      "Check that the destination delivers what the new label promises. The agent cannot know this without the page content."
    ]
  },
  "liveness": {
    "summary": "A property requiring that something good eventually happens: a request gets a reply, a process enters the critical section, a protocol decides.",
    "technicalExplanation": "Liveness says something good eventually happens. Safety says something bad never happens. They differ in their counterexamples. A safety violation shows up in a finite prefix of an execution and cannot be undone later. No finite prefix violates a liveness property: every prefix can still be extended to satisfy it. Alpern and Schneider formalized this and proved that every property of executions is the intersection of a safety property and a liveness property. In temporal logic the typical shape is [](request => <>reply): whenever there is a request, there is eventually a reply. There is no deadline. 'Replies within 2 s' is safety, because missing the deadline is observable in finite time.",
    "howItWorks": "1. State the goal, for example: whoever waits for the lock eventually gets in. 2. Declare the fairness assumptions. Weak fairness: an action that stays enabled eventually runs. Strong fairness: an action enabled infinitely often eventually runs. 3. Look for a reachable, fair cycle where the goal never happens. Example: the lock alternates free, busy, free, always taken by someone else. Entering is enabled only in the free state, so it is never continuously enabled. Weak fairness accepts the cycle and the process starves. Strong fairness rules it out.",
    "problemsSolved": [
      "How do I specify that every request in my system eventually gets a reply?",
      "Why do my invariants pass while a worker can still wait forever?",
      "Is a protocol that never does anything also correct?"
    ],
    "whenToUse": [
      "When specifying consensus, queues, locks and leader election.",
      "When reviewing a design that may suffer starvation or livelock.",
      "When modeling in TLA+ with TLC, or in another model checker that supports temporal logic."
    ],
    "whenNotToUse": [
      "When the requirement has a deadline: write it as a time bound (safety) and measure it.",
      "When you only need an invalid state to never occur: an invariant is enough."
    ],
    "advantages": [
      "Rejects solutions that are safe only because they do nothing.",
      "Makes assumptions about scheduler, network and failures explicit.",
      "Splits the proof into two parts with different techniques: invariants and progress arguments."
    ],
    "limitations": [
      "No finite test run demonstrates a violation: a timeout only raises suspicion.",
      "It gives no latency bound: a reply may arrive years later and the property still holds.",
      "By the FLP result, no deterministic consensus in an asynchronous system guarantees termination if one process may crash.",
      "It depends on fairness: if the real scheduler does not satisfy the assumption, the proof does not apply."
    ],
    "applications": [
      "Consensus (Paxos, Raft): safety always, progress only when the network is stable enough.",
      "Mutual exclusion: starvation freedom.",
      "Message queues: every message is eventually delivered, through retransmission.",
      "Eventual consistency across replicas."
    ],
    "aiBasicPrompt": "List the safety and liveness properties of the system I will describe. Write each liveness property as 'whenever X, eventually Y' and say which fairness or network assumption it requires.",
    "aiAdvancedPrompt": "Write a TLA+ specification of the protocol I will describe. Inputs: processes, messages, failure model. Outputs: Init, Next, safety invariants, liveness properties using ~>, and WF_vars or SF_vars conditions per action, each justified. Do not apply fairness to failure actions. Acceptance: TLC finds no counterexample on a 3-process model, and removing a necessary fairness condition makes it show the cycle or the stuttering that violates liveness.",
    "aiCaveats": [
      "Replacing liveness with a timeout changes the property: a timeout is safety and can fail on a correct but slow run.",
      "Deadlock freedom does not imply progress: livelock and starvation of one process remain possible.",
      "WF or SF on the whole Next does not make each process advance. State fairness per action and per process.",
      "In TLC, state constraints can make liveness checking unreliable."
    ]
  },
  "deadlock-freedom": {
    "summary": "A property of a concurrent system in which no group of tasks stays stuck forever, each waiting for a resource that another one in the group holds.",
    "technicalExplanation": "Coffman, Elphick and Shoshani (1971) describe four conditions that must all hold for a deadlock: mutual exclusion, hold and wait, no preemption and circular wait. Breaking any one is enough. Circular wait is usually the practical target: define a total order over locks and acquire them only in increasing order. A task holding lock k then waits only for locks above k, so a chain of waits can never return to its start. In the wait-for graph (task A points to whoever holds what A wants), with single-instance resources a cycle means deadlock, and a depth-first search finds it in O(V + E). The guarantee does not cover starvation or livelock.",
    "howItWorks": "Two transfers use accounts 1 and 2. T1 moves from 1 to 2 and locks 1, then 2. T2 moves from 2 to 1 and locks 2, then 1. If each takes its first lock before the second, the graph becomes T1 → T2 → T1 and both stop. Ordering by id, both ask for 1 before 2: T1 takes 1, T2 waits on 1 while holding nothing, T1 takes 2, finishes and releases. The graph has only the edge T2 → T1, with no cycle. The direction of the transfer no longer affects the locking order.",
    "problemsSolved": [
      "Why does my program sometimes freeze with no error and no CPU usage?",
      "How do I lock two objects at once without two threads blocking each other?"
    ],
    "whenToUse": [
      "Code that holds more than one lock, mutex or database row at a time",
      "Workers or services that wait synchronously for replies from one another",
      "Bounded pools where a task occupies a slot and waits for another task from the same pool"
    ],
    "whenNotToUse": [
      "Each operation uses a single resource and waits for nothing while holding it",
      "The database already detects deadlocks and the application can safely abort and retry the transaction"
    ],
    "advantages": [
      "Lock ordering removes the cycle by construction, with no detector at run time",
      "Tests can check the rule with an assertion on acquisition order",
      "Fine-grained locks remain possible, with more parallelism than a global lock"
    ],
    "limitations": [
      "The order must hold across the whole codebase: one path or callback that locks in reverse reopens the cycle",
      "You need to know which locks are required before taking the first one",
      "Replacing waiting with try-lock and retry can produce livelock",
      "Cycles through full queues, awaits, joins and messages also hang and do not show up in a mutex order"
    ],
    "applications": [
      "Kernels and drivers with many locks",
      "Database transactions",
      "Transfers between accounts or moving items between inventories",
      "Coordination between threads or workers over shared memory"
    ],
    "aiBasicPrompt": "Review this concurrent code. List every place that holds one resource while waiting for another, with file and line. Propose a single acquisition order and apply it. Deliver a test that runs both directions in parallel and finishes within a time limit.",
    "aiAdvancedPrompt": "Analyze this system for deadlock. Input: code with locks, pools, bounded queues, awaits and joins. Output: a resource table, a graph of who waits for whom while holding what, and every cycle found with the interleaving that triggers it. For each cycle, state which Coffman condition the fix breaks. Prefer a total lock order; document the ordering key and add a debug-mode assertion that fails on the first out-of-order acquisition. Acceptance: a stress test with 1000 repetitions finishes without hitting the time limit.",
    "aiCaveats": [
      "Ordering by address only works if it never changes and is the same for everyone contending for the locks, which can fail across processes; in those cases, use a unique, fixed id",
      "When both arguments are the same object, a non-reentrant mutex deadlocks against itself",
      "A timeout only interrupts the wait: without releasing locks and undoing partial state, the problem remains",
      "A passing test does not prove the absence of deadlock, since the outcome depends on interleaving"
    ]
  },
  "linearizability": {
    "summary": "A consistency guarantee where each operation appears to take effect at a single instant between its call and its response, respecting real-time order.",
    "technicalExplanation": "Defined by Herlihy and Wing. A history of calls and responses is linearizable if there is a sequential order of the operations that follows the object's specification and preserves real time: if A finished before B started, A comes before B. Overlapping operations may go in either order. Each one has a linearization point between call and response. The property is local: if every object is linearizable, so is the whole system. Serializability concerns transactions spanning several operations and objects: it requires some serial order, which may ignore the clock. Combining both gives strict serializability.",
    "howItWorks": "Record the call, response and result of every operation, then look for one point for each inside its interval. Example with x = 0: A writes 1 from t=0 to t=10. B reads from t=2 to t=4 and C reads from t=5 to t=7. If B reads 0 and C reads 1, it holds: the write happens between the two reads. If B reads 1 and C reads 0, it fails: C started after B finished and saw an older value. In an implementation, the linearization point is usually a successful compare-and-swap, a section under a lock, or applying a committed entry from a replicated log.",
    "problemsSolved": [
      "How do I make several replicas behave as if there were a single copy of the data?",
      "How do I guarantee that no client reads the old value after a write is acknowledged?",
      "How can I tell whether a concurrent queue or map returned a correct result?"
    ],
    "whenToUse": [
      "Distributed locks and leader election, where two owners at once corrupt data",
      "Uniqueness constraints, such as claiming a username",
      "Specifying and testing concurrent data structures"
    ],
    "whenNotToUse": [
      "View counters, feeds and caches that tolerate stale reads",
      "Systems that must accept writes on every side of a network partition",
      "Invariants across several objects: those need serializable transactions, or strictly serializable ones if real-time order also matters"
    ],
    "advantages": [
      "You can reason as if there were one object running one operation at a time",
      "It composes: linearizable objects used together stay linearizable",
      "The definition itself never forces a pending call to a total operation to wait for another"
    ],
    "limitations": [
      "Under a network partition, a replicated linearizable register cannot answer on every node",
      "Replicated systems pay for coordination: latency grows with the distance to the quorum",
      "It does not make a sequence of operations atomic: read then write still races without compare-and-swap",
      "Checking whether a history is linearizable is NP-complete in the general case"
    ],
    "applications": [
      "Consensus-based coordination and configuration services",
      "Concurrent in-memory queues, stacks and maps",
      "Atomic operations between threads",
      "Testing distributed databases with history checkers"
    ],
    "aiBasicPrompt": "Write a function that takes a register history (start, end, type, value) and the initial value, and returns true if the history is linearizable. Test one valid case and one where a later read returns an older value.",
    "aiAdvancedPrompt": "Audit this system's replicated storage for linearizability. Input: read and write code plus replication settings. For each operation, identify the linearization point. Look for reads served by a lagging replica or a deposed leader, retries without an idempotency key, and read-then-write sequences without compare-and-swap. Output: a list of violations, each with a minimal history (call and response times) that reproduces it, and the fix. Acceptance: a history checker rejects the case before the fix and accepts it after.",
    "aiCaveats": [
      "Read and write quorums (R + W > N) alone do not guarantee linearizability",
      "A timed-out operation may have taken effect: the checker must treat it as pending, not failed",
      "Ordering events by clocks from different machines creates false violations or hides real ones"
    ]
  },
  "vacuous-truth": {
    "summary": "A conditional with a false premise, or a \"for all\" over an empty set, is true because no case can contradict it. That is why [].every returns true.",
    "technicalExplanation": "Under material implication, P → Q is equivalent to ¬P ∨ Q. It is false only when P is true and Q is false. If P is false, the result is true whatever Q says. Quantifiers behave the same way: \"for every x in S, p(x)\" means there is no x in S where p(x) is false. With S empty there is no counterexample, so p(x) and ¬p(x) both pass. The useful invariant is every(A ∪ B) = every(A) && every(B). For it to hold with an empty B, every([]) must be true, the identity of logical AND. some([]) is false, the identity of OR. The statement is true but says nothing about p. In tests, this becomes a green run that checked nothing.",
    "howItWorks": "1. Write the rule as \"for every x in the domain, p(x)\". 2. Look for an x that makes p(x) false. 3. If the domain is empty, the search ends with nothing found and the result is true. Example: the list holds 1 order with total 50, unpaid. The filter total > 100 returns 0 items. found.every(o => o.paid) is true, found.every(o => !o.paid) is also true, and found.some(o => o.paid) is false. 4. To make the test demand evidence, check the size first: found.length > 0 && found.every(...) is false here. The same applies to a forEach with assertions inside: with zero items, no assertion runs.",
    "problemsSolved": [
      "Why does my test pass even when the query returns nothing?",
      "Why does [].every return true for any condition?",
      "How can an \"if P then Q\" rule be true when P never happens?"
    ],
    "whenToUse": [
      "When reviewing tests that iterate over the results of a filter, query or selector",
      "When validating lists that may arrive empty, such as permissions, items or signatures",
      "When specifying rules like \"every request gets a response\", which pass if there are no requests"
    ],
    "whenNotToUse": [
      "When the business rule requires at least one element: check existence along with the \"for all\"",
      "When \"if P then Q\" means cause or relevance, which material implication does not express"
    ],
    "advantages": [
      "every over a union is the AND of every over each part, with no special case for an empty part",
      "Recursions and reductions get a defined base case: true",
      "A rule that does not apply to an item does not reject it"
    ],
    "limitations": [
      "A check such as files.every(isSigned) approves an upload with zero files",
      "A test with assertions inside a loop over an empty list passes without running any",
      "every skips holes in sparse arrays: new Array(3).every(...) also returns true"
    ],
    "applications": [
      "Auditing test suites that pass without checking anything",
      "Input validation and authorization rules",
      "Formal verification, where an unreachable premise makes a property pass",
      "Base cases in induction proofs and list reductions"
    ],
    "aiBasicPrompt": "Review the tests and validations in this file. List each every, all or loop with assertions whose domain can be empty. For each one, propose a check on the expected size and an empty-input test that fails before the fix.",
    "aiAdvancedPrompt": "Input: JavaScript source and test suite. Look for vacuous truths: every over a filtered array, forEach with expect inside, implications !p || q where p is never true in the tests. Output: a table with file, line, domain, how it can become empty, and the fix. For each finding, use the business rule to decide whether empty is valid; if not, require length > 0 or the exact count. For implications, add a case where p is true. Acceptance: each fixed test must fail when the data source returns [] and pass with the sample data.",
    "aiCaveats": [
      "Replacing every with length > 0 && every everywhere breaks cases where an empty list is valid, such as a cart with no coupons to validate",
      "length > 0 does not catch sparse arrays: new Array(3) has length 3 and no visited element",
      "Line coverage does not prove the assertion ran for any item: check how many items were examined"
    ]
  }
};
