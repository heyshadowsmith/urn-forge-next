Feature: base-branch
  The value of the base field, the --base flag or the -B flag
  Finds the branch that the pull request stacks on

  Scenario: A base field
    When I run "urn:urn-smith-tools:pr-prep:operation:base-branch" with:
      """
      command: "gh api repos/o/r/pulls -f title=x -f head=claude/a -f base=claude/b"
      """
    Then the output is "named":
      """
      "claude/b"
      """

  Scenario: A --base flag
    When I run "urn:urn-smith-tools:pr-prep:operation:base-branch" with:
      """
      command: "gh pr create --base main --fill"
      """
    Then the output is "named":
      """
      "main"
      """

  Scenario: A -B flag
    When I run "urn:urn-smith-tools:pr-prep:operation:base-branch" with:
      """
      command: "gh pr create -B main --fill"
      """
    Then the output is "named":
      """
      "main"
      """

  Scenario: A command with no base
    When I run "urn:urn-smith-tools:pr-prep:operation:base-branch" with:
      """
      command: "gh pr create --fill"
      """
    Then the output is "unnamed"
