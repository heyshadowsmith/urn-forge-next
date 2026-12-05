# URN Forge Claude Code Configuration

This directory contains the settings that only Claude Code reads, and the links that let Claude Code find the shared skills and agents.

## Contents

- [`settings.json`](settings.json) holds the project settings and the hook that blocks a pull request until the branch is prepared.
- [`skills`](skills) is a symlink to [`.agents/skills`](../.agents/README.md), because Claude Code reads skills only from `.claude/`.
- [`agents`](agents) is a symlink to [`.agents/agents`](../.agents/README.md), because Claude Code reads agents only from `.claude/`.

## Tools

- [Claude Code](https://code.claude.com/docs)
