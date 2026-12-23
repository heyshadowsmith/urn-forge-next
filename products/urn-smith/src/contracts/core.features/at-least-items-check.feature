Feature: at-least-items-check
  True when the list has the count of items or more.

  Scenario: A list with the count
    When I run "urn:urn-smith:core:operation:at-least-items-check" with:
      """
      {"value": ["a", "a"], "count": 2}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A list with more than the count
    When I run "urn:urn-smith:core:operation:at-least-items-check" with:
      """
      {"value": ["a", "b", "c"], "count": 2}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A list with fewer than the count
    When I run "urn:urn-smith:core:operation:at-least-items-check" with:
      """
      {"value": ["a"], "count": 2}
      """
    Then the output is "result":
      """
      false
      """
