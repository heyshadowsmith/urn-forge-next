Feature: format-time
  The RFC 3339 text of the timestamp in the zone.

  Scenario: The start of 1970 in UTC
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 0}, "zone": "+00:00"}
      """
    Then the output is "result":
      """
      "1970-01-01T00:00:00Z"
      """

  Scenario: A fraction in Kolkata
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 1709206215.5}, "zone": "Asia/Kolkata"}
      """
    Then the output is "result":
      """
      "2024-02-29T17:00:15.5+05:30"
      """

  Scenario: A negative offset in New York
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 0}, "zone": "America/New_York"}
      """
    Then the output is "result":
      """
      "1969-12-31T19:00:00-05:00"
      """

  Scenario: The first year
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": -62135596800}, "zone": "+00:00"}
      """
    Then the output is "result":
      """
      "0001-01-01T00:00:00Z"
      """

  Scenario: An offset with seconds
    When I run "urn:urn-smith:core:operation:format-time" with:
      """
      {"at": {"seconds": 0}, "zone": "Africa/Monrovia"}
      """
    Then the run fails
