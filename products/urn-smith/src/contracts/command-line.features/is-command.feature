Feature: is-command
  True when the words are a command, with its options before its paths and in the order of the usage.

  Scenario: check contract with what it needs is a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
        - 'contract'
        - 'shop'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: generate code with what it needs is a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'generate'
        - 'code'
        - '--out'
        - 'shop'
        - 'shop'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: generate implementation-stub with what it needs is a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'generate'
        - 'implementation-stub'
        - '--out'
        - 'shop'
        - 'shop'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: generate scenario-stubs with what it needs is a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'generate'
        - 'scenario-stubs'
        - '--out'
        - 'shop'
        - 'shop'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: check scenarios with what it needs is a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
        - 'scenarios'
        - 'shop'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: check coverage with what it needs is a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
        - 'coverage'
        - 'shop'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: check types with what it needs is a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
        - 'types'
        - 'shop'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: check purity with what it needs is a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
        - 'purity'
        - 'shop'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: check waivers with what it needs is a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
        - 'waivers'
        - 'shop'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: test scenarios with what it needs is a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'test'
        - 'scenarios'
        - 'shop'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: test inputs with what it needs is a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'test'
        - 'inputs'
        - 'shop'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: check changes with what it needs is a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
        - 'changes'
        - 'shop'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: challenge scenarios with what it needs is a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'challenge'
        - 'scenarios'
        - 'shop'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: verify with what it needs is a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'verify'
        - 'shop'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A path that starts with ./ can have any name
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
        - 'types'
        - './--shop'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: The old command check is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The old command test is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'test'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The old command build is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'build'
        - '--out'
        - 'shop'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A command with no path is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
        - 'types'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --strict after a path is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
        - 'contract'
        - 'shop'
        - '--strict'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --strict in place of a ref is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'verify'
        - '--base'
        - '--strict'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --base before --strict is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'verify'
        - '--base'
        - 'main'
        - '--strict'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --strict on a command with no warning is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
        - 'types'
        - '--strict'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --strict on a command that writes files is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'generate'
        - 'code'
        - '--strict'
        - '--out'
        - 'shop'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --strict on check changes is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
        - 'changes'
        - '--strict'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --strict on challenge scenarios is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'challenge'
        - 'scenarios'
        - '--strict'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --base on a command that reads no change is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
        - 'contract'
        - '--base'
        - 'main'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --base on a command with no option is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'test'
        - 'scenarios'
        - '--base'
        - 'main'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --base on a command that writes files is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'generate'
        - 'code'
        - '--base'
        - 'main'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --out on a command that writes nothing is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
        - 'contract'
        - '--out'
        - 'shop'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --out on a command with no option is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
        - 'purity'
        - '--out'
        - 'shop'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --out on verify is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'verify'
        - '--out'
        - 'shop'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --out on challenge scenarios is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'challenge'
        - 'scenarios'
        - '--out'
        - 'shop'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An unknown option is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
        - 'types'
        - '--verbose'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: generate code with no --out is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'generate'
        - 'code'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: generate code with an option as its folder is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'generate'
        - 'code'
        - '--out'
        - '--strict'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: generate code with no path is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'generate'
        - 'code'
        - '--out'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --out with no folder is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'generate'
        - 'code'
        - '--out'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An unknown command is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'validate'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: No word is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words: []
      """
    Then the output is "result":
      """
      false
      """
