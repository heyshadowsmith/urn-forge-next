Feature: distinct-items-check
  True when no item of the list occurs two times.

  Scenario: Each item is different
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": ["a", "b", "c"]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An item occurs again after another item
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": ["a", "b", "a"]}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Two maps with the same entries in another order
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": [{"a": 1, "b": 2}, {"b": 2, "a": 1}]}
      """
    Then the output is "result":
      """
      false
      """
