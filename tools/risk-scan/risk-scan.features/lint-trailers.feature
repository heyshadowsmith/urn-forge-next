Feature: lint-trailers
  The problems of the Effect, Flag, Reversible, Docs and Decision trailers of a message
  Keeps each commit to one known Effect that its type allows, and each trailer to its form

  Scenario: No Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "fix: x\n\nWhy."
      """
    Then the output is "result":
      """
      - rule: "trailer-effect-required"
        message: "needs exactly one Effect: trailer, found 0"
      """

  Scenario: Two Effects
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify\nEffect: modify"
      """
    Then the output is "result":
      """
      - rule: "trailer-effect-required"
        message: "needs exactly one Effect: trailer, found 2"
      """

  Scenario: An unknown Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: sideways"
      """
    Then the output is "result":
      """
      - rule: "trailer-effect-required"
        message: "Effect: must be one of none, additive, modify, remove"
      """

  Scenario: A fix that modifies
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A feat cannot have the Effect none
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "feat: x\n\nWhy.\n\nEffect: none"
      """
    Then the output is "result":
      """
      - rule: "trailer-effect-type-compat"
        message: "feat allows Effect: additive or modify, not none"
      """

  Scenario: A refactor cannot modify
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "refactor: x\n\nWhy.\n\nEffect: modify"
      """
    Then the output is "result":
      """
      - rule: "trailer-effect-type-compat"
        message: "refactor allows Effect: none, not modify"
      """

  Scenario: A breaking change cannot be additive
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "feat!: x\n\nWhy.\n\nEffect: additive"
      """
    Then the output is "result":
      """
      - rule: "trailer-effect-type-compat"
        message: "feat! allows Effect: modify or remove, not additive"
      """

  Scenario: A breaking change can remove
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "feat!: x\n\nWhy.\n\nEffect: remove"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An instruction can modify
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "instruction: x\n\nWhy.\n\nEffect: modify"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An instruction cannot have the Effect none
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "instruction: x\n\nWhy.\n\nEffect: none"
      """
    Then the output is "result":
      """
      - rule: "trailer-effect-type-compat"
        message: "instruction allows Effect: modify or remove, not none"
      """

  Scenario: A breaking revert can be additive
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "revert!: x\n\nWhy.\n\nEffect: additive"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A chore can remove
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "chore: x\n\nWhy.\n\nEffect: remove"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A chore cannot be additive
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "chore: x\n\nWhy.\n\nEffect: additive"
      """
    Then the output is "result":
      """
      - rule: "trailer-effect-type-compat"
        message: "chore allows Effect: none or modify or remove, not additive"
      """

  Scenario: A perf commit can have the Effect none
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "perf: x\n\nWhy.\n\nEffect: none"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Each type that takes only none
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "style: x\n\nWhy.\n\nEffect: modify"
      """
    Then the output is "result":
      """
      - rule: "trailer-effect-type-compat"
        message: "style allows Effect: none, not modify"
      """

  Scenario: A docs commit cannot modify
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "docs: x\n\nWhy.\n\nEffect: modify"
      """
    Then the output is "result":
      """
      - rule: "trailer-effect-type-compat"
        message: "docs allows Effect: none, not modify"
      """

  Scenario: A test commit cannot modify
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "test: x\n\nWhy.\n\nEffect: modify"
      """
    Then the output is "result":
      """
      - rule: "trailer-effect-type-compat"
        message: "test allows Effect: none, not modify"
      """

  Scenario: A build commit cannot modify
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "build: x\n\nWhy.\n\nEffect: modify"
      """
    Then the output is "result":
      """
      - rule: "trailer-effect-type-compat"
        message: "build allows Effect: none, not modify"
      """

  Scenario: A ci commit cannot modify
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "ci: x\n\nWhy.\n\nEffect: modify"
      """
    Then the output is "result":
      """
      - rule: "trailer-effect-type-compat"
        message: "ci allows Effect: none, not modify"
      """

  Scenario: A fix cannot remove
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: remove"
      """
    Then the output is "result":
      """
      - rule: "trailer-effect-type-compat"
        message: "fix allows Effect: modify, not remove"
      """

  Scenario: An unknown type allows nothing
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "wip: x\n\nWhy.\n\nEffect: none"
      """
    Then the output is "result":
      """
      - rule: "trailer-effect-type-compat"
        message: "wip allows Effect: nothing, not none"
      """

  Scenario: A header with no type allows nothing
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "Update x\n\nWhy.\n\nEffect: none"
      """
    Then the output is "result":
      """
      - rule: "trailer-effect-type-compat"
        message: "this type allows Effect: nothing, not none"
      """

  Scenario: A flag with a space
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "feat: x\n\nWhy.\n\nEffect: additive\nFlag: Bad Flag"
      """
    Then the output is "result":
      """
      - rule: "trailer-flag-format"
        message: "Flag: Bad Flag must match ^[a-z0-9_.-]+$"
      """

  Scenario: A good flag
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "feat: x\n\nWhy.\n\nEffect: additive\nFlag: auth.new-login_2"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A flag with a capital letter after a good start
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "feat: x\n\nWhy.\n\nEffect: additive\nFlag: abC"
      """
    Then the output is "result":
      """
      - rule: "trailer-flag-format"
        message: "Flag: abC must match ^[a-z0-9_.-]+$"
      """

  Scenario: A Reversible that is not yes or no
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify\nReversible: maybe"
      """
    Then the output is "result":
      """
      - rule: "trailer-reversible-enum"
        message: "Reversible: must be yes or no"
      """

  Scenario: Reversible yes and no
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify\nReversible: yes\nReversible: no"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A Docs that is not unchanged
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify\nDocs: later"
      """
    Then the output is "result":
      """
      - rule: "trailer-docs-enum"
        message: "Docs: must be unchanged"
      """

  Scenario: Docs unchanged
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify\nDocs: unchanged"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A Decision that is not four digits
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify\nDecision: 1"
      """
    Then the output is "result":
      """
      - rule: "trailer-decision-format"
        message: "Decision: 1 must be the four-digit number of a decision record"
      """

  Scenario: A Decision of five digits
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify\nDecision: 00012"
      """
    Then the output is "result":
      """
      - rule: "trailer-decision-format"
        message: "Decision: 00012 must be the four-digit number of a decision record"
      """

  Scenario: A Decision of four digits
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify\nDecision: 0001"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Each problem, in the order of the checks
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-trailers" with:
      """
      raw: "feat: x\n\nWhy.\n\nEffect: none\nDecision: x\nFlag: B\nDocs: no\nReversible: ok"
      """
    Then the output is "result":
      """
      - rule: "trailer-effect-type-compat"
        message: "feat allows Effect: additive or modify, not none"
      - rule: "trailer-flag-format"
        message: "Flag: B must match ^[a-z0-9_.-]+$"
      - rule: "trailer-reversible-enum"
        message: "Reversible: must be yes or no"
      - rule: "trailer-docs-enum"
        message: "Docs: must be unchanged"
      - rule: "trailer-decision-format"
        message: "Decision: x must be the four-digit number of a decision record"
      """
