Feature: next-command
  The command to run before another one.

  Scenario: A broken contract comes first
    When I run "urn:urn-smith:command-line:operation:next-command" with:
      """
      command: challenge-scenarios
      contract-broken: true
      generated-files-old: true
      implementation-missing: true
      scenarios-missing: true
      waivers-wrong: true
      scenarios-invalid: true
      scenario-fails: true
      part-not-covered: true
      """
    Then the output is "run-first":
      """
      check-contract
      """

  Scenario: A broken contract comes before its changes
    When I run "urn:urn-smith:command-line:operation:next-command" with:
      """
      command: check-changes
      contract-broken: true
      generated-files-old: true
      implementation-missing: true
      scenarios-missing: true
      waivers-wrong: true
      scenarios-invalid: true
      scenario-fails: true
      part-not-covered: true
      """
    Then the output is "run-first":
      """
      check-contract
      """

  Scenario: Old generated files come before a missing implementation
    When I run "urn:urn-smith:command-line:operation:next-command" with:
      """
      command: challenge-scenarios
      contract-broken: false
      generated-files-old: true
      implementation-missing: true
      scenarios-missing: true
      waivers-wrong: true
      scenarios-invalid: true
      scenario-fails: true
      part-not-covered: true
      """
    Then the output is "run-first":
      """
      generate-code
      """

  Scenario: A missing implementation comes before missing scenarios
    When I run "urn:urn-smith:command-line:operation:next-command" with:
      """
      command: challenge-scenarios
      contract-broken: false
      generated-files-old: false
      implementation-missing: true
      scenarios-missing: true
      waivers-wrong: true
      scenarios-invalid: true
      scenario-fails: true
      part-not-covered: true
      """
    Then the output is "run-first":
      """
      generate-implementation-stub
      """

  Scenario: Missing scenarios come before wrong waivers
    When I run "urn:urn-smith:command-line:operation:next-command" with:
      """
      command: challenge-scenarios
      contract-broken: false
      generated-files-old: false
      implementation-missing: false
      scenarios-missing: true
      waivers-wrong: true
      scenarios-invalid: true
      scenario-fails: true
      part-not-covered: true
      """
    Then the output is "run-first":
      """
      generate-scenario-stubs
      """

  Scenario: Wrong waivers stop only the challenge
    When I run "urn:urn-smith:command-line:operation:next-command" with:
      """
      command: challenge-scenarios
      contract-broken: false
      generated-files-old: false
      implementation-missing: false
      scenarios-missing: false
      waivers-wrong: true
      scenarios-invalid: true
      scenario-fails: true
      part-not-covered: true
      """
    Then the output is "run-first":
      """
      check-waivers
      """

  Scenario: Invalid scenarios come before scenarios that fail
    When I run "urn:urn-smith:command-line:operation:next-command" with:
      """
      command: challenge-scenarios
      contract-broken: false
      generated-files-old: false
      implementation-missing: false
      scenarios-missing: false
      waivers-wrong: false
      scenarios-invalid: true
      scenario-fails: true
      part-not-covered: true
      """
    Then the output is "run-first":
      """
      check-scenarios
      """

  Scenario: Scenarios that fail come before parts with no scenario
    When I run "urn:urn-smith:command-line:operation:next-command" with:
      """
      command: challenge-scenarios
      contract-broken: false
      generated-files-old: false
      implementation-missing: false
      scenarios-missing: false
      waivers-wrong: false
      scenarios-invalid: false
      scenario-fails: true
      part-not-covered: true
      """
    Then the output is "run-first":
      """
      test-scenarios
      """

  Scenario: A part with no scenario stops the challenge
    When I run "urn:urn-smith:command-line:operation:next-command" with:
      """
      command: challenge-scenarios
      contract-broken: false
      generated-files-old: false
      implementation-missing: false
      scenarios-missing: false
      waivers-wrong: false
      scenarios-invalid: false
      scenario-fails: false
      part-not-covered: true
      """
    Then the output is "run-first":
      """
      check-coverage
      """

  Scenario: check scenarios needs scenarios before generated files
    When I run "urn:urn-smith:command-line:operation:next-command" with:
      """
      command: check-scenarios
      contract-broken: false
      generated-files-old: true
      implementation-missing: true
      scenarios-missing: true
      waivers-wrong: true
      scenarios-invalid: true
      scenario-fails: true
      part-not-covered: true
      """
    Then the output is "run-first":
      """
      generate-scenario-stubs
      """

  Scenario: check scenarios needs generated files that are not old
    When I run "urn:urn-smith:command-line:operation:next-command" with:
      """
      command: check-scenarios
      contract-broken: false
      generated-files-old: true
      implementation-missing: true
      scenarios-missing: false
      waivers-wrong: false
      scenarios-invalid: false
      scenario-fails: false
      part-not-covered: false
      """
    Then the output is "run-first":
      """
      generate-code
      """

  Scenario: Nothing comes before check contract
    When I run "urn:urn-smith:command-line:operation:next-command" with:
      """
      command: check-contract
      contract-broken: true
      generated-files-old: true
      implementation-missing: true
      scenarios-missing: true
      waivers-wrong: true
      scenarios-invalid: true
      scenario-fails: true
      part-not-covered: true
      """
    Then the output is "go-on"

  Scenario: The challenge goes on when nothing is wrong
    When I run "urn:urn-smith:command-line:operation:next-command" with:
      """
      command: challenge-scenarios
      contract-broken: false
      generated-files-old: false
      implementation-missing: false
      scenarios-missing: false
      waivers-wrong: false
      scenarios-invalid: false
      scenario-fails: false
      part-not-covered: false
      """
    Then the output is "go-on"

  Scenario: test scenarios goes on when a part has no scenario
    When I run "urn:urn-smith:command-line:operation:next-command" with:
      """
      command: test-scenarios
      contract-broken: false
      generated-files-old: false
      implementation-missing: false
      scenarios-missing: false
      waivers-wrong: false
      scenarios-invalid: false
      scenario-fails: true
      part-not-covered: true
      """
    Then the output is "go-on"

  Scenario: check coverage goes on with old generated files
    When I run "urn:urn-smith:command-line:operation:next-command" with:
      """
      command: check-coverage
      contract-broken: false
      generated-files-old: true
      implementation-missing: true
      scenarios-missing: false
      waivers-wrong: false
      scenarios-invalid: false
      scenario-fails: false
      part-not-covered: false
      """
    Then the output is "go-on"

  Scenario: test inputs goes on with no scenarios
    When I run "urn:urn-smith:command-line:operation:next-command" with:
      """
      command: test-inputs
      contract-broken: false
      generated-files-old: false
      implementation-missing: false
      scenarios-missing: true
      waivers-wrong: true
      scenarios-invalid: true
      scenario-fails: true
      part-not-covered: true
      """
    Then the output is "go-on"
