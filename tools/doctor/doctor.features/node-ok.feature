Feature: node-ok
  True when the version that runs has the major number of the range.

  Scenario: The pinned major version
    When I run "urn:urn-smith-tools:doctor:operation:node-ok" with:
      """
      node-range: "24.x"
      node-version: "v24.21.0"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Another major version
    When I run "urn:urn-smith-tools:doctor:operation:node-ok" with:
      """
      node-range: "24.x"
      node-version: "v26.0.0"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An unreadable version
    When I run "urn:urn-smith-tools:doctor:operation:node-ok" with:
      """
      node-range: "24.x"
      node-version: "unknown"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A major version that starts with the pinned one
    When I run "urn:urn-smith-tools:doctor:operation:node-ok" with:
      """
      node-range: "24.x"
      node-version: "v240.0.0"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: No readable version on both sides
    When I run "urn:urn-smith-tools:doctor:operation:node-ok" with:
      """
      node-range: "lts"
      node-version: "unknown"
      """
    Then the output is "result":
      """
      false
      """
