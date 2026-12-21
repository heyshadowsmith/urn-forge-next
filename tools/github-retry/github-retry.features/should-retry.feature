Feature: should-retry
  True when the attempt is below the limit and the error is transient, and false otherwise
  Decides in one place whether a failed call runs again

  Scenario: A server error below the limit
    When I run "urn:urn-smith-tools:github-retry:operation:should-retry" with:
      """
      stderr: "HTTP 502: Bad Gateway"
      attempt: 1
      attempts: 3
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A server error at the limit
    When I run "urn:urn-smith-tools:github-retry:operation:should-retry" with:
      """
      stderr: "HTTP 502: Bad Gateway"
      attempt: 3
      attempts: 3
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A client error below the limit
    When I run "urn:urn-smith-tools:github-retry:operation:should-retry" with:
      """
      stderr: "HTTP 404: Not Found"
      attempt: 1
      attempts: 3
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A limit of one call
    When I run "urn:urn-smith-tools:github-retry:operation:should-retry" with:
      """
      stderr: "timeout"
      attempt: 1
      attempts: 1
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A failed call past the limit
    When I check a "urn:urn-smith-tools:github-retry:definition:failure" with:
      """
      stderr: ""
      attempt: 4
      attempts: 3
      """
    Then the value is refused by "urn:urn-smith-tools:github-retry:rule:within-limit"
