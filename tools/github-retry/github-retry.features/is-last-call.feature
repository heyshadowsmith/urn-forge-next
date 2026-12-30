Feature: is-last-call
  True when the tool has made every call it may
  Tells retry when to stop calling

  Scenario: A failed call below the limit
    When I run "urn:urn-smith-tools:github-retry:operation:is-last-call" with:
      """
      stderr: "HTTP 502: Bad Gateway"
      attempt: 2
      attempts: 3
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A failed call at the limit
    When I run "urn:urn-smith-tools:github-retry:operation:is-last-call" with:
      """
      stderr: "HTTP 502: Bad Gateway"
      attempt: 3
      attempts: 3
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The last call of the highest limit
    When I run "urn:urn-smith-tools:github-retry:operation:is-last-call" with:
      """
      stderr: "HTTP 502: Bad Gateway"
      attempt: 10
      attempts: 10
      """
    Then the output is "result":
      """
      true
      """
