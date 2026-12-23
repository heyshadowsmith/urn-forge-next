Feature: equals
  True when the two values have the same structure.

  Scenario: Two equal decimals at different scales
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": 1, "right": 1.0}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Two different decimals
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": 1, "right": 2}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Two equal strings
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": "a", "right": "a"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Two different strings
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": "a", "right": "b"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A decimal and the string that writes it
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": 1, "right": "1"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Two equal lists
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": [1, 2], "right": [1, 2]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Lists of different lengths
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": [1, 2], "right": [1]}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Lists that differ in one item
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": [1, 2], "right": [1, 3]}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Two equal maps
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": {"a": 1, "b": 2}, "right": {"b": 2, "a": 1}}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Maps with a different count of entries
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": {"a": 1}, "right": {"a": 1, "b": 2}}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Maps that differ in one value
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": {"a": 1}, "right": {"a": 2}}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Maps with different keys
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": {"a": 1}, "right": {"b": 1}}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A list and a map
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": [1], "right": {"a": 1}}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A string that spells the decimal on its right
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": "1", "right": 1}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A list of one string and that string
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": ["a"], "right": "a"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A string and a list of that string
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": "a", "right": ["a"]}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A list and a longer list that starts with it
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": [1], "right": [1, 2]}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An empty map and an empty string
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": {}, "right": ""}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An empty string and an empty map
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": "", "right": {}}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Two maps with one entry that is equal and one that is not
    When I run "urn:urn-smith:core:operation:equals" with:
      """
      {"left": {"a": 1, "b": 2}, "right": {"a": 1, "b": 3}}
      """
    Then the output is "result":
      """
      false
      """
