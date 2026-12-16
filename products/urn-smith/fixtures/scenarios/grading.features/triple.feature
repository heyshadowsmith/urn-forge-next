Feature: triple
  Three times n.

  Scenario: Three times 2 is 6
    When I triple 2
    Then the output is "result":
      """
      6
      """
