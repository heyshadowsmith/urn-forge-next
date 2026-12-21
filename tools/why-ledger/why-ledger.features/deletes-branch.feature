Feature: deletes-branch
  True when the command runs git push and holds --delete or a -d flag
  Finds the pushes that send no commits

  Scenario: A push with --delete
    When I run "urn:urn-smith-tools:why-ledger:operation:deletes-branch" with:
      """
      command: "git push origin --delete claude/x"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A push with -d
    When I run "urn:urn-smith-tools:why-ledger:operation:deletes-branch" with:
      """
      command: "git push -d origin claude/x"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A push that keeps the branch
    When I run "urn:urn-smith-tools:why-ledger:operation:deletes-branch" with:
      """
      command: "git push -q origin claude/x"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A local branch delete
    When I run "urn:urn-smith-tools:why-ledger:operation:deletes-branch" with:
      """
      command: "git branch -d claude/x"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A longer flag
    When I run "urn:urn-smith-tools:why-ledger:operation:deletes-branch" with:
      """
      command: "git push origin --deleted"
      """
    Then the output is "result":
      """
      false
      """
