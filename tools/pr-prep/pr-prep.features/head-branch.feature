Feature: head-branch
  The value of the head field or the --head flag
  Finds the branch that must be prepared, even when it is not the branch checked out

  Scenario: A head field
    When I run "urn:urn-smith-tools:pr-prep:operation:head-branch" with:
      """
      command: "gh api repos/o/r/pulls -f title=x -f head=claude/a -f base=main"
      """
    Then the output is "named":
      """
      "claude/a"
      """

  Scenario: A --head flag
    When I run "urn:urn-smith-tools:pr-prep:operation:head-branch" with:
      """
      command: "gh pr create --head claude/b --fill"
      """
    Then the output is "named":
      """
      "claude/b"
      """

  Scenario: A command with no head
    When I run "urn:urn-smith-tools:pr-prep:operation:head-branch" with:
      """
      command: "gh pr create --fill"
      """
    Then the output is "unnamed"
