Feature: has-head
  True when the command holds a head field or a --head flag with a value
  Tells a command that names its head branch from one that does not

  Scenario: A head field
    When I run "urn:urn-smith-tools:pr-prep:operation:has-head" with:
      """
      command: "gh api repos/o/r/pulls -f title=x -f head=claude/a -f base=main"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A --head flag
    When I run "urn:urn-smith-tools:pr-prep:operation:has-head" with:
      """
      command: "gh pr create --head claude/b --fill"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: No head
    When I run "urn:urn-smith-tools:pr-prep:operation:has-head" with:
      """
      command: "gh pr create --fill"
      """
    Then the output is "result":
      """
      false
      """
