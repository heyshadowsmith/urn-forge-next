Feature: has-variable-head
  True when the head field or the --head flag of the command holds a $ or a backtick, so the shell fills it in later
  Lets the gate refuse a branch name that it cannot read

  Scenario: A variable in a head field
    When I run "urn:urn-smith-tools:pr-prep:operation:has-variable-head" with:
      """
      command: "gh api repos/o/r/pulls -f title=x -f head=$B"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A variable in quotes after a --head flag
    When I run "urn:urn-smith-tools:pr-prep:operation:has-variable-head" with:
      """
      command: "gh pr create --head \"$B\""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A command in backticks
    When I run "urn:urn-smith-tools:pr-prep:operation:has-variable-head" with:
      """
      command: "gh api repos/o/r/pulls -f head=`git branch --show-current`"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The name of a branch
    When I run "urn:urn-smith-tools:pr-prep:operation:has-variable-head" with:
      """
      command: "gh api repos/$R/pulls -f title=$T -f head=claude/a"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A command that names no head branch
    When I run "urn:urn-smith-tools:pr-prep:operation:has-variable-head" with:
      """
      command: "gh api repos/$R/pulls -f title=x"
      """
    Then the output is "result":
      """
      false
      """
