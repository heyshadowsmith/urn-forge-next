Feature: at-least-characters-check
  True when the text has the count of code points or more.

  Scenario: A text with the count, where an emoji is one code point
    When I run "urn:urn-smith:core:operation:at-least-characters-check" with:
      """
      {"value": "a😀", "count": 2}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A text with more than the count
    When I run "urn:urn-smith:core:operation:at-least-characters-check" with:
      """
      {"value": "abc", "count": 2}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A text with fewer, though its emoji takes two code units
    When I run "urn:urn-smith:core:operation:at-least-characters-check" with:
      """
      {"value": "😀", "count": 2}
      """
    Then the output is "result":
      """
      false
      """
