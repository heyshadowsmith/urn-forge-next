Feature: check-github
  A result that passes in CI or when the GitHub CLI is signed in, and that is never required
  Warns about a GitHub CLI that cannot open pull requests, and never fails the doctor for it

  Scenario: A GitHub CLI that is signed in passes
    When I run "urn:urn-smith-tools:doctor:operation:check-github" with:
      """
      in-ci: false
      signed-in: true
      """
    Then the output is "result":
      """
      name: "GitHub CLI"
      ok: true
      required: false
      detail: "signed in"
      """

  Scenario: A GitHub CLI that is not signed in fails, and is not required
    When I run "urn:urn-smith-tools:doctor:operation:check-github" with:
      """
      in-ci: false
      signed-in: false
      """
    Then the output is "result":
      """
      name: "GitHub CLI"
      ok: false
      required: false
      detail: "not installed or not signed in"
      fix: "Install gh, then run: gh auth login"
      """

  Scenario: CI does not need a GitHub CLI
    When I run "urn:urn-smith-tools:doctor:operation:check-github" with:
      """
      in-ci: true
      signed-in: false
      """
    Then the output is "result":
      """
      name: "GitHub CLI"
      ok: true
      required: false
      detail: "skipped in CI"
      """
