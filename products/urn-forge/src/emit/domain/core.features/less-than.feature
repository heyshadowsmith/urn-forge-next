Feature: less-than
  True when left comes before right.

  Scenario: A smaller decimal
    When I run "urn:urn-smith:core:operation:less-than" with:
      """
      {"left": 1, "right": 2}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A larger decimal
    When I run "urn:urn-smith:core:operation:less-than" with:
      """
      {"left": 2, "right": 1}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Equal decimals
    When I run "urn:urn-smith:core:operation:less-than" with:
      """
      {"left": 1, "right": 1}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Decimals by value, not by their text
    When I run "urn:urn-smith:core:operation:less-than" with:
      """
      {"left": 9, "right": 10}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A string that comes first
    When I run "urn:urn-smith:core:operation:less-than" with:
      """
      {"left": "a", "right": "b"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A string that comes later
    When I run "urn:urn-smith:core:operation:less-than" with:
      """
      {"left": "b", "right": "a"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Equal strings
    When I run "urn:urn-smith:core:operation:less-than" with:
      """
      {"left": "a", "right": "a"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A prefix comes first
    When I run "urn:urn-smith:core:operation:less-than" with:
      """
      {"left": "a", "right": "ab"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A longer string after its prefix
    When I run "urn:urn-smith:core:operation:less-than" with:
      """
      {"left": "ab", "right": "a"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Strings by code point, not by UTF-16 unit
    When I run "urn:urn-smith:core:operation:less-than" with:
      """
      {"left": "～", "right": "😀"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A later code point at the second place
    When I run "urn:urn-smith:core:operation:less-than" with:
      """
      {"left": "ab", "right": "aa"}
      """
    Then the output is "result":
      """
      false
      """
