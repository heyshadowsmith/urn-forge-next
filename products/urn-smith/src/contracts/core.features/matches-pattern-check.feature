Feature: matches-pattern-check
  True when the whole text matches the regular expression.

  Scenario: The whole text matches
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": "abc", "pattern": "[a-c]+"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Only a part of the text matches
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": "abcd", "pattern": "[a-c]+"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A pattern that does not parse
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": "a", "pattern": "("}
      """
    Then the run fails
