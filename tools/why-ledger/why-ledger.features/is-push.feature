Feature: is-push
  True when a line of the command runs git push
  Finds each command that sends commits

  Scenario: A push with flags and a pipe
    When I run "urn:urn-smith-tools:why-ledger:operation:is-push" with:
      """
      command: "git push -q -u origin claude/x 2>&1 | grep -v remote"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A bare push
    When I run "urn:urn-smith-tools:why-ledger:operation:is-push" with:
      """
      command: "git push"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: git status
    When I run "urn:urn-smith-tools:why-ledger:operation:is-push" with:
      """
      command: "git status"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A push on a second line
    When I run "urn:urn-smith-tools:why-ledger:operation:is-push" with:
      """
      command: "cd a\ngit push origin b"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A longer word
    When I run "urn:urn-smith-tools:why-ledger:operation:is-push" with:
      """
      command: "git pushx"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A word that ends with git
    When I run "urn:urn-smith-tools:why-ledger:operation:is-push" with:
      """
      command: "legit push"
      """
    Then the output is "result":
      """
      false
      """
