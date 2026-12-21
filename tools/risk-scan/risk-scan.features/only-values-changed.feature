Feature: only-values-changed
  True when the base and the head have the same flags, in any order
  Tells a change of flag values from a change of which flags exist

  Scenario: The same flags, other values, another order
    When I run "urn:urn-smith-tools:risk-scan:operation:only-values-changed" with:
      """
      base:
        - key: "a"
          on: false
        - key: "b"
          on: true
      head:
        - key: "b"
          on: false
        - key: "a"
          on: true
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A new flag
    When I run "urn:urn-smith-tools:risk-scan:operation:only-values-changed" with:
      """
      base:
        - key: "a"
          on: false
      head:
        - key: "a"
          on: false
        - key: "b"
          on: true
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A removed flag
    When I run "urn:urn-smith-tools:risk-scan:operation:only-values-changed" with:
      """
      base:
        - key: "a"
          on: false
        - key: "b"
          on: true
      head:
        - key: "a"
          on: false
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A renamed flag
    When I run "urn:urn-smith-tools:risk-scan:operation:only-values-changed" with:
      """
      base:
        - key: "a"
          on: false
      head:
        - key: "b"
          on: false
      """
    Then the output is "result":
      """
      false
      """

  Scenario: No flag at either end
    When I run "urn:urn-smith-tools:risk-scan:operation:only-values-changed" with:
      """
      base: []
      head: []
      """
    Then the output is "result":
      """
      true
      """
