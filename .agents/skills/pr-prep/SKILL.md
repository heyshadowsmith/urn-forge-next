---
name: pr-prep
description: Prepares a branch for pull requests. Completes the docs with the knowledge-manager agent, splits the work into pull requests that pass the risk scan, makes one Conventional Commit with an Effect trailer for each pull request, asks the human why each pull request matters, and writes the answers as the title and the commit body. Use when the work is ready for a pull request, when the PR gate blocks a pull request, or when the user runs /pr-prep.
---

# PR Prep

Turn the work on a branch into pull requests that are safe to merge one at a time, with one commit for each.
GitHub squash-merges each pull request, so it becomes one commit on `main`, as decision 0038 explains.
The risk scan scores each pull request on this machine, and the trailers on the commits are its input.
`pr-summary` writes the pull request description from the commit and the risk report, so the commit is the description.
The `Docs` workflow checks each pull request with `docs-check`.

## Rules

- Each pull request has one purpose and one commit, which holds its code, its tests and its Markdown.
  Add another commit only after the branch is pushed, for a fix or for the link of a decision record.
- Each commit has one Conventional Commits type, no scope and a body that says why it matters.
  The subject of the first commit is the title of the pull request.
- Each commit ends with exactly one `Effect:` trailer: `none`, `additive`, `modify` or `remove`.
  Pick the strongest Effect the diff has, because CI fails a weaker claim and accepts a stronger one.
  The type limits the Effect: `docs`, `test`, `build`, `ci`, `style` and `refactor` take `none`, `feat` takes `additive` or `modify`, `fix` takes `modify`, and `instruction` takes `modify` or `remove`.
  A `chore` commit takes `modify` or `remove` only when it changes nothing but dependency files.
- Add `Flag: <key>` when new code waits behind a default-off flag, and `Reversible: no` when a deploy cannot be undone.
- Add `Docs: unchanged` when a commit changes behavior but every doc about it is still true.
- Add `Decision: NNNN` when a commit follows the lasting rule in an existing decision record.
  Its body then names the record, and does not repeat the reason.
  Use no other trailers.
- `instruction` is the type of a pull request that changes only Markdown that steers agents.
  `node tools/pr-prep/list-instructions.ts <ref>` lists those files: `AGENTS.md`, `.agents/**/*.md`, and every file that `AGENTS.md` imports.
- `docs` is the type of a pull request that changes only other Markdown.
  When it changes both kinds, use `instruction`, because it has the stronger Effect.
- The finished code passes: `node tools/pr-prep/check-commits.ts <base> <head>` runs the checks that the change needs on it once.
- Each pull request brings what it needs: its dependencies, its `package.json` scripts, its `lint-staged` entries and its CI steps.
- A check turns on in the same pull request as its config, never before.
- Each pull request states one Effect, the strongest of its changes.
  A revert undoes the whole pull request.
- The human answers only why.
- Never ask the human what changed, because the diff shows that.

## 1. Check that it is safe

- Find the base: `git merge-base HEAD origin/main`.
- Stop if the branch is `main`, or if anyone other than the user has pushed to it.
- If the branch is already pushed, tell the user the history will be rewritten, and wait for a yes.
- Save a backup: `git branch pr-prep-backup-$(git rev-parse --short HEAD)`.
- Stage any uncommitted work, record the tree with `git write-tree`, then unstage it.

## 2. Complete the docs

1. Run the `knowledge-manager` agent with the base.
2. Ask the human its questions with `AskUserQuestion`, and offer the answers that it drafted.
   For a decision record, keep the answers that the human did not pick, because they become its `## Options considered`.
3. Run the agent again with the answers.
4. Run the `prose-reviewer` agent on each Markdown file that changed.
5. Record the tree again with `git write-tree`, because the docs changed it.

## 2a. Review files copied from another project

Do this step when the branch adds or updates a folder in the `vendored` list of `docs-map.yml`, such as a third-party skill.
Decision 0016 explains why.

1. Read every file in the folder, or have an agent read them.
2. Report what the files let an agent do: fetch from the network, post to GitHub, run commands, install packages, or create config files.
   Say which of these the files make wait for the human.
3. Report each place where the files clash with the rules of this repository, and the rule that wins.
4. Write each clash on the page for the copy in `knowledge/`, and do not edit the copy.
   The human can drop a whole file instead.
   Delete it, and add its path to `vendored_dropped` in `docs-map.yml`.
   After an update, delete each file in that list again.
   Link the page in one line from the README of each folder that uses the copy.
5. Show both reports, and ask the human with `AskUserQuestion` to approve the copy by name, source and the commit that the lock file of the `skills` tool pins.
   Stop if the human does not approve.
6. Write the approval in the body of the commit that adds or updates the copy, with the name, the source and the commit.
7. Put an update in its own pull request, so that the diff of the copy is the whole review.

## 3. Plan the pull requests

Read the full diff against the base.
Group the changes into pull requests:

- Keep changes to the same code in one pull request, because each pull request costs a full check and a review.
- Split changes that serve different purposes, when a reviewer cannot approve them together.
- Each pull request must leave `main` working when it merges.
- Put a dependency in the pull request that first needs it.
- Take dependency versions from the existing lockfile.
  Copy it, change `package.json`, and run `npm install --package-lock-only --ignore-scripts`.
- Generated files go with the change that caused them.
- When there are two or more pull requests, stack them in one line, and point each one at the branch below it.
  They all change `package-lock.json`, so pull requests side by side would conflict.
  Step 8 links them into a GitHub stack.
- Name each branch after its topic.

Show the plan as a table with these columns: pull request, type and subject, Effect, files, lines.
With two or more pull requests, ask the user to approve or change it before going on.

