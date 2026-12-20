Feature: entries
  The entries of the map as a list, sorted by key by code point.

  Scenario: Keys out of order
    When I run "urn:urn-smith:core:operation:entries" with:
      """
      {"map": {"b": 2, "a": 1}}
      """
    Then the output is "result":
      """
      [{"key": "a", "value": 1}, {"key": "b", "value": 2}]
      """

  Scenario: Keys by code point, not by UTF-16 unit
    When I run "urn:urn-smith:core:operation:entries" with:
      """
      {"map": {"😀": 1, "～": 2}}
      """
    Then the output is "result":
      """
      [{"key": "～", "value": 2}, {"key": "😀", "value": 1}]
      """

  Scenario: An empty map
    When I run "urn:urn-smith:core:operation:entries" with:
      """
      {"map": {}}
      """
    Then the output is "result":
      """
      []
      """
