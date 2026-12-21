---
name: pr-prep
description: Prepares a branch for pull requests. Completes the docs with the knowledge-manager agent, splits the work into atomic Conventional Commits with Effect trailers, groups the commits into stacked pull requests that pass the risk scan, asks the human why each commit and each pull request matters, and writes the answers as commit bodies and pull request titles. Use when the work is ready for a pull request, when the PR gate blocks a pull request, or when the user runs /pr-prep.
---

# PR Prep

Turn the work on a branch into atomic commits, and the commits into pull requests that are safe to merge one at a time.
The risk scan scores each pull request on this machine, and the trailers on the commits are its input.
`pr-summary` writes the pull request description from the commits and the risk report, so the commits are the description.
The `Docs` workflow checks each pull request with `docs-check`.

## Rules

- Each commit has one purpose, one Conventional Commits type, no scope and a body that says why it matters.
- Each commit ends with exactly one `Effect:` trailer: `none`, `additive`, `modify` or `remove`.
  Pick the strongest Effect the diff has, because CI fails a weaker claim and accepts a stronger one.
  The type limits the Effect: `docs`, `test`, `build`, `ci`, `style` and `refactor` take `none`, `feat` takes `additive` or `modify`, `fix` takes `modify`, and `instruction` takes `modify` or `remove`.
  A `chore` commit takes `modify` or `remove` only when it changes nothing but dependency files.
- Add `Flag: <key>` when new code waits behind a default-off flag, and `Reversible: no` when a deploy cannot be undone.
- Add `Docs: unchanged` when a commit changes behavior but every doc about it is still true.
- Add `Decision: NNNN` when a commit follows the lasting rule in an existing decision record.
  Its body then names the record, and does not repeat the reason.
  Use no other trailers.
- Markdown goes only in `docs` and `instruction` commits.
  Commits of every other type may not change Markdown.
- `instruction` is for Markdown that steers agents.
  `node tools/pr-prep/list-instructions.ts <ref>` lists those files: `AGENTS.md`, `.agents/**/*.md`, and every file that `AGENTS.md` imports.
- `docs` is for all other Markdown.
- Each commit stands alone: `node tools/pr-prep/check-commits.ts <base> <head>` passes for it.
- Each commit brings what it needs: its dependencies, its `package.json` scripts, its `lint-staged` entries and its CI steps.
- A check turns on in the same commit as its config, never before.
- Each pull request holds one Effect, not counting tests and docs, so the risk scan does not ask for a split.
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

## 3. Plan the commits

Read the full diff against the base.
Group the changes into commits:

- Order the commits so that each one builds on the commits before it.
- Put a dependency in the commit that first needs it.
- Take dependency versions from the existing lockfile.
  Copy it, change `package.json`, and run `npm install --package-lock-only --ignore-scripts`.
- Put the Markdown for a change in a `docs` or `instruction` commit right after it.
- Split a file across commits only when its parts serve different purposes.
- Generated files go with the change that caused them.

## 4. Plan the pull requests

- Keep one pull request when there are fewer than 250 lines to read.
- Otherwise, put commits that a reviewer can approve together into one pull request.
- Each pull request must leave `main` working when it merges.
- Put commits with different Effects in different pull requests.
  Put them in the order that the risk scan gives a split: `none` first, then `additive`, then `modify`, then `remove`.
- Stack the pull requests in one line, and point each one at the branch below it.
  They all change `package-lock.json`, so pull requests side by side would conflict.
  Step 10 links them into a GitHub stack.
- Name each branch after its topic.

Show the plan as a table with these columns: pull request, commit type and subject, files, lines.
Ask the user to approve or change it before going on.

## 5. Ask why each commit matters

Only the human gives a why.
Never write a reason that the human did not pick, and never assume that the human picks the recommended option.
The `why-from-human` check and the guard hook fail each commit and each pull request whose why the human did not pick, as decision 0019 explains.

For each commit, draft two or three short reasons from the diff.
Each reason says what the change makes possible or prevents, not how it works.
Ask with `AskUserQuestion`, up to four commits per call, with `multiSelect: true`.
Put each reason in the description of its option, as one sentence of at most 100 characters.
The description becomes a line of the commit body word for word.
You can mark one option as recommended.
Ask for plan approval in the same call as the first reasons.
Reuse an answer the user already gave for a commit with the same purpose.

When the human types an answer instead of a pick, it does not count yet.
Clean it up with the writing rules of the repository: short sentences, the active voice, and one sentence for each reason.
Then ask again, with the cleaned sentences as the options.
Only the options that the human picks count.

## 6. Ask why each pull request matters

After the commit reasons, ask one last question for each pull request: why does it matter?
Draft two or three answers from its commits.
Each answer is a Conventional Commits title with no scope, at most 72 characters, whose subject states the why.
For example: `feat: keep code self-explanatory by banning comments`.
Put the title in the description of the option.
The title that the human picks becomes the pull request title word for word.
Pass it to the pull request as `-f title="..."`, so that the guard can check it.

A decision record follows the same rule.
Each reason in `## Options considered` and each line in `## Consequences` is the description of an option that the human picked.

## 7. Write the commit bodies

Run `node tools/why-ledger/answers.ts` to list the latest picks.
For each commit:

- Write the description of each picked option as one line of the body, word for word.
- Write nothing else in the body.
- A commit that follows a decision record can start its body with the line `Follows decision NNNN.` and carry its `Decision: NNNN` trailer.
  That line names the record that holds the reason, so it needs no answer.
- No footers other than the trailers in the rules above.

## 8. Build the commits

1. `git reset --soft <base>`, then `git reset` to unstage everything.
2. For each commit in order, write or stage exactly the files of that commit.
   Stage part of a file by writing its hunks to a patch and running `git apply --cached <patch>`.
3. Commit with `git commit -F <message-file>`.
   Never pass `--no-verify`.
4. If a hook fails, change the plan and try again.
   Do not change code to make a hook pass without asking the user.

## 9. Verify

- Run `node tools/pr-prep/check-commits.ts <base> <head>` for each pull request.
  Every cell must pass.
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

## 10. Hand off

- Mark each branch as prepared: `git update-ref refs/pr-prep/<branch> <branch>`.
  The hook in `.claude/settings.json` blocks pull request creation until this ref equals the branch head.
- Show `git log --format='%s%n%n%b' <base>..HEAD` for each pull request.
- Push and create the pull requests only when the user asks.
  Use the titles from step 6.
  Keep the body empty, except for the `## Rollback` section of an `elevated` pull request.
- Write the description and the labels of each new pull request.
  Run `node tools/pr-summary/cli.ts <base> <head> <owner>/<repo> <number> <report> > summary.json`, where `<report>` is the path that `risk-scan.ts` printed.
  Then run `node tools/pr-summary/update-pr.ts <owner>/<repo> <number> summary.json`.
  Do this again after each push.
- Before you push, run `git fetch origin`.
  When `origin/main` has a decision record with the same number as a new record on the branch, give the new record the next free number.
  Change its file name, its H1, its index line, and each commit message that names it.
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
- Delete the backup branch only after the user confirms the result.
