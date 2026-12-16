Feature: matches
  True when the whole text matches the regular expression.

  Scenario: A dot matches a letter
    When I run "urn:urn-smith:core:operation:matches" with:
      """
      {"text": "abc", "regex": "a.c"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A dot does not match a line break
    When I run "urn:urn-smith:core:operation:matches" with:
      """
      {"text": "a\nc", "regex": "a.c"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A dot does not match a carriage return
    When I run "urn:urn-smith:core:operation:matches" with:
      """
      {"text": "a\rc", "regex": "a.c"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A dot matches a line separator
    When I run "urn:urn-smith:core:operation:matches" with:
      """
      {"text": " ", "regex": "."}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A dot after a class matches a line separator
    When I run "urn:urn-smith:core:operation:matches" with:
      """
      {"text": "a ", "regex": "[a]."}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A dot in a class does not match a line separator
    When I run "urn:urn-smith:core:operation:matches" with:
      """
      {"text": " ", "regex": "[.]"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An escaped dot does not match a line separator
    When I run "urn:urn-smith:core:operation:matches" with:
      """
      {"text": " ", "regex": "\\."}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A dot in a class matches only a dot
    When I run "urn:urn-smith:core:operation:matches" with:
      """
      {"text": ".", "regex": "[.]"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A dot in a class does not match a letter
    When I run "urn:urn-smith:core:operation:matches" with:
      """
      {"text": "a", "regex": "[.]"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A dot after a class matches any letter
    When I run "urn:urn-smith:core:operation:matches" with:
      """
      {"text": "ab", "regex": "[a]."}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An escaped dot matches only a dot
    When I run "urn:urn-smith:core:operation:matches" with:
      """
      {"text": "a", "regex": "\\."}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An escaped dot matches a dot
    When I run "urn:urn-smith:core:operation:matches" with:
      """
      {"text": ".", "regex": "\\."}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The whole text must match
    When I run "urn:urn-smith:core:operation:matches" with:
      """
      {"text": "abcd", "regex": "abc"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A choice matches the whole text
    When I run "urn:urn-smith:core:operation:matches" with:
      """
      {"text": "b", "regex": "a|b"}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A code point outside the basic plane is one character
    When I run "urn:urn-smith:core:operation:matches" with:
      """
      {"text": "😀", "regex": "."}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The same regex twice gives the same answer
    When I run "urn:urn-smith:core:operation:matches" with:
      """
      {"text": "abd", "regex": "a.c"}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A regex that does not parse
    When I run "urn:urn-smith:core:operation:matches" with:
      """
      {"text": "a", "regex": "("}
      """
    Then the run fails
