Feature: backoff-ms
  The delay times 2 to the power of the attempt minus 1
  Doubles the wait after each failed call, so a busy GitHub gets room to recover

  Scenario: The first failed call
    When I run "urn:urn-smith-tools:github-retry:operation:backoff-ms" with:
      """
      delay-ms: 1000
      attempt: 1
      """
    Then the output is "result":
      """
      1000
      """

  Scenario: The second failed call
    When I run "urn:urn-smith-tools:github-retry:operation:backoff-ms" with:
      """
      delay-ms: 1000
      attempt: 2
      """
    Then the output is "result":
      """
      2000
      """

  Scenario: The third failed call
    When I run "urn:urn-smith-tools:github-retry:operation:backoff-ms" with:
      """
      delay-ms: 1000
      attempt: 3
      """
    Then the output is "result":
      """
      4000
      """

  Scenario: No base wait
    When I run "urn:urn-smith-tools:github-retry:operation:backoff-ms" with:
      """
      delay-ms: 0
      attempt: 2
      """
    Then the output is "result":
      """
      0
      """
