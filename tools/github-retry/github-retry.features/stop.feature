Feature: stop
  Ends the request with the error
  Shows the error at once when another call cannot help

  Scenario: A client error
    When I run "urn:urn-smith-tools:github-retry:operation:stop" with:
      """
      stderr: "HTTP 404: Not Found"
      attempt: 1
      attempts: 3
      """
    Then the output is "stopped"
