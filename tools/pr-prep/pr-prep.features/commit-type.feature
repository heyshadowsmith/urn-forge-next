Feature: commit-type
  The word at the start of a typed subject
  Reads the type the same way for the commit rules and the pull request summary

  Scenario: A type and a colon
    When I run "urn:urn-smith-tools:pr-prep:operation:commit-type" with:
      """
      subject: "feat: add a rule"
      """
    Then the output is "typed":
      """
      "feat"
      """

  Scenario: A scope and a !
    When I run "urn:urn-smith-tools:pr-prep:operation:commit-type" with:
      """
      subject: "fix(lint)!: stop a crash"
      """
    Then the output is "typed":
      """
      "fix"
      """

  Scenario: A subject with no type
    When I run "urn:urn-smith-tools:pr-prep:operation:commit-type" with:
      """
      subject: "Merge branch main"
      """
    Then the output is "untyped"
