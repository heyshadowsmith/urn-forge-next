# gh

This directory contains the helper that the pull request scripts use to call the GitHub API.

## Contents

- [`gh.ts`](gh.ts) runs `gh api`, and repeats a call that fails with a server error, a network error or an empty response.
