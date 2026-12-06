# Getting Started

Install the tools that the repository needs, and then check them.

## Tools

The root `package.json` holds the version of each tool.

- `engines.node` and `volta.node` hold the Node.js version.
- `config.vale` holds the Vale version.

CI reads the same values, so your machine and CI use the same versions.

## Setup

1. Install [Volta](https://volta.sh/).
   Volta selects the Node.js version from `package.json`.
2. Install pipx:

   ```sh
   brew install pipx
   ```

3. From the root of the repository, install the packages:

   ```sh
   npm install
   ```

4. Install Vale at the version in `config.vale`:

   ```sh
   pipx install "vale==$(node -p "require('./package.json').config.vale").0"
   ```

5. Check the tools:

   ```sh
   npm run doctor
   ```

When your machine does not have a tool, `npm run doctor` tells you the command that installs it.

## Checks

The [`doctor`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/doctor/README.md) check runs in three places:

- When you run `npm run doctor`.
- At the start of each Claude Code session, from a hook in [`.claude/settings.json`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/.claude/settings.json).
  The hook only reports problems, and it does not stop the session.
- In the [`Commits` workflow](https://github.com/heyshadowsmith/urn-forge-next/blob/main/.github/workflows/commits.yml) on each pull request.

The check cannot see the Vercel connector.
When the connector is not connected, the `deployment-manager` skill reports the problem and stops.
