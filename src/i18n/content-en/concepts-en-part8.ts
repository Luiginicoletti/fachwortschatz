import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART8: Record<string, ConceptTranslationEn> = {
  "skeletal-animation": {
    "summary": "Deforms a mesh from a joint hierarchy: each vertex follows a few bones, in the proportion set by its skinning weights.",
    "technicalExplanation": "Animation moves a few joints instead of thousands of vertices. Each joint has a local transform, and its global transform is the parent's global times that local one. At bind pose you store the inverse of each joint's global transform (the inverse bind matrix, B_j⁻¹). The skinning matrix is M_j = G_j * B_j⁻¹, where G_j is the current global transform. Linear blend skinning (LBS) computes v' = sum(w_j * M_j * v), with weights that add up to 1. At bind pose M_j is the identity, so the mesh is unchanged. A limit of 4 influences per vertex is common. Cost grows linearly with vertices times influences and fits the vertex shader well. Because an average of rotation matrices is not a rotation, strong bends and twists lose volume.",
    "howItWorks": "1. Sample the keyframes at the current time to get each joint's local transform. 2. Walk the hierarchy from parent to child: G = G_parent * L. 3. Compute M_j = G_j * B_j⁻¹. 4. For each vertex, apply the matrices of its bones and add the results by weight. A 2D example: elbow at (1, 0), vertex at (2, 0), upper arm still, forearm rotated 90°, weights 0.5 and 0.5. The first bone gives (2, 0), the second gives (1, 1), and the result is (1.5, 0.5). The distance to the elbow drops from 1 to 0.707.",
    "problemsSolved": [
      "How do I make a 3D character bend its arm without animating every vertex?",
      "How can I animate a dense mesh without storing every position for every frame?",
      "Why does my character's wrist pinch like a twisted candy wrapper when it rotates?"
    ],
    "whenToUse": [
      "Characters, creatures and jointed mechanisms that need continuous skin across joints.",
      "When many clips share one rig and must be blended in real time.",
      "When the pose comes from IK, physics or code and the mesh has to follow."
    ],
    "whenNotToUse": [
      "Rigid parts with no deformation: animating each object's transform is enough.",
      "Shapes with no bone structure, such as fine facial expressions, which call for blend shapes.",
      "Fluids or loose cloth, where the motion comes from simulation."
    ],
    "advantages": [
      "Stores transforms per joint instead of positions per vertex.",
      "Each vertex is computed independently, so it parallelizes on the GPU.",
      "The same pose can come from clips, IK or a ragdoll."
    ],
    "limitations": [
      "LBS collapses the mesh cross-section on twists near 180° (candy wrapper) and loses volume on bends. Repainting weights does not fix the twist.",
      "With a 4-influence limit, dropping weights without renormalizing the sum to 1 shifts vertices.",
      "A joint order that differs between vertex indices and the matrix list, or inverse bind matrices in another space, deforms the whole mesh.",
      "Muscles, wrinkles and contact need extra bones, blend shapes or simulation."
    ],
    "applications": [
      "Game characters.",
      "Digital creatures and characters in film and series.",
      "Avatars in virtual reality and web applications.",
      "Products with flexible parts, such as cables and hoses, in 3D viewers."
    ],
    "aiBasicPrompt": "Implement linear blend skinning in a vertex shader. Inputs: position, 4 joint indices, 4 weights and an array of matrices M_j = global * inverseBind. Output: the deformed position. Verify that at bind pose the mesh is identical to the original.",
    "aiAdvancedPrompt": "Implement the skeletal animation pipeline for a glTF 2.0 asset. Inputs: node hierarchy, skin.joints, inverseBindMatrices, JOINTS_0, WEIGHTS_0 and animation channels. Output: deformed positions and normals at time t. Interpolate translation and scale linearly and rotation with slerp, compute globals from parent to child, build the matrices in skin.joints order and normalize the normals. Parameters: time t and looping. Criteria: bind pose with a maximum error of 1e-5, weights adding up to 1 and as many matrices as joints.",
    "aiCaveats": [
      "Multiplying as B⁻¹ * G with column vectors is a common mistake. The order is G * B⁻¹.",
      "Do not apply the mesh node transform twice: glTF says to ignore it for skinned meshes.",
      "Normals must go through the blended matrix and be renormalized; with non-uniform scale, use the inverse transpose.",
      "Quaternions q and -q are the same rotation: fix the sign before interpolating."
    ]
  },
  "control-rig": {
    "summary": "A layer of controls and constraints over a skeleton: the animator moves simple handles and a graph computes each bone transform.",
    "technicalExplanation": "The deformation skeleton drives the mesh, but posing it bone by bone is slow. A control rig adds controls, helper bones and constraints on top, evaluated in order as a dependency graph. Each control keeps a rest offset so that zero means the neutral pose: world = parent × offset × local. The forward solve reads controls and writes bones. The backward solve does the reverse, local = inverse(parent × offset) × bone, which lets you move existing animation onto the controls. A constraint applies a target's position, rotation or scale with a weight from 0 to 1. Evaluation order changes the result, and dependency cycles have no single answer.",
    "howItWorks": "1. Create controls where the animator wants to grab: hips, feet, hands, head. 2. Store a rest offset on each one. 3. Every frame, evaluate in order: parents before children, then IK and constraints, then write the bones. 4. 2D example: parent at (0, 1) rotated 90°, offset of 2 in x and a local control value of 1 in x. The bone lands at (0, 4). 5. A position constraint with a target at y = 6 and weight 0.5 moves the bone to y = 5.",
    "problemsSolved": [
      "How can I animate a character without rotating dozens of bones one at a time?",
      "How do I keep a hand attached to an object while the body moves?",
      "How can I adjust imported animation without keyframing it again from scratch?"
    ],
    "whenToUse": [
      "Hand keyframing characters and creatures",
      "Fix-ups layered over motion capture",
      "Runtime procedural adjustments such as aiming or planting a limb"
    ],
    "whenNotToUse": [
      "Rigid objects that a single transform already animates",
      "Plain clip playback where the baked bones are enough",
      "Distant crowds, where the per character graph cost does not show on screen"
    ],
    "advantages": [
      "The animator works with a few meaningful handles",
      "Rig logic is reused across animations",
      "The deformation skeleton stays clean for export"
    ],
    "limitations": [
      "A wrong offset or space (world, local, parent) makes the bone jump when the constraint is enabled",
      "Switching between FK and IK without matching the poses causes pops",
      "The backward solve loses information when the rig has fewer degrees of freedom than the animation",
      "Cost grows with the number of characters, controls and solvers evaluated per frame"
    ],
    "applications": [
      "Character animation in games",
      "Cinematics authored inside the engine",
      "Creature rigs for film and series",
      "Mechanical rigs such as pistons and articulated arms"
    ],
    "aiBasicPrompt": "Build a 2D control rig in JavaScript for a two bone arm. Inputs: a hand control and an elbow control. Output: bone angles from analytic IK. Acceptance: the tip stays within 0.001 of the control whenever it is reachable.",
    "aiAdvancedPrompt": "Implement a control rig evaluator. Inputs: a bone hierarchy with rest pose, controls with offsets and an ordered list of constraints (position, rotation) with weights from 0 to 1. Provide a forward solve (controls to bones) and a backward solve (bones to controls) using world = parent × offset × local and quaternions for rotation. Detect dependency cycles and fail with the cycle path. Acceptance: with constraints at weight 0, zeroed controls reproduce the rest pose; with one control per bone and constraints at weight 0, backward then forward returns the original pose with error below 1e-5; weight 0 leaves the bone unchanged.",
    "aiCaveats": [
      "Check the matrix convention: parent × offset × local holds for column vectors; with row vectors, as in Unreal, the order is local × offset × parent. Mixing the two only looks right without rotation or scale",
      "Blending Euler angles by weight produces wrong spins; use shortest path quaternions",
      "Control rig node and API names change between engine versions; check the docs for your version"
    ]
  },
  "full-body-ik": {
    "summary": "Solves the whole skeleton at once so hands, feet and head chase their targets together, moving the hips as well.",
    "technicalExplanation": "The skeleton is a tree with a movable root, usually the pelvis, and several effectors with their own targets. Chains that share bones, such as both arms and the spine, are coupled: solving them one at a time lets the last one undo the others. The solver handles them together, keeping bone lengths invariant and using weights, stiffness and joint limits to decide which parts give way. Common approaches are the Jacobian (stack the errors into one system Δx = J Δθ, solved with damped least squares), tree-shaped FABRIK, and position-based solvers such as the one in Unreal's Full Body IK. Incompatible targets have no exact solution: the result is a compromise set by the weights. Cost grows with bones, effectors and iterations.",
    "howItWorks": "1. Define the root, effectors, targets and per-bone stiffness. 2. Start from the animated pose of the frame. 3. In the FABRIK version, walk each chain from its effector to the shared joint, placing points at fixed distances. 4. Each chain proposes a position for that joint; take the weighted average. If the left hand asks for the chest at (-0.2, 1.6) and the right one at (0.4, 1.4), with equal weights it goes to (0.1, 1.5). 5. Continue down to the root, which may move. 6. Go back from the root to the tips, restoring lengths and applying limits. 7. Repeat until the error drops below the tolerance or the iteration budget runs out.",
    "problemsSolved": [
      "How do I make a character pick up a low object by bending hips and spine, not just the arm?",
      "How do I keep the feet planted while both hands hold a wheel or a ladder?",
      "How do I fit an animation to a character or set with different sizes without losing contacts?"
    ],
    "whenToUse": [
      "Several contact points must hold in the same frame",
      "A limb can only reach if the pelvis, spine or shoulders move",
      "VR interactions where only the head and hands are tracked"
    ],
    "whenNotToUse": [
      "A single arm or leg with a fixed root: a single-chain or two-bone solver is cheaper and more predictable",
      "Distant characters or crowds where the correction is not visible",
      "When you need dynamic balance driven by forces, which calls for physics simulation"
    ],
    "advantages": [
      "Spreads motion across the body instead of overstretching one limb",
      "Handles effectors competing for the same bones in one solution",
      "Starts from existing animation and corrects only what is needed"
    ],
    "limitations": [
      "Without a center of mass task or constraint, the pose can hit the target and still look about to fall",
      "Without limits and a preferred bend, knees and elbows can flip",
      "Unreachable or conflicting targets leave residual error and can jitter",
      "Iteration order and count change both the result and the per-frame cost"
    ],
    "applications": [
      "Grabbing and leaning on objects in games",
      "VR avatars",
      "Motion capture retargeting",
      "Posing in animation tools",
      "Adapting to uneven terrain"
    ],
    "aiBasicPrompt": "Implement Full-Body IK with FABRIK for a tree skeleton. Inputs: joints with parents, root, targets for hands and feet. Output: joint positions. Acceptance: bone lengths preserved and every reachable effector within 1 cm of its target.",
    "aiAdvancedPrompt": "Implement a full-body IK solver. Inputs: hierarchy with an animated pose, movable root, effectors with target and weight from 0 to 1, per-joint stiffness and angle limits, maximum iterations and tolerance in meters. Output: local bone rotations. Solve coupled chains together, merge proposals at branch joints with a weighted average and start every frame from the animated pose. Verify: bone lengths unchanged (error < 0.001), no limit violated, weight 0 reproduces the animation, and unreachable targets produce no NaN and no frame-to-frame jitter.",
    "aiCaveats": [
      "Convert targets from world space to component space before solving and check units (cm in Unreal, m in glTF)",
      "FABRIK computes positions; rebuild rotations from the reference pose so bone twist is not lost",
      "Feeding the previous frame's output back as input accumulates drift; always start from the animated pose",
      "Applying angle limits only at the end breaks contacts; apply them inside the iterations"
    ]
  },
  "foot-ik": {
    "summary": "Adjusts an animated character's feet, knees and pelvis at runtime so the soles meet uneven ground, steps and slopes.",
    "technicalExplanation": "Animation is authored on a flat plane. Foot IK corrects the pose afterwards: it measures the ground under each foot, moves the ankle target by the height difference and solves the leg with two-bone IK. By the law of cosines, with thigh a, shin b and hip-to-target distance d: cos(knee) = (a² + b² - d²) / (2ab). A solution exists only if |a - b| <= d <= a + b. That is why the pelvis has to drop: an offset close to min(0, hLeft, hRight) lets the lower foot reach its step while the other knee bends further. The ground normal sets the foot rotation.",
    "howItWorks": "1. Evaluate the animation and read the ankle positions. 2. Cast a ray down under each foot and keep height and normal. 3. Compute each foot offset from the animation plane. 4. Lower the pelvis by the most negative offset, if any, with smoothing. 5. Solve each leg and rotate the foot to the normal. Example: hip at 0.9 m, 0.5 m thigh and shin, ground at +0.1 on the left and -0.2 on the right. The pelvis drops 0.2, leaving the hip at 0.7. The distances become 0.6 and 0.9 m, and the knees open to about 74° and 128°.",
    "problemsSolved": [
      "How do I stop my character's feet from floating or clipping on slopes?",
      "How can my character stand on steps without an animation for every height?"
    ],
    "whenToUse": [
      "Third-person characters on rough terrain, stairs or rubble",
      "Idle poses on slopes and steps seen up close",
      "Final correction over locomotion authored on flat ground"
    ],
    "whenNotToUse": [
      "Ground that is always flat, where the rays only add cost",
      "Distant characters or crowds whose contact is not visible",
      "Jumps, falls and ragdoll, when the feet should not seek the ground"
    ],
    "advantages": [
      "Reuses the same animations on any relief",
      "The analytic two-bone solution has constant cost and no iterations",
      "Can be faded in and out with a weight from 0 to 1"
    ],
    "limitations": [
      "A target beyond a + b straightens the knee and causes pops; clamp the distance",
      "Rays on step edges flip between heights and make foot and pelvis jitter",
      "World-space targets applied as component-space values displace the feet",
      "It does not stop horizontal foot sliding; that needs foot locking"
    ],
    "applications": [
      "Third-person action and exploration games",
      "Avatars in VR and virtual worlds",
      "NPCs standing on stairs and ramps",
      "Training simulators with characters on foot"
    ],
    "aiBasicPrompt": "Implement Foot IK for a humanoid skeleton. Inputs: animated pose and a raycast(origin, direction) function. Output: pose with adjusted pelvis and legs. Criterion: on a 20 cm step, each ankle ends within 1 cm of its target.",
    "aiAdvancedPrompt": "Implement Foot IK as a post-animation pass. Inputs: pelvis, hip, knee and ankle transforms, reference plane, raycast. For each foot, compute height offset and normal. Apply min(0, offsets) to the pelvis with a configurable limit and frame-rate independent smoothing. Solve each leg with the law of cosines, preserving the knee bend plane and clamping d between |a-b| and a+b. Weight the effect from 0 to 1 and zero it in the air. Test: 20 cm step, 20° ramp, no pose jumps between frames.",
    "aiCaveats": [
      "State the space (world or component) and up axis of every vector",
      "The ankle height above the sole must be kept in the target",
      "Start from the frame's animated pose; feeding back the corrected pose accumulates the offset",
      "Make the ray ignore the character's own capsule and mesh"
    ]
  },
  "motion-matching": {
    "summary": "Searches a motion capture database for the frame whose pose and future trajectory best fit what the character needs now, then continues playback from there.",
    "technicalExplanation": "Every frame in the database becomes a feature vector x describing the current pose and the path ahead. One published locomotion setup uses 27 numbers: trajectory position and facing 20, 40 and 60 frames ahead (at 60 Hz), foot positions and velocities, and hip velocity, all in character local space. The search is a nearest neighbor query: cost(i) = sum of w_j (x_ij - q_j)², where q is the query. Each feature is divided by its standard deviation across the database, so meters and meters per second can be compared. Brute force costs O(frames × dimensions) per search, and memory grows linearly with the amount of animation.",
    "howItWorks": "1. Offline, extract and normalize the features of every frame. 2. At runtime, build the query q: pose features come from the frame now playing and the trajectory comes from player input, often smoothed with springs. 3. Every N frames, or when input changes sharply, find the lowest cost. Example with q = (1.0, 0.0) and weights of 1: candidate A = (0.8, 0.5) costs 0.04 + 0.25 = 0.29 and B = (1.2, 0.1) costs 0.04 + 0.01 = 0.05, so B wins. 4. If the winner is cheaper than the current frame, jump to it and smooth the transition. Otherwise advance one frame.",
    "problemsSolved": [
      "How do I make a character start, stop and turn naturally without hand building hundreds of transitions?",
      "How can the game pick the piece of mocap that matches what the player is asking for?"
    ],
    "whenToUse": [
      "Third person locomotion with many variations of speed, direction, starts and stops",
      "Projects with enough motion capture to cover the possible inputs",
      "When the locomotion state graph has grown too large to maintain"
    ],
    "whenNotToUse": [
      "A small set of clips, where a state machine with blend spaces is enough",
      "Actions that need frame exact timing and instant response, which a search can hardly guarantee",
      "Platforms without memory to spare for the animation database"
    ],
    "advantages": [
      "Removes much of the manual authoring of transitions",
      "Uses long captures without cutting them into cycles",
      "Behavior changes by swapping data, features or weights, with no graph redesign"
    ],
    "limitations": [
      "It only replays what the database holds: an uncaptured move comes out as the closest frame, with sliding feet or lag",
      "Memory and search time grow with the amount of data",
      "Badly tuned weights trade pose fidelity for responsiveness, or the reverse, and can cause repeated jumps between frames",
      "The chosen animation's path differs from the requested one, and correcting the character can make the feet slide"
    ],
    "applications": [
      "Player character locomotion in action games",
      "Character movement in melee combat games such as For Honor",
      "Non player characters following navigation paths",
      "Kinematic controller that drives a physically simulated character"
    ],
    "aiBasicPrompt": "Implement a motion matching search: take an array of feature vectors (one per frame) and a query, normalize by standard deviation and return the index with the lowest weighted squared distance. Test: querying frame k itself must return k with cost 0.",
    "aiAdvancedPrompt": "Implement a motion matching controller for locomotion. Inputs: clips with joint and root positions at 60 Hz, desired velocity from the joystick and per group weights. Features in character local space: trajectory and facing at 20, 40 and 60 frames, foot positions and velocities, hip velocity. Normalize by standard deviation. Search every N frames (parameter) and when input changes sharply. Exclude frames without enough future in the clip. Switch only if the cost beats the current frame, and smooth the transition. Output: frame index and cost per group. Verify that a KD-tree or bounding box search returns the same index as brute force.",
    "aiCaveats": [
      "Compute features in character local space. In world coordinates, the same motion elsewhere or facing another way stops matching",
      "Velocities depend on sample rate: derive them in units per second and use the same rate for database and query",
      "The last frames of each clip have no future trajectory. Exclude or extrapolate them, never read into the next clip in the array",
      "Without a cost margin for switching, the search can alternate between similar frames and jitter"
    ]
  },
  "animation-blending": {
    "summary": "Combines two or more skeleton poses with time-varying weights, so animations can switch or mix without visible jumps.",
    "technicalExplanation": "Each animation is sampled into a pose: one local transform per joint, relative to its parent. Blending happens joint by joint. Translation and scale use a weighted average with weights summing to 1. Rotation uses quaternions: slerp between two poses, or a weighted sum followed by normalization (nlerp) for several. Since q and -q are the same rotation, flip the sign when the dot product is negative. A crossfade ramps the weight from 0 to 1 and evaluates both animations during that window, which doubles sampling. Cycles such as walk and run must be synchronized by phase, or planted feet get mixed with feet in the air.",
    "howItWorks": "1. Advance each clip's time; for cycles, use a shared phase from 0 to 1. 2. Sample each local pose. 3. Compute the weight, for example w = t / duration, clamped to [0, 1]. 4. Blend every joint. In a 0.2 s crossfade, t = 0.05 s gives w = 0.25: a knee at 20° in the walk and 60° in the run ends up at 30°. If the walk cycle lasts 1.0 s and the run cycle 0.6 s, at w = 0.5 the shared cycle lasts 0.8 s. 5. Convert to model space and skin the mesh.",
    "problemsSolved": [
      "How do I go from idle to walking without the character snapping into a new pose?",
      "How can I get an in-between jog from one walk clip and one run clip?",
      "How do I make the character wave an arm while the legs keep walking?"
    ],
    "whenToUse": [
      "Transitions between locomotion, attack and idle states.",
      "Continuous variation driven by speed or direction.",
      "Bone-masked layers, such as separate upper body and legs."
    ],
    "whenNotToUse": [
      "Very different poses, such as standing and lying down, which need a dedicated transition clip.",
      "Precise hand or foot contact with the scene without an IK correction pass."
    ],
    "advantages": [
      "A few clips cover many situations.",
      "Cost grows linearly with joints and active clips.",
      "The weight is a simple parameter to drive from code."
    ],
    "limitations": [
      "Feet slide when clips differ in phase, speed or root orientation.",
      "Averaging rotations that are far apart can take the wrong path and twist a limb.",
      "Blending in local space does not preserve world positions of hands and feet.",
      "Many simultaneous clips raise CPU sampling cost."
    ],
    "applications": [
      "Character locomotion in games.",
      "Transitions inside animation state machines.",
      "Aim or gesture layers on top of walking.",
      "Avatars in web 3D apps."
    ],
    "aiBasicPrompt": "Implement a crossfade between two skeleton poses. Inputs: local joint rotations as quaternions, elapsed time and duration. Output: the pose blended with slerp. Check that w = 0 returns the first pose and w = 1 the second.",
    "aiAdvancedPrompt": "Implement a mixer for N skeletal clips. Inputs: clips with local translation, rotation (quaternion) and scale, weights, a per-joint mask and a synchronized phase for cycles. Normalize the weights, align quaternion hemispheres to a reference, use a normalized weighted sum and allocate nothing per frame. Output: the local pose. Tests: quaternions have unit length, q and -q give the same result, and a single weight reproduces its clip.",
    "aiCaveats": [
      "Do not blend Euler angles or matrices element by element.",
      "Align quaternion signs before adding them.",
      "Blend local transforms, before building world and skinning matrices.",
      "Keep time and duration in the same unit; a zero duration must switch poses without dividing by zero."
    ]
  },
  "blend-spaces": {
    "summary": "Places animations on a parameter axis or plane and computes blend weights from the current point, such as speed and movement direction.",
    "technicalExplanation": "Each clip is a sample with a coordinate in a 1D or 2D parameter space. Every frame the current point p becomes weights wi ≥ 0 with Σwi = 1, and the pose is the clips blended by those weights. In 1D the two neighboring samples are used: t = (p - a) / (b - a). In 2D, one option is to triangulate the samples and take the barycentric coordinates of the triangle containing p, so at most 3 clips are active. Another is gradient band interpolation: hi = min over j ≠ i of 1 - ((p - pi)·(pj - pi)) / |pj - pi|², clamped at zero and normalized. Locomotion cycles need phase sync, with the same foot planted at the same normalized time. Without it the legs cancel each other and the feet slide.",
    "howItWorks": "1. Pick the axes and their units, for example speed in m/s. 2. Place each clip at the coordinate it actually produces. 3. Every frame, clamp p to the axis range and smooth the input. 4. Find the weights. 1D example: walk at 1.5 m/s, run at 4 m/s and p = 2.5 give t = 0.4, so 60% walk and 40% run. 5. Sync the phase: with 1.0 s and 0.7 s cycles, the blended cycle lasts 0.6·1.0 + 0.4·0.7 = 0.88 s. 6. Sample every clip at the same phase and blend bone translations and rotations.",
    "problemsSolved": [
      "How do I make a character go from walking to running without a visible jump?",
      "How can I cover every movement direction with only a few recorded clips?",
      "How do I aim up, down and sideways from a handful of poses?"
    ],
    "whenToUse": [
      "Locomotion driven by one or two continuous parameters",
      "Aim and look offsets driven by yaw and pitch",
      "Continuous variations of one motion, such as leaning into turns"
    ],
    "whenNotToUse": [
      "Discrete actions with no in-between, such as attacking and jumping",
      "Control that depends on many parameters or on the future trajectory",
      "Clips with incompatible contacts or rhythms"
    ],
    "advantages": [
      "Continuous response to gameplay parameters",
      "Predictable cost, tied to the number of active clips",
      "Animators shape the result by placing samples"
    ],
    "limitations": [
      "Feet slide when a sample's coordinate differs from the clip's real speed or phases are out of sync",
      "An angle axis must wrap at -180° and 180°, or the pose pops when crossing the limit",
      "Outside the sampled region the system does not extrapolate new motion",
      "Very thin triangles make weights change sharply with small changes in p"
    ],
    "applications": [
      "Character locomotion in games",
      "Strafing in shooters",
      "Weapon and head aim offsets",
      "Gait blending for animals and creatures"
    ],
    "aiBasicPrompt": "Implement a 1D blend space in JavaScript. Input: a sorted list of {clip, value} and a parameter p. Output: the weight of each clip. Clamp p to the ends. Check: weights sum to 1 and p equal to a sample gives it weight 1.",
    "aiAdvancedPrompt": "Implement a 2D locomotion blend space. Inputs: samples {clip, vx, vy in m/s in character local space, cycle duration, foot markers} and the current velocity. Triangulate the samples, use barycentric weights and project outside points onto the nearest edge. Sync phase using the markers and use the weighted average as duration. Smooth the input independently of frame rate. Output: weights and phase. Checks: weights ≥ 0 summing to 1, continuity across edges and weight 1 on each sample.",
    "aiCaveats": [
      "Check that the axes use velocity in character local space; world space swaps clips when the character turns",
      "Check units: Unreal works in cm/s by default, so samples in m/s are off by a factor of 100",
      "Blend rotations as quaternions in the same hemisphere and normalize the result",
      "Do not advance each locomotion clip on its own clock"
    ]
  },
  "animation-state-machine": {
    "summary": "A graph of states where each state plays a clip or blend, and transitions define when and how to crossfade from one pose to the next.",
    "technicalExplanation": "It is a finite state machine whose output is a pose. Outside a transition, the active state produces the pose. During a transition, source and destination are evaluated together and mixed with weight w = clamp(t / duration, 0, 1), usually lerp for translation and scale and slerp or nlerp for rotation. Changing state therefore takes time, which raises two problems a logic state machine does not have. Synchronization: walk and run cycles must be in the same phase, or the feet cross in the mix. Interruption: a new condition can appear halfway through a crossfade, and the system must decide which transitions may cut the current one and which pose the new one starts from. While the blend lasts, you pay for evaluating both sources.",
    "howItWorks": "1. Every frame, the code updates parameters such as speed and grounded. 2. Exit conditions of the current state are tested in priority order. 3. When one passes, the crossfade starts: with a 0.2 s duration, at t = 0.05 s the destination weighs 0.25. 4. Synced cycles advance a shared phase. With a 1.0 s walk, a 0.6 s run and weight 0.5, the cycle lasts 0.8 s. 5. If another allowed transition fires, the current blend is interrupted and the new one starts from the in-progress pose. 6. When w reaches 1, the destination becomes the current state.",
    "problemsSolved": [
      "How do I take a character from standing to walking without the pose popping?",
      "How do I stop the feet from sliding or crossing when a walk turns into a run?",
      "How do I let a jump cut off a transition that is still halfway?"
    ],
    "whenToUse": [
      "Characters with a known set of actions and clear rules for moving between them.",
      "When designers need to tune durations and conditions in a visual editor.",
      "Actions with a start, middle and end, such as jumping, attacking and landing."
    ],
    "whenNotToUse": [
      "Objects that play a single animation or a fixed sequence.",
      "Continuous variation in speed and direction, which a blend space handles inside one state.",
      "Locomotion with hundreds of clips, where motion matching avoids wiring transitions by hand."
    ],
    "advantages": [
      "The flow is explicit, and you can debug which state and transition are active.",
      "Each transition has its own duration, condition and interruption rule.",
      "States can hold blend spaces, which cuts the number of nodes."
    ],
    "limitations": [
      "The number of transitions can grow with the square of the number of states.",
      "Long crossfades delay the response to input and make feet slide.",
      "Blending clips with different phases or foot contacts produces crossed legs.",
      "Badly configured interruptions cause flickering between two states or pose pops."
    ],
    "applications": [
      "Playable character locomotion",
      "Visible NPC behavior",
      "Combat sequences with attack and recovery",
      "Interactive avatars on the web"
    ],
    "aiBasicPrompt": "Create an animation state machine with Idle, Walk and Jump. Inputs: speed in m/s and grounded. Output: active clips and weights every frame. Use a configurable crossfade in seconds. Check that the weights add up to 1.",
    "aiAdvancedPrompt": "Implement an animation state machine updated by dt in seconds. Inputs: parameters, a list of states with clip and duration, transitions with source, destination, condition, priority, crossfade duration and an interruptible flag. Outputs: local pose per bone, current state and active transition. Sync Walk and Run by normalized phase. On interruption, start from the pose visible in that frame. Use hysteresis on speed thresholds. Test: weights add up to 1, no bone changes more than a set limit between frames, and speed at a threshold does not toggle states.",
    "aiCaveats": [
      "Check the duration unit: Unity takes seconds or a fraction of the source state, depending on Fixed Duration.",
      "Interpolating Euler angles, or quaternions without fixing the sign, rotates the bone the long way round.",
      "Keeping only the previous clip name and restarting the blend on interruption makes the pose jump.",
      "Root motion from both states must be blended with the same weights, or the character moves at the wrong speed."
    ]
  },
  "root-motion": {
    "summary": "The animation drives movement: the root bone's change each frame is taken off the skeleton and applied to the character capsule in the world.",
    "technicalExplanation": "A root motion clip stores the character's translation and rotation over time on the root bone. The engine does not let that movement play directly on the mesh. It computes the root delta between the previous and current time, rotates it by the character's orientation, moves the capsule with collision, and keeps the skeleton root pinned to the capsule. If the root does not rotate in the clip: position += R_character * (root(t1) - root(t0)). If it does, the root rotation at t0 must first be undone: R_character * R_root(t0)^-1 * (root(t1) - root(t0)). Speed becomes a property of the clip, which reduces foot sliding. The alternative is in-place animation: the clip cycles on the spot and code sets the velocity. Input feels more direct, but feet can skate when the two speeds disagree.",
    "howItWorks": "1) The animator exports the clip with the travel on the root bone. 2) Each update, the engine samples the root at t0 and t1. 3) It subtracts the two samples and, if the clip wrapped around, adds the full cycle. 4) It converts the delta to world space using the character's yaw. 5) It moves the capsule and resolves collisions. Example: a 1 s cycle advances 1.5 m. From t = 0.9 s to t = 1.1 s the delta is 0.15 m before the wrap plus 0.15 m after it, 0.3 m in total. With a 90 degree yaw, that local +Z advance becomes world +X.",
    "problemsSolved": [
      "How do I stop my character's feet from sliding while walking or attacking?",
      "How can an attack, dodge or climb move the character exactly as the animator authored it?"
    ],
    "whenToUse": [
      "Attacks, dodges, finishers and interactions with uneven travel.",
      "Locomotion starts, stops and turns where foot contact matters."
    ],
    "whenNotToUse": [
      "Controls that need instant response and code-tunable speed, such as platformers or fast shooters.",
      "When clips are in-place and gameplay already defines the path."
    ],
    "advantages": [
      "Steps and travel stay in sync.",
      "Accelerations and pauses come ready made in the clip."
    ],
    "limitations": [
      "Speed and distance are locked to the clip. Reaching a variable target needs an adjustment such as motion warping.",
      "In multiplayer, client and server must play the same span of animation. In Unreal, the documented way to replicate root motion is an Animation Montage triggered through an RPC.",
      "The vertical axis competes with gravity. Unreal ignores root motion Z while walking or falling.",
      "Adding only root(t1) - root(t0) without handling the loop snaps the character backwards every cycle."
    ],
    "applications": [
      "Melee combos in action games.",
      "Climbing, vaulting and opening doors.",
      "Locomotion with motion matching.",
      "Cutscenes that hand control back at the right spot."
    ],
    "aiBasicPrompt": "Implement root motion: take the clip, previous and current time and the character yaw, and return the world displacement. Handle the loop wrap. Accept it if one full cycle adds up to exactly the clip's stride.",
    "aiAdvancedPrompt": "Implement root motion extraction for a character controller. Inputs: root translation and rotation tracks, t0, t1, duration, loop flag, character orientation. Outputs: world position delta and yaw delta. Express the delta in the root's space at t0, add full cycles when looping, zero the root in the pose, move the capsule through the collision routine and let gravity own the vertical axis. Acceptance: the result after 1 s must match between 30 Hz and 120 Hz steps within 1 mm, with no jump at the loop seam.",
    "aiCaveats": [
      "Check the file's up axis and units: Unreal uses Z and centimeters, Unity uses Y and meters.",
      "Strip the root movement from the pose after extracting it, or the mesh moves twice.",
      "When blending clips, blend the deltas by the blend weights, not the absolute root positions."
    ]
  },
  "motion-warping": {
    "summary": "Adjusts an animation clip at runtime so the character reaches a variable target, such as the edge of a wall, while keeping the style of the original motion.",
    "technicalExplanation": "The clip carries a trajectory p(t), usually the root motion. A window [t0, t1] marks where it may change. The additive form is p'(t) = p(t) + w(t)·(target − p(t1)), with w going from 0 at t0 to 1 at t1. Nothing changes before the window and the error is zero at t1. Because the correction is a smooth offset added to the curve, the detail of the motion survives. Rotation follows the same idea with quaternions. Witkin and Popović (1995) formulated the method on motion parameter curves, with scaling, offsets and time warping driven by keyframes. In Unreal, the Skew Warp modifier applies the correction to root motion inside windows marked on the montage. The per-character cost is small: a few vector operations per frame.",
    "howItWorks": "1. The animator marks the window where the clip may be warped and names the target.\n2. The game computes the target, for example with a raycast on the obstacle edge, and registers it under that name.\n3. Each frame, it measures the gap between the target and the point the original clip would reach at the end of the window.\n4. It applies a share of that error, growing across the window.\nExample: by the end of the window the clip moves 200 cm and the target is 220 cm away, so the error is 20 cm. Halfway through the window, with a smoothstep weight of 0.5, 10 cm are added. At the end, all 20 cm are added.",
    "problemsSolved": [
      "How can one vault animation work for walls of different heights?",
      "How do I make a melee attack end at the right distance from the enemy?",
      "How do I line a character up with a door or chair without a snap at the end?"
    ],
    "whenToUse": [
      "Actions with a clear start and end, such as vaults, climbs, finishers and object interactions.",
      "Targets that vary in position or facing within a moderate range around the original clip.",
      "When authoring a clip for every distance and height would cost too much."
    ],
    "whenNotToUse": [
      "Large differences from the clip: pick another clip or use a blend space.",
      "Continuous locomotion with no arrival point, which suits motion matching or blend spaces.",
      "When only a hand or foot must touch a point: IK solves it without moving the trajectory."
    ],
    "advantages": [
      "One clip covers a family of targets.",
      "Keeps the authored timing and style when the correction is small.",
      "Cheap at runtime, with no physics simulation."
    ],
    "limitations": [
      "Large corrections cause foot sliding, stretched strides and implausible speed.",
      "Warping the trajectory does not test collision: the corrected path can pass through geometry.",
      "A short window packs the error into a few frames and produces a visible jerk.",
      "Scaling the displacement fails on an axis where the clip barely moves; the error has to be added instead."
    ],
    "applications": [
      "Parkour: vaulting and climbing obstacles of varying size.",
      "Melee combat and finishers aligned to the victim.",
      "Interactions with doors, levers, chairs and vehicles.",
      "Landing on points chosen by gameplay."
    ],
    "aiBasicPrompt": "Implement translation motion warping: take a clip's root trajectory, the window start and end, and a target position. Add the final error with a smoothstep weight. At the window end, the distance to the target must be below 0.1 cm.",
    "aiAdvancedPrompt": "Implement motion warping for a character driven by root motion. Inputs: root pose per frame, window [t0, t1], target (position and quaternion) and the reference frame of each. Convert everything to one space. Correct translation with the error at t1 times a smoothstep weight, and rotation with a slerp of the error quaternion. Allow ignoring the vertical axis. Update the target every frame without position jumps. Output: root delta per frame. Verify: no change before t0, error at t1 below 0.1 cm and 0.5 degrees, and the same result at 30 and 60 fps.",
    "aiCaveats": [
      "A world-space target added to component-space root motion sends the character to the wrong place.",
      "Adding w(t)·error to the root delta every frame piles up the correction and overshoots the target; add only that frame's change in w or compute the position from the original trajectory.",
      "Placing the target on the obstacle surface without subtracting the offset between root and hand or foot causes interpenetration.",
      "If the target changes mid-window, recomputing from scratch makes the position jump."
    ]
  },
  "animation-retargeting": {
    "summary": "Transfers an animation from one skeleton to another with different proportions, rest pose or bone names, while keeping the intent of the motion, such as foot contacts.",
    "technicalExplanation": "Copying local rotations only works when both skeletons share hierarchy, bone axes and rest pose. In the general case, you measure how far each bone has rotated from the source reference pose and apply that difference to the target reference pose. In global space: Qt = Qs · inverse(Qs_ref) · Qt_ref, and the local rotation is inverse(Qt_parent) · Qt. Pelvis translation is scaled, usually by h_target / h_source, the ratio of hip heights. The same rotations with different bone lengths put hands and feet in other places, so constraints and IK run afterwards. Gleicher (1998) states the problem as an optimization over time: satisfy the constraints while changing the motion as little as possible, without introducing jumps.",
    "howItWorks": "1. Map bones or chains (spine, arm, leg) from source to target. 2. Align the reference poses, for example by moving an A-pose character into a T-pose. 3. On each frame, compute the rotation delta of each source bone and apply it to the target. 4. Scale pelvis translation: with hips at 1.0 m on the source and 0.6 m on the target, a 0.8 m step becomes 0.48 m. 5. Pin feet and hands with IK where there is contact. 6. Apply the result at runtime or bake a new animation.",
    "problemsSolved": [
      "How do I use the same motion capture on a tall character and a short one?",
      "Why do my character's arms look twisted when I play an animation from another skeleton?",
      "How can I reuse an animation library without redoing it for every character?"
    ],
    "whenToUse": [
      "Several characters with different proportions share one animation set.",
      "Mocap or store-bought clips arrive on a skeleton that differs from your rig."
    ],
    "whenNotToUse": [
      "The characters use the same skeleton with the same proportions and rest pose: play the clip directly.",
      "The target anatomy has no match in the source, such as biped to spider: animate it separately or build a custom mapping."
    ],
    "advantages": [
      "One clip serves many characters, which cuts animation work.",
      "It can run offline to bake clips, or at runtime with no duplicated files."
    ],
    "limitations": [
      "An unaligned T-pose versus A-pose, or local bone axes ignored when copying rotations, twists shoulders and wrists on every frame.",
      "Different proportions cause foot sliding, hands that miss each other and arms passing through the body.",
      "IK fixes contact points but can pop when a limb reaches full extension.",
      "Mapping does not recreate weight or style: a giant moving at a child's cadence looks light."
    ],
    "applications": [
      "Applying an actor's mocap to game characters.",
      "Sharing locomotion between heroes and NPCs of varied sizes.",
      "Driving user avatars with human motion in real time.",
      "Adapting clips from external libraries to the project rig."
    ],
    "aiBasicPrompt": "Write a JavaScript function that takes global source rotations (xyzw quaternions), source and target reference poses and a bone map, and returns target rotations. Test: a source in its reference pose must return the target reference pose.",
    "aiAdvancedPrompt": "Implement per-frame retargeting. Inputs: source and target hierarchies, a bone-to-bone map, already aligned reference poses (same up axis, same forward direction, same arm pose), local rotations per frame, pelvis position and hip height. Compute global rotations with FK, apply Qt = Qs · inverse(Qs_ref) · Qt_ref, convert to local processing parents before children, and scale the pelvis by h_target / h_source. Then run two-bone IK on feet in contact. Criteria: a source at reference yields the target at reference; quaternion norm is 1 ± 1e-6; a planted foot moves less than 1 cm between frames.",
    "aiCaveats": [
      "Check the quaternion convention (xyzw or wxyz) and multiplication order before using the formula.",
      "Do not copy translations for every bone: that forces source proportions onto the target.",
      "Convert units (cm and m) and up axis (Y or Z) before scaling the pelvis.",
      "With root motion, scale the root displacement too, or the feet will slide."
    ]
  },
  "procedural-animation": {
    "summary": "Generates motion at runtime with functions and rules driven by game state, such as breathing, looking at a target and spine sway.",
    "technicalExplanation": "The pose becomes a function of time, state and world input: pose(t) = base + f(t, target, velocity, previous state). The base can be a clip or the rest pose. Oscillators and noise produce cycles such as breathing and sway. Aim and IK solve rotations from a target. Springs and filters keep state and add lag and inertia. Cost grows with the number of affected bones and solver iterations. To stay frame rate independent, smoothing uses alpha = 1 - exp(-k·dt), with k in 1/s and dt in seconds.",
    "howItWorks": "Each frame: 1) evaluate the base pose; 2) add the cycles, for example chest = 2°·sin(2π·0.25·t), which gives 15 breaths per minute and 2° at t = 1 s; 3) compute the gaze goal with yaw = atan2(x, z); for x = 1 and z = 1 that is 45°; 4) clamp to the neck range, for example ±60°; 5) smooth it: with k = 8 and dt = 1/60, alpha ≈ 0.125 and the first step turns about 5.6°; 6) spread the angle across spine, neck and head.",
    "problemsSolved": [
      "How do I make a character look at a moving object in positions nobody animated?",
      "How do I stop an idle character from looking like a statue or repeating the same loop?",
      "How do I animate creatures with many legs or segments without a clip for every situation?"
    ],
    "whenToUse": [
      "Motion depends on targets, terrain or speed known only at runtime",
      "Subtle layers over clips, such as breathing, gaze and leaning into turns",
      "Long or repetitive chains such as tails, tentacles and legs"
    ],
    "whenNotToUse": [
      "Expressive acting whose timing and intent an animator must control",
      "Acrobatics and strikes whose weight is hard to describe with rules",
      "Distant crowd characters, where a precomputed clip is cheaper"
    ],
    "advantages": [
      "Reacts to situations that no clip anticipated",
      "Uses little memory because it stores parameters instead of curves",
      "Varying phase, frequency and amplitude sets identical characters apart"
    ],
    "limitations": [
      "Applying a world space target as a local space rotation turns the bone around the wrong axis",
      "atan2 jumps from 180° to -180° behind the character and the head may swing the opposite way",
      "Springs integrated with a large dt oscillate or blow up",
      "Simple rules produce mechanical motion with no anticipation or weight"
    ],
    "applications": [
      "Gaze and aiming for game characters",
      "Breathing and sway in idle states",
      "Locomotion for multi-legged creatures",
      "Interactive virtual actors",
      "Tails, antennae and cables attached to a character"
    ],
    "aiBasicPrompt": "Create a procedural breathing and look-at layer for a skeleton. Inputs: base pose, time, dt and target position. Output: final pose. Expose amplitude, frequency and yaw limit. Acceptance: yaw never exceeds the limit and the result after 1 s matches at 30 and 144 fps.",
    "aiAdvancedPrompt": "Implement a procedural animation system layered over clips. Inputs: base pose in local space, target in world space, character velocity and dt in seconds. Layers: additive sine breathing, gaze spread across spine, neck and head with weights that sum to 1, and lean proportional to lateral acceleration. Convert the target into the parent bone space, clamp yaw and pitch and smooth with alpha = 1 - exp(-k·dt). Output: quaternion rotations. Acceptance: weight 0 returns the base pose, with no pops when the target passes behind.",
    "aiCaveats": [
      "Check the skeleton's forward axis, up axis and angle unit (degrees or radians) before applying rotations",
      "Start from the base pose every frame; adding onto an already modified pose accumulates drift",
      "A lerp with a fixed per frame factor changes motion speed with the frame rate"
    ]
  },
  "additive-animation": {
    "summary": "Adds the difference between a pose and a reference pose on top of a base clip, such as aiming, breathing or a hit flinch, with an adjustable weight.",
    "technicalExplanation": "An additive animation stores, per bone, a delta from a reference pose. For quaternion rotations, delta = inverse(ref) * pose and output = base * slerp(identity, delta, w). For translation, output = base + w * (pose - ref). Scale usually uses a ratio and a product. Multiplication order sets the frame the delta lives in, so extraction and application must match. With w = 1 and a base equal to the reference, the output reproduces the source pose. The delta can be measured in each bone's local space or in model space. The latter keeps the aim direction when the base torso is tilted. Cost grows linearly with bone and layer count.",
    "howItWorks": "First pick the reference pose, usually the clip's first frame or the neutral pose it was authored from. Then subtract the reference from every frame, offline or at load time. At runtime, evaluate the base animation, sample the delta and apply it with the layer weight. Example on one spine axis: reference 10°, aim pose 30°, delta +20°. If the run cycle holds the spine at 45° and the weight is 0.5, the result is 45 + 0.5 × 20 = 55°. A per-bone mask restricts the effect, for instance to spine and arms, while the legs follow the base.",
    "problemsSolved": [
      "How can a character aim while walking, running or crouching without animating every combination?",
      "How can I add a hit jolt without interrupting the current animation?",
      "How can I layer breathing or leaning over several finished clips?"
    ],
    "whenToUse": [
      "Subtle or directional layers over locomotion, such as aim, lean and breathing",
      "Short reactions that should preserve the underlying motion",
      "When one adjustment must apply to many base animations"
    ],
    "whenNotToUse": [
      "Full-body actions that should replace the base, such as falling or climbing",
      "When a hand or foot must reach an exact world position, which calls for IK",
      "Base poses far from the reference, where the delta distorts the body"
    ],
    "advantages": [
      "Cuts the number of combined clips to author",
      "The weight lets you scale and fade the effect at runtime",
      "Several layers can stack on the same base"
    ],
    "limitations": [
      "A wrong reference applies the pose twice and twists the skeleton",
      "A local-space delta makes aim drift when the base torso turns or tilts",
      "The sum ignores joint limits and contacts, so arms can pass through the body",
      "Clips with different rigs or proportions can produce invalid translations"
    ],
    "applications": [
      "Aiming in shooters",
      "Damage reactions",
      "Breathing and fatigue on idle",
      "Leaning into turns",
      "Finger poses and expressions over a base clip"
    ],
    "aiBasicPrompt": "Implement additive animation for a skeleton. Inputs: base pose, reference pose, additive pose (quaternion rotation and translation per bone) and a weight from 0 to 1. Output: final pose. Check: weight 0 returns the base; weight 1 with base equal to reference returns the additive pose.",
    "aiAdvancedPrompt": "Implement a per-bone additive layer. Inputs: base pose, reference, additive pose, global weight and per-bone mask. Extract delta_q = conjugate(ref_q) * pose_q and delta_t = pose_t - ref_t. Apply base_q * slerp(identity, delta_q, w) and base_t + w * delta_t, with w = weight * mask, taking the shortest quaternion path and normalizing the result. Output: local pose. Checks: bones with mask 0 stay identical to the base, reconstruction error below 1e-6 when base equals reference, and no per-frame allocation.",
    "aiCaveats": [
      "Agents often add quaternions component by component; a delta rotation composes by multiplication",
      "Check the library's quaternion layout (x,y,z,w) and multiplication order",
      "Do not apply the delta to last frame's output, since the offset accumulates; always start from the evaluated base"
    ]
  },
  "ragdoll": {
    "summary": "Swaps keyframe animation for jointed rigid bodies with limits, so the character falls and reacts to gravity and impacts as the simulation dictates.",
    "technicalExplanation": "The character becomes a tree of rigid bodies, usually capsules and boxes on the main bones, connected by joints. Each joint pins positions and limits relative rotation: swing (an opening cone) and twist (rotation around the bone axis). While the ragdoll is active the data flow reverses: physics writes the bone transforms and skinning follows. Bones without a body, such as fingers, keep their local pose. The solver approximates the constraints iteratively, so cost grows with bodies, joints, contacts and iterations. At the switch, each body must inherit position, rotation and velocity from the animation, or the character stops in midair before falling. A lighter variant uses particles with Verlet integration and distance constraints, described by Jakobsen.",
    "howItWorks": "1. Ahead of time, create a body per main bone, with mass and collision shape, and a limited joint for each parent and child pair. 2. While animating, bodies follow the bones as kinematic. 3. On impact or death, make them dynamic with the current pose and the velocity from two frames: a hip that moved 2 cm in 1/60 s starts at 1.2 m/s. 4. Apply the hit impulse to the struck body. 5. Each step, the solver handles gravity, contacts and joints. 6. Copy body transforms back to the bones. 7. To get up, blend the final pose into a get-up animation.",
    "problemsSolved": [
      "How do I make a character fall differently depending on the hit and the ground?",
      "How do I stop a knocked-down body from passing through stairs, ramps and props?"
    ],
    "whenToUse": [
      "Death, knockout or falls where the player loses control of the character",
      "Limp bodies that can still be pushed, dragged or hit",
      "Environments too varied to hand animate every fall"
    ],
    "whenNotToUse": [
      "Falls that need exact acting or framing, as in cutscenes",
      "Characters that must keep balance or intent, which calls for physical animation with joint motors",
      "Distant crowds, where a canned animation is cheaper"
    ],
    "advantages": [
      "Responds to impact direction and level geometry",
      "Removes the need for one animation per kind of fall",
      "Reuses the character's skeleton and skinning"
    ],
    "limitations": [
      "Without motors the body has no muscle tone and drops like a doll",
      "Badly oriented limits bend knees and elbows backwards, and swing and twist axes differ between engines",
      "Large mass ratios, too few iterations or bodies overlapping at start cause jitter and explosions",
      "Fast, thin parts tunnel through walls without continuous collision detection"
    ],
    "applications": [
      "Character death and knockout in games",
      "Vehicle hits and falls down stairs or cliffs",
      "Test dummies in interactive impact simulations",
      "Bodies dragged or carried by the player"
    ],
    "aiBasicPrompt": "Build a ragdoll for my character: one rigid body per main bone, joints with swing and twist limits, activation on impact inheriting pose and velocity from the animation. Test: no pose pop on activation, and knees and elbows never invert.",
    "aiAdvancedPrompt": "Implement a ragdoll in the engine I name. Inputs: skeleton, current and previous pose, dt, hit point and impulse. Outputs: bone transforms every frame. Parameters: shape and mass per body, swing and twist limits per joint, solver iterations, collision disabled between adjacent bodies, continuous detection on fast parts. Activate inheriting linear and angular velocity. Acceptance: on the first frame no bone moves more than its velocity explains; no limit is exceeded by more than 5 degrees; after 5 s at rest the bodies sleep without jitter.",
    "aiCaveats": [
      "Convert body world transforms into parent local space before writing bones",
      "The physics body axis rarely matches the bone axis: store the offset at creation",
      "Check scale in meters and mass in kg; a character built in centimeters falls in slow motion or unstably",
      "The character's movement capsule must stop colliding with its own ragdoll"
    ]
  },
  "physical-animation": {
    "summary": "Simulated rigid bodies follow the animated pose through joint motors, so a character reacts to hits and stumbles while keeping the authored motion.",
    "technicalExplanation": "The animation no longer writes bones directly. It becomes the target for a puppet of rigid bodies. Each joint has a motor, usually a PD controller: torque = kp*(target - angle) - kd*velocity. kp pulls toward the pose and kd damps. For a single joint with inertia I, critical damping is kd = 2*√(kp*I). A constant external torque τ leaves a residual error of τ/kp, which is why an arm sags under gravity. High gains with large steps diverge with explicit PD; Stable PD computes torque from the predicted next state. The torque limit sets how easily an impact overpowers the motor. A pure ragdoll differs because it tracks no pose at all.",
    "howItWorks": "1) Build rigid bodies and limited joints for the bones that should react. 2) On each physics step, sample the animation and turn each bone into a target rotation. 3) The motor computes torque and clamps it. 4) The solver handles contacts, joints and impacts. 5) The mesh follows the bodies. On a hit, lower kp in the struck area and ramp it back. Example: I = 0.5 kg*m² and kp = 200 N*m/rad give kd = 20. A 0.3 rad error produces 60 N*m. Under 10 N*m of gravity torque, the joint settles 0.05 rad from the target.",
    "problemsSolved": [
      "How do I make a character react to where and how hard it was hit without animating every case?",
      "How can a body stumble or give way without turning into a limp doll?"
    ],
    "whenToUse": [
      "Impact reactions with varying direction and strength",
      "Physical contact between characters or with heavy objects",
      "Transitions between animation, falling and recovery"
    ],
    "whenNotToUse": [
      "Cutscenes and attacks that need exact pose and timing",
      "Large crowds or distant characters, where the visual gain does not justify the cost",
      "Only tail, backpack or soft tissue jiggle, which a spring-damper handles"
    ],
    "advantages": [
      "Reactions vary with the impact without new clips",
      "Keeps the clip's style while motors dominate",
      "Strength is tunable per body part"
    ],
    "limitations": [
      "Joint motors alone do not guarantee balance; staying upright usually needs an external pelvis force or a balance controller",
      "High gains with large time steps cause jitter or blow-ups",
      "Fast motion lags, and feet slide or sink",
      "A target in the wrong space (world, component or parent) twists the joints"
    ],
    "applications": [
      "Bullet and punch reactions in action games",
      "Collisions between players in sports games",
      "Wobbly characters in physics games",
      "Simulated robots and humanoids tracking motion capture"
    ],
    "aiBasicPrompt": "Implement a 1-axis joint driven by a PD motor that follows an animated angle. Inputs: target, kp, kd, inertia, max torque, dt. Output: angle per step. Success: after an impulse, it returns within 0.01 rad of the target in 2 s.",
    "aiAdvancedPrompt": "Implement physical animation for a torso with arms. Inputs: animated pose per frame, body hierarchy with masses and limits, kp, kd and max torque per joint, impulses with point and vector. Use a fixed step, parent-space quaternion targets along the shortest path, and lower kp on the struck chain with a configurable recovery ramp. Output: bone transforms. Success: with no hit, mean angular error under 5 degrees; with a hit, visible deflection and return to target; no NaN over 10,000 steps.",
    "aiCaveats": [
      "Do not interpolate Euler angles; use an error quaternion and flip its sign when w < 0",
      "Check that the motor receives the target in joint local space and whether it expects radians or degrees",
      "Physics engines with built-in drives may use kp and kd with different units than PD torque, or scale them by mass",
      "Run a fixed time step; variable dt changes the apparent stiffness"
    ]
  },
  "facial-animation": {
    "summary": "Animates a face's expressions, speech and emotion through rig controls (blendshapes and joints), driven by hand, by audio or by performance capture.",
    "technicalExplanation": "The face is driven by a vector of weights per frame. In the blendshape model each vertex is v = b0 + Σ wk (bk - b0): b0 is the neutral face, bk is a sculpted or captured target and wk usually stays between 0 and 1. Cost grows with affected vertices times active targets. Joints handle jaw, eyes and neck well. FACS provides an anatomical vocabulary: each Action Unit (AU) describes one visible movement, such as AU12 (lip corner puller). For speech, phonemes map to visemes, the visible mouth shapes. Several phonemes share one viseme (p, b, m close the lips). Visemes overlap in time (coarticulation).",
    "howItWorks": "1) Build the rig: neutral face, targets per AU or expression, and jaw and eye joints. 2) Produce weight curves: an animator, a solver over video or captured points, or phoneme alignment of the audio. 3) For speech, turn phonemes into visemes and let the curves overlap. 4) Add the emotion layer, blinks and gaze. 5) Every frame, combine the weights and deform the mesh. Example: mouth corner at y = 0 cm, smile target at y = 0.8 cm. With w = 0.5 the vertex moves to 0 + 0.5 × 0.8 = 0.4 cm.",
    "problemsSolved": [
      "How do I make a character's mouth follow a speech recording?",
      "How do I transfer an actor's expressions to a digital face?",
      "How do I make an NPC smile or frown without sculpting every frame?"
    ],
    "whenToUse": [
      "Dialogue and cutscenes with the face in close-up",
      "Avatars that speak with recorded or synthesized voice",
      "Characters that need readable emotional reactions"
    ],
    "whenNotToUse": [
      "Distant or crowd characters whose faces cover only a few pixels",
      "Styles where swapping mouth and eye textures already conveys the expression"
    ],
    "advantages": [
      "Weights carry meaning, so animators can fix the curves",
      "Rigs that share control names can reuse animation",
      "Speech, emotion and gaze layers can be edited separately"
    ],
    "limitations": [
      "Adding targets that move the same area over-deforms it and calls for corrective shapes",
      "Linear interpolation moves vertices in straight lines, so eyelids and jaw do not rotate along arcs",
      "Each target stores per-vertex deltas, and memory grows with dense meshes and hundreds of shapes",
      "Targets depend on vertex order: changing topology breaks the shapes"
    ],
    "applications": [
      "Cutscenes and dialogue in games",
      "Facial capture for film and VFX",
      "Avatars and virtual assistants",
      "Lip-synced dubbing in several languages"
    ],
    "aiBasicPrompt": "Animate a blendshape face from a list of timed phonemes. Map phonemes to visemes, blend smoothly between them and return per-frame weights at 60 fps, always between 0 and 1. Check that p, b and m close the lips.",
    "aiAdvancedPrompt": "Implement a facial controller. Inputs: rig target names, phonemes with start and end in seconds, an emotion curve per AU and a gaze target. Outputs: per-frame weights plus eye and jaw rotation. Use separate layers for speech, emotion and blinks, with viseme anticipation and overlap as parameters. Define which layer wins around the mouth. Criteria: weights between 0 and 1, lips closed on p, b and m even while smiling, and identical results at 30 and 60 fps at the same instants.",
    "aiCaveats": [
      "Target names and counts differ between rigs; read the model's list before mapping",
      "Switching visemes per phoneme with no overlap makes the mouth jitter",
      "Audio timings in ms or samples must be converted to seconds before sampling curves",
      "Check whether the file's morph targets are deltas or absolute positions"
    ]
  },
  "blend-shapes": {
    "summary": "Deforms a mesh by adding to the neutral pose the vertex offsets of several sculpted shapes, each one driven by its own weight.",
    "technicalExplanation": "Each target stores one delta per vertex: d_i = target_i - base. The final mesh is v = base + sum(w_i * d_i). The model is linear in the weights: with a single target every vertex moves along a straight line, so an eyelid or jaw that should rotate takes a shortcut through the volume. Targets that move the same vertices add up and can overshoot; the usual fix is a corrective shape driven by the combination, for example with weight w1 * w2. Base and targets need the same vertex count and order. Cost grows with vertices × active targets, and memory with vertices × targets × attributes (position, normal, tangent) when deltas are dense.",
    "howItWorks": "1. Model the neutral mesh. 2. Duplicate it and move vertices to create each expression, without adding or removing any. 3. Store delta = expression - neutral. 4. Animate one weight per target, usually from 0 to 1. 5. Each frame, add the weighted deltas to the base, on the CPU or in the vertex shader, before skinning. Example: neutral vertex (0, 1, 0), smile with delta (0.2, 0.1, 0) at weight 0.5, jaw with delta (0, -0.5, 0) at weight 0.4. Result: (0.1, 0.85, 0).",
    "problemsSolved": [
      "How do I make a character smile, blink and talk without a bone for every muscle?",
      "How do I move smoothly from one mesh shape to another with the same topology?",
      "How do I fix the elbow or shoulder that collapses when the skeleton bends?"
    ],
    "whenToUse": [
      "Facial expressions and speech visemes, where an artist needs to control the shape.",
      "Deformation fixes on top of a skeleton-driven mesh.",
      "Shape variations of one model, such as face or body types in a character editor."
    ],
    "whenNotToUse": [
      "Large limb rotations: linear interpolation shrinks the volume, and bones handle it better.",
      "Topology changes, such as fracturing or creating geometry.",
      "Many dense targets on large meshes under a tight memory budget."
    ],
    "advantages": [
      "With one target at weight 1 and the rest at 0, the result is the sculpted shape.",
      "Weights are meaningful controls that are easy to animate or capture.",
      "The math is a per-vertex sum that parallelizes well on the GPU."
    ],
    "limitations": [
      "Straight paths between shapes: arcs such as an eyelid cut into the eyeball without in-between shapes.",
      "Adding targets that affect the same region overshoots and calls for corrective shapes.",
      "If the exporter reorders or splits vertices differently between base and target, deltas land on the wrong vertices.",
      "Normals that are not updated with the deltas leave lighting stuck on the neutral pose."
    ],
    "applications": [
      "Facial animation in games and film",
      "Lip sync with visemes",
      "Facial performance capture",
      "Avatar creators",
      "Joint correctives in character rigs"
    ],
    "aiBasicPrompt": "Implement blend shapes in JavaScript: take neutral positions, a list of targets with the same vertex count and one weight per target. Return base + sum(weight * (target - base)). With all weights at 0 the output must be the base; with one weight at 1 and the rest at 0, that target.",
    "aiAdvancedPrompt": "Implement morph targets in the vertex shader. Inputs: base mesh, position and normal deltas per target, weights per frame. Precompute the deltas, store them in a texture indexed by vertex and target, and send the GPU only targets with |weight| > 0.001, up to a configurable limit N. Add position and normal, renormalize the normal and apply skinning afterwards. Validate: zero weights reproduce the base; a weight of 1 matches the target within 1e-4; base and target with different counts raise an error; report the memory used by the deltas in bytes.",
    "aiCaveats": [
      "Check whether imported data is an absolute position or a delta. glTF stores displacements; adding an absolute position doubles the mesh.",
      "Apply morphs in mesh local space, before skinning.",
      "Base and targets need the same vertex order, even after mesh optimization or compression.",
      "Do not clamp weights to 0..1 without checking the asset: some rigs use values outside that range."
    ]
  },
  "eye-shading": {
    "summary": "Layered eye material: a smooth cornea that refracts the view, a recessed iris with parallax, a darkened limbus and a sclera with subsurface scattering.",
    "technicalExplanation": "An eye has two visual surfaces. Outside, the cornea is a clear, very smooth dome that produces the sharp wet highlight. Inside, the iris sits further back. The view ray bends at the cornea by Snell's law, sin(t) = sin(i) / n, with n around 1.4 (the default Eye IOR in HDRP), and only then hits the iris plane. The texture shift is d · tan(t), where d is the iris depth. Without refraction the parallax is exaggerated at grazing angles. The limbus is the darkened border between cornea and sclera and needs a soft transition. The sclera is opaque, less smooth than the cornea, and uses subsurface scattering so it does not look like plastic.",
    "howItWorks": "1. A mask separates iris from sclera and defines the limbus band. 2. In the cornea region, refract the view vector with the smooth dome normal. 3. Intersect the ray with the iris plane and sample the texture at the hit point. Example: a 30° view, n = 1.4 and d = 2 mm. The refracted angle is about 20.9° and the shift is 0.765 mm, against 1.155 mm without refraction. 4. Darken the limbal ring. 5. Light iris and sclera with diffuse and subsurface scattering. 6. Add the corneal specular using the outer normal, without refraction. Iris caustics are an optional refinement.",
    "problemsSolved": [
      "Why do my character's eyes look like plastic balls with the iris painted on top?",
      "How do I make the iris look deep when the camera orbits the face?"
    ],
    "whenToUse": [
      "Character close-ups in cutscenes, dialogue and avatar creators.",
      "Realistic faces where the gaze must react to light and camera angle."
    ],
    "whenNotToUse": [
      "Distant characters or crowds, where an eye covers only a few pixels.",
      "Cartoon styles with flat painted eyes, where refraction distorts the drawing."
    ],
    "advantages": [
      "Gives the iris depth without modeling detailed inner geometry.",
      "Keeps separate art controls for cornea, iris, limbus and sclera.",
      "The outer reflection stays stable while the iris shifts with parallax."
    ],
    "limitations": [
      "Mixing world, object and tangent space vectors makes the iris slide when the eye rotates.",
      "Iris depth in the wrong unit for the model scale sinks the iris too far or flattens it.",
      "The iris plane is an approximation that breaks near profile views, where the texture stretches.",
      "The shader depends on geometry and UV layout, so swapping the mesh usually means redoing masks."
    ],
    "applications": [
      "Hero faces in games.",
      "Real-time digital humans.",
      "Avatars in web 3D apps.",
      "Animated films and visual effects."
    ],
    "aiBasicPrompt": "Write an eye shader. Inputs: iris and sclera textures, iris mask, IOR 1.4 and iris depth. Output: iris with refraction and parallax, darkened limbus and a sharp cornea highlight. In a head-on view the iris shift must be zero.",
    "aiAdvancedPrompt": "Implement a layered eye material. Inputs: cornea dome normal, eye axis, view vector, iris and sclera maps, mask, IOR (default 1.4), depth d in model units, limbus width and intensity. Compute everything in the eye's local space. Refract the view with Snell's law, intersect the iris plane and sample the shifted UV. Use the outer normal for specular. Apply subsurface scattering to sclera and iris. Acceptance: at 30° and d = 2 mm the shift is 0.765 mm, and the iris does not slide when the eye node and the camera rotate together.",
    "aiCaveats": [
      "Check that refract receives the incident vector pointing from camera to surface and eta = 1/IOR.",
      "Iris depth must follow the model scale. 2 mm becomes 0.002 in meters.",
      "Do not apply the refracted UV to the specular reflection or to the outer silhouette mask."
    ]
  },
  "skin-shading": {
    "summary": "A human skin material that combines subsurface scattering, dual-lobe specular and pore detail so faces stop looking like plastic.",
    "technicalExplanation": "Skin is a layered material. A small share of light reflects off the oily surface film, uncolored, with F0 ≈ 0.028 (IOR 1.4). The rest enters, scatters and leaves somewhere else, with red traveling farther than green and blue. The material keeps the two parts separate. Specular uses a microfacet BRDF, often with two lobes: D = (1 - m)·D(r0) + m·D(r1), one broad and one tight. Diffuse goes through subsurface scattering with a per-channel profile. Energy reflected as specular must be removed from diffuse. Pores and wrinkles come from normal maps and roughness that vary across the face.",
    "howItWorks": "1) Prepare albedo, normal, pore micro-normal, roughness and thickness. 2) Combine the base normal with the micro-normal tiled at high frequency. 3) Compute specular with F0 0.028 and two lobes. With roughness 0.6 and 0.3, weight 0.2 on the tight one and H = N, D is 0.8·2.46 + 0.2·39.3 ≈ 9.82. 4) Compute diffuse, subtracting the specular energy. 5) Blur diffuse irradiance according to the scattering profile, in texture or screen space. 6) Add transmission in thin parts such as ears, then the unblurred specular.",
    "problemsSolved": [
      "Why does my character's face look like plastic or wax?",
      "How do I get skin with a soft sheen and also sharp glints around pores?",
      "How do I make ears and nose glow red when lit from behind?"
    ],
    "whenToUse": [
      "Face close-ups in games, cinematics or avatars",
      "Digital humans that must hold up under varied lighting",
      "When the standard PBR material makes skin look hard and dry"
    ],
    "whenNotToUse": [
      "Characters that are small on screen or distant crowds",
      "Cartoon styles with flat shading",
      "Hardware with no budget for extra scattering passes"
    ],
    "advantages": [
      "Soft, reddish shadow edges",
      "Specular response closer to skin measurements",
      "Pores stay sharp because specular is not blurred"
    ],
    "limitations": [
      "Scattering radius depends on scene units: the wrong scale gives waxy skin or no visible effect",
      "Screen-space blur can bleed light between surfaces at different depths",
      "Micro-normals shimmer at a distance without filtering or fading",
      "Highlights baked into captured albedo produce doubled specular"
    ],
    "applications": [
      "Digital humans in games",
      "Virtual production and film",
      "Real-time avatars",
      "Virtual makeup try-on"
    ],
    "aiBasicPrompt": "Write a skin shader that takes albedo, normal, micro-normal and roughness. Use dual-lobe GGX specular with F0 0.028 and subsurface scattering on diffuse. Expose the weight between lobes. Check that with weight 0 the result matches a single lobe.",
    "aiAdvancedPrompt": "Implement a real-time skin material. Inputs: linear albedo, normal, micro-normal with tiling factor, roughness, thickness, scene scale in mm and lights. Outputs: diffuse and specular in separate buffers. Parameters: roughness of both lobes, mix weight, F0 (default 0.028), per-channel scattering radius in mm. Blur diffuse only, with depth rejection. Subtract specular energy from diffuse. Criteria: white sphere test shows no energy gain, weight 0 equals one lobe, specular is identical with blur on or off.",
    "aiCaveats": [
      "Light in linear space; unconverted sRGB albedo makes skin too light and washed out",
      "Convert the scattering radius from mm to scene units",
      "Do not blur specular along with diffuse, or the pores disappear",
      "Release the blur pass render targets on resize and scene disposal"
    ]
  },
  "cloth-simulation": {
    "summary": "Simulates clothes, capes and fabric as a mesh of particles linked by springs or constraints, solved every time step with gravity, wind and collisions.",
    "technicalExplanation": "Cloth becomes particles (vertices) with mass, joined by structural, shear and bending links. In mass-spring, each link applies F = -k·(L - L0) plus damping; high stiffness with explicit integration needs small steps or it blows up. In PBD, the constraint C = |p1 - p2| - d corrects positions directly, weighted by inverse mass w (w = 0 pins the point). PBD stiffness depends on iteration count and time step. XPBD fixes this with a compliance α, used as α/dt². Baraff and Witkin's implicit integration takes large steps at the price of solving a sparse linear system. Cost grows with vertices × iterations, plus collisions.",
    "howItWorks": "Each step, PBD: 1) adds gravity and wind to velocity; 2) predicts p = x + v·dt; 3) detects collisions; 4) projects the constraints several times, usually in Gauss-Seidel order; 5) sets v = (p - x)/dt and x = p. Example: two points of equal mass are 1.2 m apart and the rest length is 1.0 m. The error is 0.2 m, so each moves 0.1 m toward the other. If one is pinned (w = 0), the other moves the full 0.2 m.",
    "problemsSolved": [
      "How do I make a cape or skirt swing and fold with the character without hand-animating every wrinkle?",
      "How do I make a flag or curtain react to wind and objects in real time?"
    ],
    "whenToUse": [
      "Capes, skirts, flags and curtains whose motion depends on what happens in the scene",
      "Clothing in games and configurators, using a low-resolution simulation mesh",
      "Offline animation where folds and contact must respond to the body"
    ],
    "whenNotToUse": [
      "Tight clothing that follows the skin: skinning does it for less",
      "Distant or background fabric: vertex animation textures or shader displacement are enough",
      "Rigid pieces such as armor, which call for bones or rigid bodies"
    ],
    "advantages": [
      "Folds and swing come from physics, with no keyframes",
      "PBD is stable and lets you pin or drag vertices directly by position",
      "Iterations and substeps trade cost for quality"
    ],
    "limitations": [
      "Tunneling: thin cloth passes through the body or itself when movement per step exceeds the collision thickness",
      "With few iterations the fabric stretches like rubber, more so on dense meshes",
      "Self-collision is expensive and needs a spatial search structure",
      "Teleports or abrupt pose changes create huge velocities unless the state is reset"
    ],
    "applications": [
      "Character capes and clothing in games",
      "Flags, curtains and sails in interactive scenes",
      "Costumes in film and animation",
      "Garment preview in fashion design"
    ],
    "aiBasicPrompt": "Implement PBD cloth in JavaScript: 20×20 grid, two top corners pinned, gravity and distance constraints. Input: dt and iterations. Output: positions per frame. Check that no structural edge stretches more than 5% at rest.",
    "aiAdvancedPrompt": "Implement an XPBD cloth solver. Inputs: triangle mesh, masses, pinned vertices, separate compliance for stretch, shear and bending (SI units), dt, substeps, wind, and sphere and capsule colliders. Reset the multiplier λ every substep and use α/dt². Outputs: updated positions and normals. Criteria: maximum stretch under 5%, no vertex inside a collider, similar results at 30 and 60 steps per second, and no per-frame allocation.",
    "aiCaveats": [
      "Colliders and vertices must share one space (local or world); mixing them makes the cloth jump when the character moves",
      "Gravity and thickness depend on scene units: 9.81 is for meters, not centimeters",
      "Use a fixed dt; a variable dt changes apparent stiffness and destabilizes explicit springs",
      "Update normals and mesh bounds after moving vertices, and free GPU buffers when removing the cloth"
    ]
  },
  "hair-groom": {
    "summary": "Authoring hair, fur or feathers: a few guide curves set the shape, interpolation grows the dense strands, and the result ships as strands or as textured cards.",
    "technicalExplanation": "The artist sculpts a few guide curves. Each render strand starts at a root on the surface and takes its shape from nearby guides. With points at the same parameter u (0 at the root, 1 at the tip): P(u) = root + Σ wⱼ·(Gⱼ(u) − Gⱼ(0)), with Σ wⱼ = 1. Clumping pulls a strand toward a center curve: P'(u) = lerp(P(u), C(u), f(u)), with f(0) = 0 so the root stays put. Authoring effort grows with the number of guides, and render cost with strands × points per strand. There are two output formats: strands store one curve per hair; cards are alpha-textured polygon strips that stand for whole locks. Cards are cheaper, but they lose parallax between hairs and depend on an atlas and on sorting or alpha testing.",
    "howItWorks": "1) Prepare the surface with UVs and density and length masks. 2) Comb the guides, split by region (bangs, nape, eyebrows). 3) Scatter roots and interpolate. Example: guides rooted at x = 0 and x = 4, a strand at x = 1. Inverse distance gives weights 0.75 and 0.25. If the guide tips move +1 and −1 in x, the strand moves 0.5 and ends at x = 1.5. 4) Apply clumping: with strength 0.8 at the tip, toward the guide whose tip is at x = 1, the tip goes to 1.1. 5) Add noise, frizz and flyaways. 6) Export the strands, or generate cards and textures for each LOD.",
    "problemsSolved": [
      "How do I shape a hairstyle without modeling every hair?",
      "How do I make hair break into locks instead of looking like a uniform carpet?",
      "How do I take the same hairstyle to a device that cannot draw it hair by hair?"
    ],
    "whenToUse": [
      "Characters with hair, beards or eyebrows seen up close.",
      "Creatures with fur or feathers whose direction and length vary across the body.",
      "Projects that need strands on the near LOD and cards or meshes farther away."
    ],
    "whenNotToUse": [
      "Very stylized or blocky hair that a sculpted mesh handles.",
      "Short fur seen from far away, where a texture, normal map or shells are enough."
    ],
    "advantages": [
      "A few curves control a far larger number of strands.",
      "Density, length and clumping can be tuned without redoing the guides.",
      "One groom is the source for strands, cards and textures."
    ],
    "limitations": [
      "Interpolating across a parting produces strands that cross the split; guides must be grouped.",
      "Too few guides wipe out curls and sharp changes of direction.",
      "Cards reveal their flat shape at grazing angles and pile up overdraw and transparency sorting errors.",
      "Roots bound by UV move if the UVs or topology change after grooming."
    ],
    "applications": [
      "Hair and beards for game characters.",
      "Creature fur in film and animation.",
      "Bird feathers.",
      "Digital humans and real-time avatars."
    ],
    "aiBasicPrompt": "Write a function that takes guide curves (point arrays of equal length) and root positions and returns one strand per root, interpolating guide offsets with weights that sum to 1. Check that the first point of every strand equals its root.",
    "aiAdvancedPrompt": "Implement a groom generator. Inputs: surface roots with normal and group ID; guides with equal point counts, in surface local space and the same unit; neighbor guide count; clumping strength from 0 to 1; profile f(u) with f(0) = 0; seed. Output: one contiguous point buffer and the offset of each strand. Interpolate offsets relative to the root, only between guides of the same group, normalize the weights, then apply clumping. Acceptance: roots unchanged, the same seed gives the same output, no strand uses a guide from another group, clumping 0 changes nothing.",
    "aiCaveats": [
      "Interpolating absolute positions instead of offsets tears the strand from its root.",
      "Guides with different point counts must be resampled before blending.",
      "Alembic files and engines disagree on units and up axis; check the scale on import.",
      "Unseeded randomness changes the hairstyle on every rebuild."
    ]
  },
  "strand-hair": {
    "summary": "Represents hair as thousands of thin curves, simulated so they move and shaded with anisotropic highlights that follow the direction of each strand.",
    "technicalExplanation": "Each strand is a polyline whose root is pinned to the scalp. Simulation usually runs on a few guide strands, and the rest are interpolated from them. The key constraint is length: |x[i] - x[i-1]| = L0, since hair barely stretches. Shading depends on the strand tangent T, with L pointing to the light and V to the camera. Kajiya-Kay is an empirical model: diffuse follows sin(T,L) and specular is (sin(T,L) sin(T,V) - (T·L)(T·V))^p. It does not conserve energy. Marschner treats the fiber as a dielectric cylinder with tilted scales and an absorbing interior. It splits light into three paths: R (surface reflection), TT (passes through) and TRT (reflects inside, then exits). Each is a longitudinal term M times an azimuthal term N. Cost grows with point count, thin-pixel coverage and self-shadowing.",
    "howItWorks": "1) The groom defines roots, curves and guide strands. 2) Each frame the root follows the skin and the other points advance with velocity and gravity. 3) Follow-the-Leader walks from root to tip and places each point at distance L0 from the previous one. Example: with the previous point at (0, 0), a predicted point at (0.3, -0.4) is 0.5 away; with L0 = 0.1 it moves to (0.06, -0.08). 4) Velocity is corrected using the next point's correction, which reduces the error the method introduces. 5) Collisions push strands off the head and shoulders. 6) Strands are interpolated, rasterized and shaded from their tangent, with self-shadowing.",
    "problemsSolved": [
      "How do I make a character's hair swing when they run or turn their head?",
      "Why does my hair look like plastic, with a round highlight that ignores the strands?",
      "How can I animate thousands of strands without simulating every one?"
    ],
    "whenToUse": [
      "Close-up characters where locks and loose strands are visible.",
      "Long or loose hair that must react to motion, wind and collisions.",
      "Backlit scenes where light passes through the hair."
    ],
    "whenNotToUse": [
      "Distant characters or crowds: hair cards or meshes cost less.",
      "Mobile hardware or a tight frame budget.",
      "Rigid hairstyles that a static mesh represents well."
    ],
    "advantages": [
      "Motion and silhouette come from the curves themselves.",
      "Highlights follow the direction of each strand.",
      "Guide strands decouple simulation cost from visual density."
    ],
    "limitations": [
      "Strands thinner than a pixel alias and shimmer without dedicated antialiasing or filtering.",
      "Follow-the-Leader keeps length but models no bending or twisting: curls lose their shape without extra constraints.",
      "Without strand-to-strand interaction, volume collapses and locks pass through each other.",
      "Self-shadowing and transparency are expensive in GPU time and memory."
    ],
    "applications": [
      "Real-time game characters",
      "Film and animation",
      "Avatars and digital humans",
      "Animal fur"
    ],
    "aiBasicPrompt": "Implement a hair strand in JavaScript with a fixed root, N points, gravity and Follow-the-Leader. Inputs: positions in meters, L0 (segment length) and dt in seconds. Pass criterion: after 120 steps, every segment measures L0 with error below 1e-6.",
    "aiAdvancedPrompt": "Implement strand-based hair on the GPU. Inputs: guide strands in world space, roots bound to the animated mesh, segment length L0, fixed dt and collision capsules. Outputs: per-point positions and tangents plus interpolated strands. Simulate with Dynamic Follow-the-Leader (damping parameter from 0 to 1) and collision. Shade with Kajiya-Kay first, then with Marschner's R, TT and TRT lobes. Criteria: segment length error below 1% before collision, roots that do not slide on the skin, and measured GPU times for simulation and drawing.",
    "aiCaveats": [
      "Kajiya-Kay uses the strand tangent, not the mesh normal. Check that T, L and V share one space.",
      "Marschner works with longitudinal and azimuthal angles relative to the fiber: swapping them breaks the highlight.",
      "A variable dt or a root jump (teleport) makes hair explode. Use a fixed step and reset velocities.",
      "Release the GPU point and tangent buffers when the character is removed."
    ]
  },
  "secondary-motion": {
    "summary": "Motion that loose parts such as hair, tails, pouches and cloth pick up from the main body animation, with lag, swing and settling.",
    "technicalExplanation": "The primary animation moves the root of each loose part, and the part responds with inertia instead of following rigidly. The common real-time form is a spring bone chain: each joint stores its current and previous tail position. The next position adds the damped implicit velocity, (current - previous) * (1 - drag), a pull toward the animated pose (stiffness) and external forces such as gravity. The tail is then projected back to a fixed distance from the joint, and the new direction becomes a bone rotation. That invariant keeps the bone from stretching. Cost grows linearly with the joint count, plus collider tests. In traditional animation the effect is tied to follow through and overlapping action. It can also be keyed by hand or baked.",
    "howItWorks": "Each frame, after the animated pose: update joints from root to tip, compute inertia, stiffness and gravity, restore the length, resolve collisions and turn the direction into a rotation. 2D example: a bone of length 1 pointing down, dt = 0.1, stiffness 1, no gravity. The root jumps to x = 0.5. The tail, previously at (0, -1), moves to (0, -1.1). The vector from the root is (-0.5, -1.1), with length 1.208. Normalizing it puts the tail at (0.09, -0.91). The root moved 0.5 and the tail only 0.09: that is the lag. In later frames it overshoots, swings back and settles.",
    "problemsSolved": [
      "How do I make a character's hair and tail swing without animating every bone by hand?",
      "Why do my character's pouches and straps look glued to the body while running?"
    ],
    "whenToUse": [
      "Loose bone chains: hair strands, tails, ears, antennae, straps and dangling accessories.",
      "Characters with unpredictable movement, such as player-controlled or live-captured ones.",
      "Large animation sets that would otherwise need the same manual polish repeated."
    ],
    "whenNotToUse": [
      "Cutscenes where every silhouette must be exact: hand animate, or bake the simulation and edit it.",
      "Capes and skirts that must fold and wrinkle as a surface: use cloth simulation.",
      "Characters that are tiny on screen, where the swing goes unnoticed."
    ],
    "advantages": [
      "Reacts to any movement, including transitions and sudden stops, with no new clips.",
      "Cheap next to mesh or strand simulation: few joints per chain.",
      "Direct art control through stiffness, drag and gravity."
    ],
    "limitations": [
      "Damping applied per frame makes the swing change with framerate; use a fixed step.",
      "A teleport or abrupt pose change creates a huge velocity and the chain whips; reset the state.",
      "Collision uses simple shapes at the joints, so the mesh can still pass through the body between them.",
      "Independent chains do not see each other, and skirts open gaps between neighboring strips."
    ],
    "applications": [
      "Hair and clothing on VRM avatars.",
      "Creature tails, ears and wings.",
      "Dangling gear on game characters.",
      "Antennae, cables and chains on animated props."
    ],
    "aiBasicPrompt": "Add secondary motion to the tail bone chain using spring bones. Inputs: animated pose and joint list. Parameters: stiffness, drag and gravity. Check that every bone keeps its length and that the tail returns to the pose when the character stops.",
    "aiAdvancedPrompt": "Implement spring bones for unbranched chains. Inputs: world matrices after animation, joints, sphere or capsule colliders, dt. Output: local rotation per bone. For each joint, root to tip: inertia (current - previous) * (1 - drag), stiffness toward the animated direction, gravity; restore the length; resolve collisions and restore it again. Use a fixed step, an optional center space to ignore global travel and a reset on teleports. Acceptance: length error below 0.1% and the same visual result at 30 and 120 fps.",
    "aiCaveats": [
      "Running before animation or IK: the pose overwrites the simulation or the chain lags one frame.",
      "Mixing world-space positions with parent-local bone rotations bends the chain the wrong way.",
      "Ignoring skeleton scale leaves bone length and collision radii wrong."
    ]
  }
};
