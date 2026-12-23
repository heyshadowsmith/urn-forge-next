Feature: unreadable-patterns
  The patterns that are not regular expressions, in their order
  Refuses a pattern that would match nothing with no word about it

  Scenario: Patterns that are regular expressions
    When I run "urn:urn-smith-tools:risk-scan:operation:unreadable-patterns" with:
      """
      patterns:
        - "Mutex|Lock"
        - "a+"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Patterns that are not
    When I run "urn:urn-smith-tools:risk-scan:operation:unreadable-patterns" with:
      """
      patterns:
        - "lock("
        - "a+"
        - "["
      """
    Then the output is "result":
      """
      - "lock("
      - "["
      """

  Scenario: No pattern
    When I run "urn:urn-smith-tools:risk-scan:operation:unreadable-patterns" with:
      """
      patterns: []
      """
    Then the output is "result":
      """
      []
      """
