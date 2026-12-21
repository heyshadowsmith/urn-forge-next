Feature: declared-effect
  The Effect of the one Effect trailer, or an empty text when the message has none, more than one or an unknown value
  Gives the risk scan the Effect that a commit claims, only when the claim is clear

  Scenario: One known Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:declared-effect" with:
      """
      message:
        header: "fix: x"
        type: "fix"
        breaking: false
        body: "Why."
        trailers:
          - key: "Effect"
            value: "modify"
      """
    Then the output is "result":
      """
      "modify"
      """

  Scenario: An Effect key in another case
    When I run "urn:urn-smith-tools:risk-scan:operation:declared-effect" with:
      """
      message:
        header: "feat: x"
        type: "feat"
        breaking: false
        body: "Why."
        trailers:
          - key: "Flag"
            value: "a"
          - key: "effect"
            value: "additive"
      """
    Then the output is "result":
      """
      "additive"
      """

  Scenario: No Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:declared-effect" with:
      """
      message:
        header: "fix: x"
        type: "fix"
        breaking: false
        body: "Why."
        trailers: []
      """
    Then the output is "result":
      """
      ""
      """

  Scenario: Two Effects
    When I run "urn:urn-smith-tools:risk-scan:operation:declared-effect" with:
      """
      message:
        header: "fix: x"
        type: "fix"
        breaking: false
        body: "Why."
        trailers:
          - key: "Effect"
            value: "modify"
          - key: "Effect"
            value: "none"
      """
    Then the output is "result":
      """
      ""
      """

  Scenario: An unknown Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:declared-effect" with:
      """
      message:
        header: "fix: x"
        type: "fix"
        breaking: false
        body: "Why."
        trailers:
          - key: "Effect"
            value: "sideways"
      """
    Then the output is "result":
      """
      ""
      """
