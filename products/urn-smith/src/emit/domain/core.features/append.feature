Feature: append
  The list with the item added at its end.

  Scenario: A list of two
    When I run "urn:urn-smith:core:operation:append" with:
      """
      {"list": [1, 2], "item": 3}
      """
    Then the output is "result":
      """
      [1, 2, 3]
      """

  Scenario: An empty list
    When I run "urn:urn-smith:core:operation:append" with:
      """
      {"list": [], "item": "a"}
      """
    Then the output is "result":
      """
      ["a"]
      """
