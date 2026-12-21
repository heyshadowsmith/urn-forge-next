Feature: has-declared-effect
  True when the message has exactly one Effect trailer, and its value is one of the four Effects
  Tells a clear claim of an Effect from a missing, repeated or unknown one

  Scenario: One known Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:has-declared-effect" with:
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
      true
      """

  Scenario: Each of the four Effects
    When I run "urn:urn-smith-tools:risk-scan:operation:has-declared-effect" with:
      """
      message:
        header: "docs: x"
        type: "docs"
        breaking: false
        body: "Why."
        trailers:
          - key: "Effect"
            value: "none"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The Effect remove
    When I run "urn:urn-smith-tools:risk-scan:operation:has-declared-effect" with:
      """
      message:
        header: "feat!: x"
        type: "feat"
        breaking: true
        body: "Why."
        trailers:
          - key: "Effect"
            value: "remove"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The Effect additive
    When I run "urn:urn-smith-tools:risk-scan:operation:has-declared-effect" with:
      """
      message:
        header: "feat: x"
        type: "feat"
        breaking: false
        body: "Why."
        trailers:
          - key: "Effect"
            value: "additive"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: No Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:has-declared-effect" with:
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
      false
      """

  Scenario: Two Effects
    When I run "urn:urn-smith-tools:risk-scan:operation:has-declared-effect" with:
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
            value: "modify"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An unknown Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:has-declared-effect" with:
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
      false
      """
