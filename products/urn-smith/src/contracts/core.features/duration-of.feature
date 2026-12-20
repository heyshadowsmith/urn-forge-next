Feature: duration-of
  The duration that a text such as 1h30m, -90s or 1.5h names.

  Scenario: Hours and minutes
    When I run "urn:urn-smith:core:operation:duration-of" with:
      """
      {"text": "1h30m"}
      """
    Then the output is "result":
      """
      {"seconds": 5400}
      """

  Scenario: Negative seconds
    When I run "urn:urn-smith:core:operation:duration-of" with:
      """
      {"text": "-90s"}
      """
    Then the output is "result":
      """
      {"seconds": -90}
      """

  Scenario: A plus sign and a fraction of an hour
    When I run "urn:urn-smith:core:operation:duration-of" with:
      """
      {"text": "+1.5h"}
      """
    Then the output is "result":
      """
      {"seconds": 5400}
      """

  Scenario: Milliseconds
    When I run "urn:urn-smith:core:operation:duration-of" with:
      """
      {"text": "250ms"}
      """
    Then the output is "result":
      """
      {"seconds": 0.25}
      """

  Scenario: Microseconds
    When I run "urn:urn-smith:core:operation:duration-of" with:
      """
      {"text": "3us"}
      """
    Then the output is "result":
      """
      {"seconds": 0.000003}
      """

  Scenario: Nanoseconds
    When I run "urn:urn-smith:core:operation:duration-of" with:
      """
      {"text": "7ns"}
      """
    Then the output is "result":
      """
      {"seconds": 0.000000007}
      """

  Scenario: An empty text
    When I run "urn:urn-smith:core:operation:duration-of" with:
      """
      {"text": ""}
      """
    Then the run fails

  Scenario: A sign alone
    When I run "urn:urn-smith:core:operation:duration-of" with:
      """
      {"text": "-"}
      """
    Then the run fails

  Scenario: An unknown unit
    When I run "urn:urn-smith:core:operation:duration-of" with:
      """
      {"text": "2d"}
      """
    Then the run fails
