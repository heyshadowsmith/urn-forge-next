Feature: at-most-items-check
  True when the list has the count of items or fewer.

  Scenario: A list with the count
    When I run "urn:urn-smith:core:operation:at-most-items-check" with:
      """
      {"value": ["a"], "count": 1}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A list with fewer than the count
    When I run "urn:urn-smith:core:operation:at-most-items-check" with:
      """
      {"value": [], "count": 1}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A list with more than the count
    When I run "urn:urn-smith:core:operation:at-most-items-check" with:
      """
      {"value": ["a", "b"], "count": 1}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An empty list when no item is allowed
    When I run "urn:urn-smith:core:operation:at-most-items-check" with:
      """
      {"value": [], "count": 0}
      """
    Then the output is "result":
      """
      true
      """
