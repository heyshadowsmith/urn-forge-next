Feature: needs-earlier-command
  Whether another command must come first.

  Scenario: A broken contract stops each command after check contract
    When I run "urn:urn-smith:command-line:operation:needs-earlier-command" with:
      """
      command: generate-code
      contract-broken: true
      generated-files-old: false
      implementation-missing: false
      scenarios-missing: false
      waivers-wrong: false
      scenarios-invalid: false
      scenario-fails: false
      part-not-covered: false
      """
    Then the output is "result":
      """
      true
      """

  Scenario: check contract needs nothing first
    When I run "urn:urn-smith:command-line:operation:needs-earlier-command" with:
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
    Then the output is "result":
      """
      false
      """

  Scenario: check changes needs only a correct contract
    When I run "urn:urn-smith:command-line:operation:needs-earlier-command" with:
      """
      command: check-changes
      contract-broken: false
      generated-files-old: true
      implementation-missing: true
      scenarios-missing: true
      waivers-wrong: true
      scenarios-invalid: true
      scenario-fails: true
      part-not-covered: true
      """
    Then the output is "result":
      """
      false
      """

  Scenario: generate code writes over old generated files
    When I run "urn:urn-smith:command-line:operation:needs-earlier-command" with:
      """
      command: generate-code
      contract-broken: false
      generated-files-old: true
      implementation-missing: true
      scenarios-missing: true
      waivers-wrong: true
      scenarios-invalid: true
      scenario-fails: true
      part-not-covered: true
      """
    Then the output is "result":
      """
      false
      """

  Scenario: check types needs an implementation
    When I run "urn:urn-smith:command-line:operation:needs-earlier-command" with:
      """
      command: check-types
      contract-broken: false
      generated-files-old: false
      implementation-missing: true
      scenarios-missing: true
      waivers-wrong: true
      scenarios-invalid: true
      scenario-fails: true
      part-not-covered: true
      """
    Then the output is "result":
      """
      true
      """

  Scenario: check types needs no scenarios
    When I run "urn:urn-smith:command-line:operation:needs-earlier-command" with:
      """
      command: check-types
      contract-broken: false
      generated-files-old: false
      implementation-missing: false
      scenarios-missing: true
      waivers-wrong: true
      scenarios-invalid: true
      scenario-fails: true
      part-not-covered: true
      """
    Then the output is "result":
      """
      false
      """