## 4. Ask why each pull request matters

Only the human gives a why.
Never write a reason that the human did not pick, and never assume that the human picks the recommended option.
The `why-from-human` check and the guard hook fail each commit and each pull request whose why the human did not pick, as decision 0019 explains.

For each pull request, ask two questions in one `AskUserQuestion` call.

The first question asks for its reasons, with `multiSelect: true`:

- Draft two to four short reasons from the diff.
- Each reason says what the change makes possible or prevents, not how it works.
- Put each reason in the description of its option, as one sentence of at most 100 characters.
  The description becomes a line of the commit body word for word, and the squash merge puts it on `main`.

The second question asks for its title:

- Draft two or three titles.
- Each one is a Conventional Commits header with no scope, at most 72 characters, whose subject states the why.
  For example: `feat: keep code self-explanatory by banning comments`.
- Put the title in the description of the option.
  The title that the human picks becomes the subject of the commit and the title of the pull request, word for word.
- Pass it to the pull request as `-f title="..."`, so that the guard can check it.

You can mark one option as recommended.
Ask for plan approval in the same call when step 3 needs it.
Reuse an answer that the user already gave for the same purpose.

A decision record follows the same rule.
Each reason in `## Options considered` and each line in `## Consequences` is the description of an option that the human picked.

When the human types an answer instead of a pick, it does not count yet.
Clean it up with the writing rules of the repository: short sentences, the active voice, and one sentence for each reason.
Then ask again, with the cleaned sentences as the options.
Only the options that the human picks count.

## 5. Write the commit message

Run `node tools/why-ledger/answers.ts` to list the latest picks.

- The subject is the picked title.
- Write the description of each picked reason as one line of the body, word for word.
- Write nothing else in the body.
- A commit that follows a decision record can start its body with the line `Follows decision NNNN.` and carry its `Decision: NNNN` trailer.
  That line names the record that holds the reason, so it needs no answer.
- No footers other than the trailers in the rules above.

## 6. Build the commit

1. `git reset --soft <base>`, then `git reset` to unstage everything.
2. Stage exactly the files of the pull request.
   Stage part of a file by writing its hunks to a patch and running `git apply --cached <patch>`.
3. Commit with `git commit -F <message-file>`.
   Never pass `--no-verify`.
4. If a hook fails, change the plan and try again.
   Do not change code to make a hook pass without asking the user.

## 7. Verify

- Run `node tools/pr-prep/check-commits.ts <base> <head>` for each pull request.
  Every check must pass.
- Run `node tools/pr-prep/risk-scan.ts <base> <head>` for each pull request.
  It runs the risk scan with the coverage file that `check-commits.ts` wrote, or with a new coverage run.
  It writes the risk report to the location that the PR gate reads.
  If the verdict is `invalid`, fix the trailers.
  If it is `split`, follow the split plan and regroup.
  If it is `elevated`, write a `## Rollback` section for that pull request that says how to undo it.
- Run `node tools/docs-check/cli.ts --base <base> --head <head>` for each pull request.
  It must report no `drift` and no `decision-needed` problem.
  If it does, go back to step 2.
- Compare the final tree with the tree from step 2: `git diff <recorded-tree> HEAD`.
  The diff must be empty, or hold only changes the user approved.
- If a check fails and you cannot fix the plan, run `git reset --hard pr-prep-backup-<sha>` and tell the user what went wrong.

## 8. Hand off

- Mark each branch as prepared: `git update-ref refs/pr-prep/<branch> <branch>`.
  The hook in `.claude/settings.json` blocks pull request creation until this ref equals the branch head.
- Show `git log --format='%s%n%n%b' <base>..HEAD` for each pull request.
- Push and create the pull requests only when the user asks.
  Use the titles from step 4.
  Keep the body empty, except for the `## Rollback` section of an `elevated` pull request.
- Write the description and the labels of each new pull request.
  Run `node tools/pr-summary/cli.ts <base> <head> <owner>/<repo> <number> <report> > summary.json`, where `<report>` is the path that `risk-scan.ts` printed.
  Then run `node tools/pr-summary/update-pr.ts <owner>/<repo> <number> summary.json`.
  Do this again after each push.
- Before you push, run `git fetch origin`.
  When `origin/main` has a decision record with the same number as a new record on the branch, give the new record the next free number.
  Change its file name, its H1, its index line, and the commit message when it names the record.
- When there are two or more pull requests, link them into a GitHub stack: `gh stack link <bottom> ... <top>`.
  List the pull request numbers from the bottom of the stack to the top.
  The command needs the `github/gh-stack` extension of the GitHub CLI.
- The PR gate blocks a pull request on another branch when the pull request of that branch is not the top of its stack.
  Then GitHub cannot add the new pull request to the stack, and it could merge into that branch in place of `main`.
  Ask the human to take the closed or wrong pull request out of the stack on GitHub.
- The `Merges into main only` check fails on each pull request whose base is not `main`.
  It passes once the pull request below it merges and GitHub points the pull request at `main`.
- When a pull request adds a decision record, replace its `PR: pending` line with a link to the new pull request, such as `PR: [#12](https://github.com/<owner>/<repo>/pull/12)`.
  Commit it as `docs: link decision NNNN to its pull request` with `Effect: none`.
  Update its `refs/pr-prep/<branch>` ref.
  Then push the branch.
  Do not amend or force-push.
- When a check in CI fails, fix it in a new commit, because a pushed branch is never rewritten.
- The human merges with **Squash and merge**, and keeps the message that GitHub fills in.
  It holds the picked title and reasons.
- After the merge, start the next branch from `origin/main`, because the squashed commit replaces the commits of the branch.
- Delete the backup branch only after the user confirms the result.
