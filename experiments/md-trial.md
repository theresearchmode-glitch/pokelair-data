# M-D weekly Strength Score review

The weekly job uses the Dec 17 snapshot at `6b6d257cf2b83ecac25ab7c1a94bb0c7eb79f848`. This fixes the roster, readiness rules, training matches, feature thresholds and locked settings. Earlier December comparisons were exploratory. The previous M-C evaluation window in `sealed.json` stays intact. The October settings search is retired for M-D. No retuning or automatic promotion is part of this job.

## Protocol

* Count decisive matches with two different complete rosters, player pairings and team sheets, in previously unseen tournament events dated Dec 19, 2026 UTC or later. Exclude ladder events and the current collection day. Dates are event dates, so late uploads from older events are ineligible. Check input age, regulation, duplicates and regression in sample counts.
* Fit the locked model on the frozen matches. Also calculate the smoothed species baseline with ten pseudowins and ten pseudolosses per species. Both use exactly the same teams. Player identity is excluded from predictions. The challenger averages the two log odds and adds 0.003 times the difference in frozen matchup readiness. The frozen checklist score is a separate ranking comparison. The baseline reflects the Dec 17 release, not later daily model updates. No user teams or feedback are used.
* While collecting, calculate predictions without grading them. With no new matches, run a two-direction sanity check on frozen team sheets. An empty feed or scoring failure still fails the job. A healthy collection run is not a claim of accuracy.
* At the first weekly snapshot with at least 20 qualifying tournaments and 2,000 qualifying matches, compute paired accuracy, log loss, Brier score and 95% event bootstrap intervals for differences in log loss. Give a tied prediction half credit. Resample whole tournaments 10,000 times with replacement and weight the mean by match count. The checkpoint cannot advance on subsequent weeks.
* GitHub commits only the status, counts, configuration, revision and hashes in `out/recheck.json`. The repository and inputs are public. The comparison can be reproduced by anyone with the code. Individual predictions and metric values stay out of the published report, website and CI logs.
* Review only after the checkpoint. Require the upper bound on the log loss difference to be below zero against both baselines, inspect calibration and stability and run the existing release checks before considering any change. No result replaces the production model.

## Reproduction

Use Node 22 and a full checkout with the frozen revision and the checkpoint revision available. Run `npm ci --ignore-scripts` and `npx playwright install chromium`. Run `node experiments/md-trial-test.mjs` for isolated fixtures. Use `node weekly-recheck.mjs --dry-run` on the fresh collection branch. A mature cohort requires the end-of-phase flag.

After the first checkpoint, use `SEALED=1 node weekly-recheck.mjs --final` outside CI from the commit containing the checkpoint report. The command verifies the frozen data, predictions and metric hashes before printing the comparison locally. Keep the output private. A new regulation or changed settings need a separate evaluation plan. A lost or corrected event needs review before the count can regress.
