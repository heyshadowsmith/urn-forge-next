Feature: has-base
  True when the command holds a base field, a --base flag or a -B flag with a value
  Tells a command that names its base branch from one that does not

  Scenario: A base field
    When I run "urn:urn-smith-tools:pr-prep:operation:has-base" with:
      """
      command: "gh api repos/o/r/pulls -f title=x -f head=claude/a -f base=claude/b"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A --base flag
    When I run "urn:urn-smith-tools:pr-prep:operation:has-base" with:
      """
      command: "gh pr create --base main --fill"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A -B flag
    When I run "urn:urn-smith-tools:pr-prep:operation:has-base" with:
      """
      command: "gh pr create -B main --fill"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: No base
    When I run "urn:urn-smith-tools:pr-prep:operation:has-base" with:
      """
      command: "gh pr create --fill"
      """
    Then the output is "result":
      """
      false
      """
