Feature: ordered-check
  True when the start is not after the end.

  Scenario: A start before the end keeps the order
    When I run "urn:acme:spans:operation:ordered-check" with:
      """
      input:
        start: 1
        end: 3
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A start at the end keeps the order
    When I run "urn:acme:spans:operation:ordered-check" with:
      """
      input:
        start: 2
        end: 2
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A start after the end breaks the order
    When I run "urn:acme:spans:operation:ordered-check" with:
      """
      input:
        start: 3
        end: 1
      """
    Then the output is "result":
      """
      false
      """
