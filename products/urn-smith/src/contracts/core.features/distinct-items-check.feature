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

  Scenario: Two equal decimals at different scales
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": [1, 1.0]}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Two different decimals
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": [1, 2]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Two equal strings
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": ["a", "a"]}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Two different strings
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": ["a", "b"]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A decimal and the string that writes it
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": [1, "1"]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Two equal lists
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": [[1, 2], [1, 2]]}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Lists of different lengths
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": [[1, 2], [1]]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Lists that differ in one item
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": [[1, 2], [1, 3]]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Maps with a different count of entries
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": [{"a": 1}, {"a": 1, "b": 2}]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Maps that differ in one value
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": [{"a": 1}, {"a": 2}]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Maps with different keys
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": [{"a": 1}, {"b": 1}]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A list and a map
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": [[1], {"a": 1}]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A string that spells the decimal on its right
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": ["1", 1]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A list of one string and that string
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": [["a"], "a"]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A string and a list of that string
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": ["a", ["a"]]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A list and a longer list that starts with it
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": [[1], [1, 2]]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An empty map and an empty string
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": [{}, ""]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An empty string and an empty map
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": ["", {}]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Two maps with one entry that is equal and one that is not
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": [{"a": 1, "b": 2}, {"a": 1, "b": 3}]}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A list of a decimal and a list of the string that writes it
    When I run "urn:urn-smith:core:operation:distinct-items-check" with:
      """
      {"value": [[1], ["1"]]}
      """
    Then the output is "result":
      """
      true
      """
