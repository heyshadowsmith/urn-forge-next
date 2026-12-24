Feature: offset-at
  The offset of the zone from UTC at the timestamp.

  Scenario: The last nanosecond of winter time in Prague
    When I run "urn:urn-smith:core:operation:offset-at" with:
      """
      {"at": {"seconds": "1806195599.999999999"}, "zone": "Europe/Prague"}
      """
    Then the output is "result":
      """
      {"seconds": 3600}
      """

  Scenario: The first instant of summer time in Prague
    When I run "urn:urn-smith:core:operation:offset-at" with:
      """
      {"at": {"seconds": 1806195600}, "zone": "Europe/Prague"}
      """
    Then the output is "result":
      """
      {"seconds": 7200}
      """

  Scenario: A fixed zone to the west
    When I run "urn:urn-smith:core:operation:offset-at" with:
      """
      {"at": {"seconds": 0}, "zone": "-05:30"}
      """
    Then the output is "result":
      """
      {"seconds": -19800}
      """

  Scenario: An offset with seconds
    When I run "urn:urn-smith:core:operation:offset-at" with:
      """
      {"at": {"seconds": -2208988800}, "zone": "Europe/Paris"}
      """
    Then the output is "result":
      """
      {"seconds": 561}
      """

  Scenario: A zone that does not exist
    When I run "urn:urn-smith:core:operation:offset-at" with:
      """
      {"at": {"seconds": 0}, "zone": "Mars/Base"}
      """
    Then the run fails
