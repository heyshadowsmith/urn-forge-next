Feature: trailer-values
  The values of the trailers whose key is the given key in any case, in their order
  Finds what a message says under one trailer, as git reads trailer keys

  Scenario: Each value of a repeated key, in order
    When I run "urn:urn-smith-tools:risk-scan:operation:trailer-values" with:
      """
      message:
        header: "fix: x"
        type: "fix"
        breaking: false
        body: "Why."
        trailers:
          - key: "Flag"
            value: "a"
          - key: "effect"
            value: "modify"
          - key: "Flag"
            value: "b"
      key: "Flag"
      """
    Then the output is "result":
      """
      - "a"
      - "b"
      """

  Scenario: A key in another case
    When I run "urn:urn-smith-tools:risk-scan:operation:trailer-values" with:
      """
      message:
        header: "fix: x"
        type: "fix"
        breaking: false
        body: "Why."
        trailers:
          - key: "Flag"
            value: "a"
          - key: "effect"
            value: "modify"
          - key: "Flag"
            value: "b"
      key: "Effect"
      """
    Then the output is "result":
      """
      - "modify"
      """

  Scenario: A key that no trailer has
    When I run "urn:urn-smith-tools:risk-scan:operation:trailer-values" with:
      """
      message:
        header: "fix: x"
        type: "fix"
        breaking: false
        body: "Why."
        trailers:
          - key: "Flag"
            value: "a"
          - key: "effect"
            value: "modify"
          - key: "Flag"
            value: "b"
      key: "Docs"
      """
    Then the output is "result":
      """
      []
      """
