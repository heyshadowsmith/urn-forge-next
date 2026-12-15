Feature: is-typed
  True when the subject starts with a word, an optional scope in parentheses, an optional ! and a colon
  Tells a Conventional Commits subject from one with no type

  Scenario: A type and a colon
    When I run "urn:urn-smith-tools:pr-prep:operation:is-typed" with:
      """
      subject: "feat: add a rule"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A scope and a !
    When I run "urn:urn-smith-tools:pr-prep:operation:is-typed" with:
      """
      subject: "fix(lint)!: stop a crash"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A merge subject
    When I run "urn:urn-smith-tools:pr-prep:operation:is-typed" with:
      """
      subject: "Merge pull request #1"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A type with no colon
    When I run "urn:urn-smith-tools:pr-prep:operation:is-typed" with:
      """
      subject: "feat add"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A colon with no type
    When I run "urn:urn-smith-tools:pr-prep:operation:is-typed" with:
      """
      subject: ": no type"
      """
    Then the output is "result":
      """
      false
      """
