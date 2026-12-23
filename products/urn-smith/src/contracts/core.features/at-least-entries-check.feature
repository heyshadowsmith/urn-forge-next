Feature: at-least-entries-check
  True when the map has the count of entries or more.

  Scenario: A map with the count
    When I run "urn:urn-smith:core:operation:at-least-entries-check" with:
      """
      {"value": {"a": 1, "b": 1}, "count": 2}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A map with more than the count
    When I run "urn:urn-smith:core:operation:at-least-entries-check" with:
      """
      {"value": {"a": 1, "b": 1, "c": 1}, "count": 2}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A map with fewer than the count
    When I run "urn:urn-smith:core:operation:at-least-entries-check" with:
      """
      {"value": {"a": 1}, "count": 2}
      """
    Then the output is "result":
      """
      false
      """
