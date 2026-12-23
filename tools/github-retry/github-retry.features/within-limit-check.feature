Feature: within-limit-check
  True when the attempt is at most the limit
  Checks the rule within-limit

  Scenario: The last call that the tool may make
    When I run "urn:urn-smith-tools:github-retry:operation:within-limit-check" with:
      """
      value:
        stderr: "HTTP 502: Bad Gateway"
        attempt: 3
        attempts: 3
      """
    Then the output is "result":
      """
      true
      """
