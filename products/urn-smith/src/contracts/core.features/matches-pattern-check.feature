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

  Scenario: A dot matches a letter
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": "abc", "pattern": "a.c"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A dot does not match a line break
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": "a\nc", "pattern": "a.c"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A dot does not match a carriage return
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": "a\rc", "pattern": "a.c"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A dot matches a line separator
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": " ", "pattern": "."}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A dot after a class matches a line separator
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": "a ", "pattern": "[a]."}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A dot in a class does not match a line separator
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": " ", "pattern": "[.]"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An escaped dot does not match a line separator
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": " ", "pattern": "\\."}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A dot in a class matches only a dot
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": ".", "pattern": "[.]"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A dot in a class does not match a letter
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": "a", "pattern": "[.]"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A dot after a class matches any letter
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": "ab", "pattern": "[a]."}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An escaped dot matches only a dot
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": "a", "pattern": "\\."}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An escaped dot matches a dot
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": ".", "pattern": "\\."}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The whole text must match
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": "abcd", "pattern": "abc"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A choice matches the whole text
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": "b", "pattern": "a|b"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A code point outside the basic plane is one character
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": "😀", "pattern": "."}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The same regex twice gives the same answer
    When I run "urn:urn-smith:core:operation:matches-pattern-check" with:
      """
      {"value": "abd", "pattern": "a.c"}
      """
    Then the output is "result":
      """
      false
      """
