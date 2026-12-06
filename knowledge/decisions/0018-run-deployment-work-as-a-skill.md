# 0018: Run deployment work as a skill, and redeploy after a yes

Status: accepted

Date: 2026-12-05

PR: [#43](https://github.com/heyshadowsmith/urn-forge-next/pull/43)

## Context

The `deployment-manager` agent listed the tools of the Vercel connector by the internal name of the connector.
When the connector got a new name, the agent lost its tools, and it could not read a deployment.
The main session still had the tools, and it found why the knowledge site was stale.
The agent could also only explain a failed deployment, and it could change nothing.

## Options considered

- Keep the agent and add a skill: An agent cannot reach the Vercel connector, and it cannot ask the human to connect it.
- Keep the skill read only, so the human makes every change in Vercel: One yes for each redeploy keeps the human in control.

## Decision

The `deployment-manager` skill replaces the agent.
A skill runs in the main session and uses the Vercel connector of that session, so it lists no tool names.

The skill finds why a deployment failed, and why a site does not show the latest `main`.
It redeploys a commit only after the human approves that exact redeploy, one redeploy for each yes.
It changes no other part of Vercel.

## Consequences

The agent of the session can use the Vercel tools for deployment work.
A stale site can come back up to date, but never without a yes from the human.

## Code

- [`.agents/skills/deployment-manager/SKILL.md`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/.agents/skills/deployment-manager/SKILL.md)
