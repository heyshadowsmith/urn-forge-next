Feature: read-command
  What the words ask for, with the options and the paths of the command.

  Scenario: generate contract-stub reads its folder and the URN of the new contract
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'generate'
        - 'contract-stub'
        - '--out'
        - 'shop'
        - 'urn:acme:billing'
      """
    Then the output is "command":
      """
      kind: generate-contract-stub
      out: shop
      namespace: acme
      domain: billing
      """

  Scenario: check types reads its paths
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'check'
        - 'types'
        - 'shop.contract.yaml'
        - 'people'
      """
    Then the output is "command":
      """
      kind: check-types
      paths:
        - shop.contract.yaml
        - people
      """

  Scenario: check scenarios reads its path
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'check'
        - 'scenarios'
        - 'shop'
      """
    Then the output is "command":
      """
      kind: check-scenarios
      paths:
        - shop
      """

  Scenario: check coverage reads its path
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'check'
        - 'coverage'
        - 'shop'
      """
    Then the output is "command":
      """
      kind: check-coverage
      paths:
        - shop
      """

  Scenario: check purity reads its path
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'check'
        - 'purity'
        - 'shop'
      """
    Then the output is "command":
      """
      kind: check-purity
      paths:
        - shop
      """

  Scenario: check waivers reads its path
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'check'
        - 'waivers'
        - 'shop'
      """
    Then the output is "command":
      """
      kind: check-waivers
      paths:
        - shop
      """

  Scenario: test scenarios reads its path
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'test'
        - 'scenarios'
        - 'shop'
      """
    Then the output is "command":
      """
      kind: test-scenarios
      paths:
        - shop
      """

  Scenario: check contract reads --strict before its paths
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'check'
        - 'contract'
        - '--strict'
        - 'shop'
      """
    Then the output is "command":
      """
      kind: check-contract
      strict: true
      paths:
        - shop
      """

  Scenario: check contract is not strict without the option
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'check'
        - 'contract'
        - 'shop'
      """
    Then the output is "command":
      """
      kind: check-contract
      strict: false
      paths:
        - shop
      """

  Scenario: test inputs reads --strict before its paths
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'test'
        - 'inputs'
        - '--strict'
        - 'shop'
      """
    Then the output is "command":
      """
      kind: test-inputs
      strict: true
      paths:
        - shop
      """

  Scenario: generate code reads --out and its folder
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'generate'
        - 'code'
        - '--out'
        - 'generated'
        - 'shop'
        - 'people'
      """
    Then the output is "command":
      """
      kind: generate-code
      out: generated
      paths:
        - shop
        - people
      """

  Scenario: generate implementation-stub reads --out and its folder
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'generate'
        - 'implementation-stub'
        - '--out'
        - 'generated'
        - 'shop'
        - 'people'
      """
    Then the output is "command":
      """
      kind: generate-implementation-stub
      out: generated
      paths:
        - shop
        - people
      """

  Scenario: generate scenario-stubs reads --out and its folder
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'generate'
        - 'scenario-stubs'
        - '--out'
        - 'generated'
        - 'shop'
        - 'people'
      """
    Then the output is "command":
      """
      kind: generate-scenario-stubs
      out: generated
      paths:
        - shop
        - people
      """

  Scenario: challenge scenarios has HEAD as its base
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'challenge'
        - 'scenarios'
        - 'shop'
      """
    Then the output is "command":
      """
      kind: challenge-scenarios
      base: HEAD
      paths:
        - shop
      """

  Scenario: challenge scenarios reads --base and its ref
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'challenge'
        - 'scenarios'
        - '--base'
        - 'origin/main'
        - 'shop'
      """
    Then the output is "command":
      """
      kind: challenge-scenarios
      base: origin/main
      paths:
        - shop
      """

  Scenario: verify has HEAD as its base
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'verify'
        - 'shop'
      """
    Then the output is "command":
      """
      kind: verify
      strict: false
      base: HEAD
      paths:
        - shop
      """

  Scenario: verify reads --strict, then --base and its ref
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'verify'
        - '--strict'
        - '--base'
        - 'origin/main'
        - 'shop'
      """
    Then the output is "command":
      """
      kind: verify
      strict: true
      base: origin/main
      paths:
        - shop
      """

  Scenario: --help gives the usage of each command
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - '--help'
      """
    Then the output is "help":
      """
      |
        usage: urn-smith generate contract-stub --out <contract folder> urn:<namespace>:<domain>
               urn-smith check contract [--strict] <file or folder>...
               urn-smith generate code --out <contract folder> <file or folder>...
               urn-smith generate implementation-stub --out <contract folder> <file or folder>...
               urn-smith generate scenario-stubs --out <contract folder> <file or folder>...
               urn-smith check scenarios <file or folder>...
               urn-smith check coverage <file or folder>...
               urn-smith check types <file or folder>...
               urn-smith check purity <file or folder>...
               urn-smith check waivers <file or folder>...
               urn-smith test scenarios <file or folder>...
               urn-smith test inputs [--strict] <file or folder>...
               urn-smith challenge scenarios [--base <ref>] <file or folder>...
               urn-smith verify [--strict] [--base <ref>] <file or folder>...
               urn-smith [<command>] --help
      """

  Scenario: check --help gives the usage of the six checks
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'check'
        - '--help'
      """
    Then the output is "help":
      """
      |
        usage: urn-smith check contract [--strict] <file or folder>...
               urn-smith check scenarios <file or folder>...
               urn-smith check coverage <file or folder>...
               urn-smith check types <file or folder>...
               urn-smith check purity <file or folder>...
               urn-smith check waivers <file or folder>...
      """

  Scenario: check types --help gives the usage of that command
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'check'
        - 'types'
        - '--help'
      """
    Then the output is "help":
      """
      |
        usage: urn-smith check types <file or folder>...
      """

  Scenario: verify --help gives the usage of verify
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'verify'
        - '--help'
      """
    Then the output is "help":
      """
      |
        usage: urn-smith verify [--strict] [--base <ref>] <file or folder>...
      """

  Scenario: A command with no second word gives the usage of the commands that start with it
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'test'
        - 'shop'
      """
    Then the output is "wrong-usage":
      """
      |
        usage: urn-smith test scenarios <file or folder>...
               urn-smith test inputs [--strict] <file or folder>...
      """

  Scenario: --strict after a path gives the usage of the command
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'check'
        - 'contract'
        - 'shop'
        - '--strict'
      """
    Then the output is "wrong-usage":
      """
      |
        usage: urn-smith check contract [--strict] <file or folder>...
      """

  Scenario: An unknown command gives the usage of each command
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'build'
        - '--out'
        - 'shop'
        - 'shop'
      """
    Then the output is "wrong-usage":
      """
      |
        usage: urn-smith generate contract-stub --out <contract folder> urn:<namespace>:<domain>
               urn-smith check contract [--strict] <file or folder>...
               urn-smith generate code --out <contract folder> <file or folder>...
               urn-smith generate implementation-stub --out <contract folder> <file or folder>...
               urn-smith generate scenario-stubs --out <contract folder> <file or folder>...
               urn-smith check scenarios <file or folder>...
               urn-smith check coverage <file or folder>...
               urn-smith check types <file or folder>...
               urn-smith check purity <file or folder>...
               urn-smith check waivers <file or folder>...
               urn-smith test scenarios <file or folder>...
               urn-smith test inputs [--strict] <file or folder>...
               urn-smith challenge scenarios [--base <ref>] <file or folder>...
               urn-smith verify [--strict] [--base <ref>] <file or folder>...
               urn-smith [<command>] --help
      """

  Scenario: generate contract-stub without a folder gives its usage
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'generate'
        - 'contract-stub'
        - 'urn:acme:billing'
      """
    Then the output is "wrong-usage":
      """
      |
        usage: urn-smith generate contract-stub --out <contract folder> urn:<namespace>:<domain>
      """

  Scenario: generate contract-stub with --strict gives its usage
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'generate'
        - 'contract-stub'
        - '--strict'
        - '--out'
        - 'shop'
        - 'urn:acme:billing'
      """
    Then the output is "wrong-usage":
      """
      |
        usage: urn-smith generate contract-stub --out <contract folder> urn:<namespace>:<domain>
      """

  Scenario: generate contract-stub with a base gives its usage
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'generate'
        - 'contract-stub'
        - '--base'
        - 'main'
        - 'urn:acme:billing'
      """
    Then the output is "wrong-usage":
      """
      |
        usage: urn-smith generate contract-stub --out <contract folder> urn:<namespace>:<domain>
      """

  Scenario: generate contract-stub with two names gives its usage
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'generate'
        - 'contract-stub'
        - '--out'
        - 'shop'
        - 'urn:acme:billing'
        - 'urn:acme:shop'
      """
    Then the output is "wrong-usage":
      """
      |
        usage: urn-smith generate contract-stub --out <contract folder> urn:<namespace>:<domain>
      """

  Scenario: generate contract-stub with a plain word gives its usage
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'generate'
        - 'contract-stub'
        - '--out'
        - 'shop'
        - 'billing'
      """
    Then the output is "wrong-usage":
      """
      |
        usage: urn-smith generate contract-stub --out <contract folder> urn:<namespace>:<domain>
      """
