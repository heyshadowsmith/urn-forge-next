Feature: pushed-branch
  The destination of the second argument of git push that is not a flag, without refs/heads/ and a leading +, or an empty text when there is none
  Finds the branch whose commits the guard checks

  Scenario: A push with flags and a pipe
    When I run "urn:urn-smith-tools:why-ledger:operation:pushed-branch" with:
      """
      command: "git push -q -u origin claude/x 2>&1 | grep -v remote"
      """
    Then the output is "pushed":
      """
      "claude/x"
      """

  Scenario: A flag with a value
    When I run "urn:urn-smith-tools:why-ledger:operation:pushed-branch" with:
      """
      command: "git push --force-with-lease=a:b origin claude/y"
      """
    Then the output is "pushed":
      """
      "claude/y"
      """

  Scenario: A refspec to a full ref
    When I run "urn:urn-smith-tools:why-ledger:operation:pushed-branch" with:
      """
      command: "git push origin +HEAD:refs/heads/claude/z"
      """
    Then the output is "pushed":
      """
      "claude/z"
      """

  Scenario: A bare push
    When I run "urn:urn-smith-tools:why-ledger:operation:pushed-branch" with:
      """
      command: "git push"
      """
    Then the output is "pushed":
      """
      ""
      """

  Scenario: A command that is not a push
    When I run "urn:urn-smith-tools:why-ledger:operation:pushed-branch" with:
      """
      command: "git pull origin claude/x"
      """
    Then the output is "not-a-push"
