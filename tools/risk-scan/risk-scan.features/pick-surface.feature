Feature: pick-surface
  The first Surface in the order schema, contract, instruction, config, deps, code, build, test and docs that matches the path, or the fallback
  Gives each path one Surface, the earliest that its globs name

  Scenario: No Surface matches
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-surface" with:
      """
      matched: {}
      fallback: "code"
      """
    Then the output is "result":
      """
      surface: "code"
      matched: false
      """

  Scenario: No Surface matches, with another fallback
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-surface" with:
      """
      matched:
        docs: false
      fallback: "test"
      """
    Then the output is "result":
      """
      surface: "test"
      matched: false
      """

  Scenario: One Surface matches
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-surface" with:
      """
      matched:
        docs: true
      fallback: "code"
      """
    Then the output is "result":
      """
      surface: "docs"
      matched: true
      """

  Scenario: A name that is not a Surface is no match
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-surface" with:
      """
      matched:
        other: true
      fallback: "build"
      """
    Then the output is "result":
      """
      surface: "build"
      matched: false
      """

  Scenario: schema wins over contract
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-surface" with:
      """
      matched:
        contract: true
        schema: true
      fallback: "code"
      """
    Then the output is "result":
      """
      surface: "schema"
      matched: true
      """

  Scenario: contract wins over instruction
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-surface" with:
      """
      matched:
        instruction: true
        contract: true
      fallback: "code"
      """
    Then the output is "result":
      """
      surface: "contract"
      matched: true
      """

  Scenario: instruction wins over config
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-surface" with:
      """
      matched:
        config: true
        instruction: true
      fallback: "code"
      """
    Then the output is "result":
      """
      surface: "instruction"
      matched: true
      """

  Scenario: config wins over deps
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-surface" with:
      """
      matched:
        deps: true
        config: true
      fallback: "code"
      """
    Then the output is "result":
      """
      surface: "config"
      matched: true
      """

  Scenario: deps wins over code
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-surface" with:
      """
      matched:
        code: true
        deps: true
      fallback: "code"
      """
    Then the output is "result":
      """
      surface: "deps"
      matched: true
      """

  Scenario: code wins over build
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-surface" with:
      """
      matched:
        build: true
        code: true
      fallback: "code"
      """
    Then the output is "result":
      """
      surface: "code"
      matched: true
      """

  Scenario: build wins over test
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-surface" with:
      """
      matched:
        test: true
        build: true
      fallback: "code"
      """
    Then the output is "result":
      """
      surface: "build"
      matched: true
      """

  Scenario: test wins over docs
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-surface" with:
      """
      matched:
        docs: true
        test: true
      fallback: "code"
      """
    Then the output is "result":
      """
      surface: "test"
      matched: true
      """

  Scenario: A Surface that does not match loses to a later one
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-surface" with:
      """
      matched:
        schema: false
        docs: true
      fallback: "code"
      """
    Then the output is "result":
      """
      surface: "docs"
      matched: true
      """
