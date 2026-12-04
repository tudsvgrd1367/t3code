# fork-ci

CI-only branch (this fork's default branch). It holds only the scheduled
`fork-nightly` workflow, so upstream's own workflows are never scheduled here.

- `patches`: this fork's commits, a linear series on top of an upstream commit.
- `fork-nightly.yml` (daily 09:17 UTC + manual): takes the newest upstream
  nightly tag of pingdotgg/t3code, cherry-picks `git log $(git merge-base patches upstream/main)..patches`,
  builds the Windows x64 NSIS installer (unsigned) and publishes it here as a
  prerelease `v<X.Y.Z-nightly.DATE.(N*100+k)>` with `nightly.yml`, so installs
  of these builds auto-update from this repository.
- Add/update a patch: commit on `patches` (rebase onto upstream main if needed),
  `git push --force-with-lease fork patches`, then run the workflow with `force`.
- A patch that no longer applies fails the run (GitHub emails the failure).
