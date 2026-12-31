# Documentation

Each fact in the repository has one home, and all other files link to that home.

## Layers

A reader starts at the top layer and stops at the first layer that answers the question.

1. `AGENTS.md` imports the READMEs that each agent session reads, as [decision 0014](decisions/0014-keep-agent-instructions-in-agents-md.md) explains.
2. A `README.md` says what its folder is for and links each file in it.
   It can start with one logo banner above its H1.
   The banner is a block of only `<picture>`, `<source>` and `<img>` lines, as [decision 0037](decisions/0037-allow-one-logo-banner-above-a-readme-title.md) tells.
3. An `index.md` in a docs site links each page below it.
4. A page gives information about one topic, and its first sentence is a summary of that topic.
5. A decision record tells why the repository follows one lasting rule.

The [`knowledge-manager`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/.agents/agents/knowledge-manager.md) agent gives the accurate shape of each layer.

## The check

`docs-check` runs on each pull request in the [`Docs` workflow](https://github.com/heyshadowsmith/urn-forge-next/blob/main/.github/workflows/docs.yml) and posts a comment that lists the problems it finds.
It checks coverage, shape, duplicate sentences, references, drift and decision records.
A pull request with a problem cannot merge, for the reasons in [decision 0017](decisions/0017-block-a-merge-on-a-doc-gap.md).
[`docs-map.yml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/docs-map.yml) holds its settings, and [the tool README](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/docs-check/README.md) lists its parts.
The check reads the rules from the merge base, and the address of the repository from the pull request.

A page in a docs site links to a file outside the site by its GitHub address, because the site cannot serve that file.

A folder in the `vendored` list of `docs-map.yml` holds files that a tool copied from another project, such as a skill.
Its README lists the folder in one line, and `docs-check` does not check the files in it.
A path under `node_modules/` names an installed file, so `docs-check` does not look for it in Git.
See [decision 0016](decisions/0016-review-and-pin-copied-skills.md) for why.

Run it from the root of the repository:

```sh
node tools/docs-check/cli.ts --base origin/main --head HEAD
```

## Drift

A commit can change the behavior of a tool, a workflow, a hook or an agent.
When this occurs, the same pull request updates a doc that links to that item.
When all docs about the change continue to be correct, the commit adds a `Docs: unchanged` trailer and the pull request does not update a doc.

## Decisions

A change to the rules of the repository, such as `risk-map.yml`, `docs-map.yml` or a workflow, must have a decision record in the same pull request.
A commit that follows an existing record instead adds a `Decision: NNNN` trailer that names it.
The reason for a one-off change stays in the body of its commit.

Each record gives the date, a link to its pull request, the options that lost and links to the code that implements its rule.
Each record has the status `accepted`, `superseded by NNNN` or `amended by NNNN`.
A later record amends an older one when it renames a term that the older record uses, and keeps what it decided.
`docs-check` checks those code links while the record has the status `accepted` or `amended by NNNN`.
The [decision index](decisions/index.md) lists all decision records of the repository.

The URN Smith product has its own records in `products/urn-smith/decisions/`, numbered from `0001`, as [decision 0020](decisions/0020-give-urn-forge-its-own-decision-records.md) explains.
`docs-check` and the why check check them the same way.
