# Release

A version of the npm package `urn-smith` goes public only after a person approves it on npm.

[Decision 0047](decisions/0047-send-each-version-to-npm-for-approval.md) tells why.

## Release a version

1. Set the new version in a pull request, such as `0.2.0`, with this command in the root folder of the repository:

   ```sh
   npm version 0.2.0 --workspace products/urn-smith --no-git-tag-version
   ```

2. Merge the pull request.
   The [`Release` workflow](https://github.com/heyshadowsmith/urn-smith/blob/main/.github/workflows/release.yml) builds the package, tries it and sends it to npm.
3. Approve the version on the page of the package on [npm](https://www.npmjs.com/package/urn-smith), with your second factor.
4. Publish the draft on the [releases page](https://github.com/heyshadowsmith/urn-smith/releases) of the repository.

The workflow does nothing when npm already has the version.
When the workflow fails for a reason outside the repository, run it again from its page on GitHub.

## Prepare npm

npm trusts a workflow only for a package that exists, so a person publishes the first version.
Do these steps one time:

1. Turn on two-factor authentication for your npm account.
2. Publish the first version from the root folder of the repository, on `main`:

   ```sh
   npm ci
   npm run package --workspace products/urn-smith
   npm login
   npm publish ./products/urn-smith/generated/package
   ```

3. In the settings of the package on npm, add a trusted publisher for GitHub Actions:

   | Field | Value |
   | --- | --- |
   | Organization or user | `heyshadowsmith` |
   | Repository | `urn-smith` |
   | Workflow filename | `release.yml` |
   | Environment name | Empty |
   | Allowed actions | Only `npm stage publish` |

4. Release a second version within two days, because npm drops a trusted publisher that sends nothing in that time.
5. In the settings of the package, refuse each publish that uses a token.
