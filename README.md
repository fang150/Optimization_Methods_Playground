# Optimization Methods Playground

[Open the interactive lab](https://fang150.github.io/Optimization_Methods_Playground/)

`index.html` is a self-contained, two-dimensional optimization lab. It runs in a browser without a build step or external libraries. You can also download the file and open it locally. The lab includes **43 algorithms**, **7 objectives**, and unconstrained, constrained, and composite problems.

## Explore the lab

1. Choose an **objective**: a rotated quadratic, Rosenbrock, Himmelblau, Rastrigin, Beale, regularized logistic loss, or the sharp-versus-flat landscape.
2. Choose a **problem type**: unconstrained space, a box, disk, or diamond feasible set, or a smooth objective with an L1 penalty. Set the starting coordinates with the sliders or by clicking the contour plot. Available methods update to match the problem type.
3. Select methods, or start from a preset. The method families are first order, conjugate directions, second order, adaptive and stochastic, derivative free, constrained, composite/L1, and sharpness aware.
4. Press **Play**, step through or scrub the saved iteration histories, or press **Run all**. Compare paths on the contour plot, progress on the convergence chart, and values and evaluation counts in the leaderboard. The chart can use iterations or function, gradient, Hessian/matrix, or linear minimization oracle evaluations on its horizontal axis. **Export CSV** saves the histories.

The quadratic's condition number and angle change its geometry. A feasible radius sets the constraint size; the L1 penalty controls sparsity. Under **Advanced numerical settings**, the step-size multiplier, momentum, synthetic gradient noise, SAM radius, iteration budget, stationarity tolerance, and random seed change the applicable experiments. The noise used by “Noisy SGD” is seeded synthetic noise added to a full gradient; it is not minibatch sampling from a dataset.

## Sharpness-aware minimization (SAM) demo

SAM probes a nearby uphill point a distance **ρ** along the current gradient, then takes a descent step using the gradient at that probe. This implementation uses two gradient evaluations per iteration. With **ρ = 0**, its path matches fixed-step gradient descent, while still counting both gradient evaluations.

To reproduce the comparison, choose **SAM · sharp vs flat** and press **Run all**. The preset starts both methods at **(0.45, 0.1)**, sets **ρ = 0.1**, uses a **1×** step-size multiplier and a **300-step** budget, and selects gradient descent and SAM. The right basin is deeper at its minimum but sharp; the left is shallower and broader.

| Method | Loss at final point | Sampled worst loss within ρ | Gradient evaluations |
| --- | ---: | ---: | ---: |
| Gradient descent | −0.056 | 0.322 | 300 |
| SAM | 0.049 | 0.053 | 600 |

In this setup, SAM reaches the broader basin and has the lower sampled neighborhood loss, while gradient descent has the lower loss at its exact endpoint. The neighborhood diagnostic checks the center and 64 directions on the ρ-circle; it is not an exact inner maximum, and its samples are excluded from optimizer call counts. This is a deterministic teaching example with no held-out data, so the paths do not establish improved generalization. A fixed nonzero radius can also leave small oscillations near a minimum.

## Video walkthrough

[Open the captioned video player (8:43)](https://fang150.github.io/Optimization_Methods_Playground/watch.html) — an introduction to the method families and controls, followed by several comparisons. The dedicated SAM chapter starts at **6:58** and shows its radius setting, iteration paths, results, and limitations. You can also [download the MP4](https://github.com/fang150/Optimization_Methods_Playground/releases/download/sam-demo-2026-12-29/Optimization_Lab_With_SAM_Captioned.mp4) or get separate SRT and VTT subtitles from the [release page](https://github.com/fang150/Optimization_Methods_Playground/releases/tag/sam-demo-2026-12-29).

## Test

With Node.js installed, run `node test_sam.js` to check the SAM update, its gradient-call counts, compatibility, analytic derivatives, and the sharp-versus-flat result.
