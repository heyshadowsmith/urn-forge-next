Feature: is-transient
  False when the error output holds HTTP and a status from 400 to 499, and true otherwise
  Retries a failure that can pass, and never a request that GitHub refused

  Scenario: A network error
    When I run "urn:urn-smith-tools:github-retry:operation:is-transient" with:
      """
      stderr: "error connecting to api.github.com"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A server error
    When I run "urn:urn-smith-tools:github-retry:operation:is-transient" with:
      """
      stderr: "HTTP 502: Bad Gateway"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An empty error output
    When I run "urn:urn-smith-tools:github-retry:operation:is-transient" with:
      """
      stderr: ""
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A missing resource
    When I run "urn:urn-smith-tools:github-retry:operation:is-transient" with:
      """
      stderr: "HTTP 404: Not Found"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A status in brackets after the message
    When I run "urn:urn-smith-tools:github-retry:operation:is-transient" with:
      """
      stderr: "gh: Validation Failed (HTTP 422)"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A client error on the second line
    When I run "urn:urn-smith-tools:github-retry:operation:is-transient" with:
      """
      stderr: "first line\nHTTP 403: Forbidden\n"
      """
    Then the output is "result":
      """
      false
      """
