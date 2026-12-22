Feature: retry
  Runs the call again after the wait, or refuses when the tool has made every call it may
  Rides out a short outage, and ends the request at the limit

  Scenario: A failed call below the limit
    When I run "urn:urn-smith-tools:github-retry:operation:retry" with:
      """
      stderr: "HTTP 502: Bad Gateway"
      attempt: 2
      attempts: 3
      """
    Then the output is "retrying"

  Scenario: A failed call at the limit
    When I run "urn:urn-smith-tools:github-retry:operation:retry" with:
      """
      stderr: "HTTP 502: Bad Gateway"
      attempt: 3
      attempts: 3
      """
    Then the output is "refused"
