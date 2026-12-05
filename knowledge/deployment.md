# Deployment

Vercel builds and serves the two docs sites from the `main` branch and from each pull request.

## Projects

Each site has one Vercel project in the `shadow-smiths-projects` team.

| Setting | `urn-forge-knowledge` | `urn-forge-docs` | Source |
| --- | --- | --- | --- |
| Root Directory | `knowledge` | `products/docs` | Vercel project settings |
| Framework | VitePress | VitePress | `vercel.json` in the site folder |
| Install Command | `npm install --ignore-scripts` | `npm install --ignore-scripts` | `vercel.json` in the site folder |
| Output Directory | `.vitepress/dist` | `.vitepress/dist` | `vercel.json` in the site folder |
| Node.js version | 24.x | 24.x | `engines.node` in the `package.json` of the site |

Vercel reads `vercel.json` and `package.json` from the Root Directory of the project.
The values in these files replace the values in the project settings.
The Root Directory is the only setting that a file cannot hold.
When you change the Root Directory in Vercel, change this table in the same pull request.

## Install

The Install Command skips the install scripts of npm.
The root `prepare` script runs `husky`.
On Vercel, the shell cannot find `husky` while npm installs the packages.
Husky only installs git hooks, but a Vercel build does not use git hooks.

## Output

VitePress writes each site to `.vitepress/dist` in the folder of the site.
When the Output Directory is empty, Vercel tries to find a `dist` folder.
For this reason, each site sets the Output Directory.

## Status

Vercel reports each deployment to GitHub as a commit status with the context `Vercel`.
A failed status shows on the commit and on its pull request.
To read the statuses of a commit, run this command:

```sh
gh api repos/heyshadowsmith/urn-forge-next/commits/<sha>/statuses
```

The [`deployment-manager`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/.claude/agents/deployment-manager.md) agent reads the build log of a failed deployment and finds the cause.
