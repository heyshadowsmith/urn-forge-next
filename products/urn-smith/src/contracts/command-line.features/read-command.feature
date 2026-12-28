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
      - generate contract-stub
      - check contract
      - generate code
      - generate implementation-stub
      - generate scenario-stubs
      - check scenarios
      - check coverage
      - check types
      - check purity
      - check waivers
      - test scenarios
      - test inputs
      - challenge scenarios
      - verify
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
      - check contract
      - check scenarios
      - check coverage
      - check types
      - check purity
      - check waivers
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
      - check types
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
      - verify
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
        urn-smith test shop
          Must say what to test: scenarios or inputs
          fix: Write one of these after test. To run every check and test, write urn-smith verify shop
          help: urn-smith test --help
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
        urn-smith check contract shop --strict
          Must have its options before the files and folders, and --strict first
          fix: Write urn-smith check contract --strict shop
          usage: urn-smith check contract [--strict] <file or folder>...
          help:  urn-smith check contract --help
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
        urn-smith build --out shop shop
          Must start with generate, check, test, challenge or verify
          fix: Run urn-smith --help to see what each command does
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
        urn-smith generate contract-stub urn:acme:billing
          Must have --out with the folder to write to
          fix: Write urn-smith generate contract-stub --out <contract folder> urn:acme:billing
          usage: urn-smith generate contract-stub --out <contract folder> urn:<namespace>:<domain>
          help:  urn-smith generate contract-stub --help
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
        urn-smith generate contract-stub --strict --out shop urn:acme:billing
          Must have only the options of this command: --out
          fix: Remove --strict
          usage: urn-smith generate contract-stub --out <contract folder> urn:<namespace>:<domain>
          help:  urn-smith generate contract-stub --help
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
        urn-smith generate contract-stub --base main urn:acme:billing
          Must have only the options of this command: --out
          fix: Remove --base
          usage: urn-smith generate contract-stub --out <contract folder> urn:<namespace>:<domain>
          help:  urn-smith generate contract-stub --help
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
        urn-smith generate contract-stub --out shop urn:acme:billing urn:acme:shop
          Must end with one name in the form urn:<namespace>:<domain>, such as urn:acme:billing
          fix: Write urn-smith generate contract-stub --out shop urn:<namespace>:<domain>
          usage: urn-smith generate contract-stub --out <contract folder> urn:<namespace>:<domain>
          help:  urn-smith generate contract-stub --help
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
        urn-smith generate contract-stub --out shop billing
          Must end with one name in the form urn:<namespace>:<domain>, such as urn:acme:billing
          fix: Write urn-smith generate contract-stub --out shop urn:<namespace>:<domain>
          usage: urn-smith generate contract-stub --out <contract folder> urn:<namespace>:<domain>
          help:  urn-smith generate contract-stub --help
      """

  Scenario: No words at all lead to the help
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words: []
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith
          Must start with generate, check, test, challenge or verify
          fix: Run urn-smith --help, which has all that you need to start
      """

  Scenario: A command with a wrong letter gives the right one
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'chek'
        - 'contract'
        - 'shop'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith chek contract shop
          Must start with generate, check, test, challenge or verify
          fix: Write check in place of chek
      """

  Scenario: A second word with a wrong letter gives the right one
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'check'
        - 'contrct'
        - 'shop'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith check contrct shop
          Must say what to check: contract, scenarios, coverage, types, purity or waivers
          fix: Write contract in place of contrct
          help: urn-smith check --help
      """

  Scenario: A first word alone gives what can come after it
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'check'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith check
          Must say what to check: contract, scenarios, coverage, types, purity or waivers
          fix: Write one of these after check. To run every check and test, write urn-smith verify <folder>
          help: urn-smith check --help
      """

  Scenario: An option of another command is not taken
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'check'
        - 'types'
        - '--strict'
        - 'shop'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith check types --strict shop
          Must have no option, because this command takes none
          fix: Remove --strict
          usage: urn-smith check types <file or folder>...
          help:  urn-smith check types --help
      """

  Scenario: An unknown option is not taken
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'verify'
        - '--all'
        - 'shop'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith verify --all shop
          Must have only the options of this command: --strict and --base
          fix: Remove --all
          usage: urn-smith verify [--strict] [--base <ref>] <file or folder>...
          help:  urn-smith verify --help
      """

  Scenario: --help after a folder moves to the right place
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'check'
        - 'contract'
        - 'shop'
        - '--help'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith check contract shop --help
          Must have --help right after the command
          fix: Write urn-smith check contract --help
      """

  Scenario: Two options in the wrong order get their order
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'verify'
        - 'shop'
        - '--base'
        - 'main'
        - '--strict'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith verify shop --base main --strict
          Must have its options before the files and folders, and --strict first
          fix: Write urn-smith verify --strict --base main shop
          usage: urn-smith verify [--strict] [--base <ref>] <file or folder>...
          help:  urn-smith verify --help
      """

  Scenario: generate code without --out gets the folder of the contract
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'generate'
        - 'code'
        - 'shop'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith generate code shop
          Must have --out with the folder to write to
          fix: Write urn-smith generate code --out shop shop
          usage: urn-smith generate code --out <contract folder> <file or folder>...
          help:  urn-smith generate code --help
      """

  Scenario: generate code with --out at the end gets its order
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'generate'
        - 'code'
        - 'shop'
        - '--out'
        - 'out'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith generate code shop --out out
          Must have its options before the files and folders, and --strict first
          fix: Write urn-smith generate code --out out shop
          usage: urn-smith generate code --out <contract folder> <file or folder>...
          help:  urn-smith generate code --help
      """

  Scenario: generate code with nothing after it gives both parts
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'generate'
        - 'code'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith generate code
          Must have --out with the folder to write to
          fix: Write urn-smith generate code --out <contract folder> <file or folder>
          usage: urn-smith generate code --out <contract folder> <file or folder>...
          help:  urn-smith generate code --help
      """

  Scenario: --out with no folder after it says so
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'generate'
        - 'code'
        - '--out'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith generate code --out
          Must have a folder after --out
          fix: Write urn-smith generate code --out <contract folder> <file or folder>...
          usage: urn-smith generate code --out <contract folder> <file or folder>...
          help:  urn-smith generate code --help
      """

  Scenario: --out before another option says so
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'generate'
        - 'code'
        - '--out'
        - '--strict'
        - 'shop'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith generate code --out --strict shop
          Must have a folder after --out
          fix: Write urn-smith generate code --out <contract folder> <file or folder>...
          usage: urn-smith generate code --out <contract folder> <file or folder>...
          help:  urn-smith generate code --help
      """

  Scenario: --base with no ref after it says so
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'challenge'
        - 'scenarios'
        - '--base'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith challenge scenarios --base
          Must have a Git ref after --base
          fix: Write urn-smith challenge scenarios [--base <ref>] <file or folder>...
          usage: urn-smith challenge scenarios [--base <ref>] <file or folder>...
          help:  urn-smith challenge scenarios --help
      """

  Scenario: verify with nothing after it asks for a file or a folder
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'verify'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith verify
          Must end with a file or a folder
          fix: Write urn-smith verify <file or folder>
          usage: urn-smith verify [--strict] [--base <ref>] <file or folder>...
          help:  urn-smith verify --help
      """

  Scenario: check types with nothing after it asks for a file or a folder
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'check'
        - 'types'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith check types
          Must end with a file or a folder
          fix: Write urn-smith check types <file or folder>
          usage: urn-smith check types <file or folder>...
          help:  urn-smith check types --help
      """

  Scenario: generate contract-stub with only a name in a wrong form gives the form
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'generate'
        - 'contract-stub'
        - 'billing'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith generate contract-stub billing
          Must end with one name in the form urn:<namespace>:<domain>, such as urn:acme:billing
          fix: Write urn-smith generate contract-stub --out <contract folder> urn:<namespace>:<domain>
          usage: urn-smith generate contract-stub --out <contract folder> urn:<namespace>:<domain>
          help:  urn-smith generate contract-stub --help
      """

  Scenario: generate contract-stub with nothing after it gives the form
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'generate'
        - 'contract-stub'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith generate contract-stub
          Must end with one name in the form urn:<namespace>:<domain>, such as urn:acme:billing
          fix: Write urn-smith generate contract-stub --out <contract folder> urn:<namespace>:<domain>
          usage: urn-smith generate contract-stub --out <contract folder> urn:<namespace>:<domain>
          help:  urn-smith generate contract-stub --help
      """

  Scenario: generate contract-stub with --out at the end gets its order
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'generate'
        - 'contract-stub'
        - 'urn:acme:billing'
        - '--out'
        - 'shop'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith generate contract-stub urn:acme:billing --out shop
          Must have its options before the files and folders, and --strict first
          fix: Write urn-smith generate contract-stub --out shop urn:acme:billing
          usage: urn-smith generate contract-stub --out <contract folder> urn:<namespace>:<domain>
          help:  urn-smith generate contract-stub --help
      """

  Scenario: challenge alone gives the one word that can come after it
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'challenge'
        - 'shop'
      """
    Then the output is "wrong-usage":
      """
      |
        urn-smith challenge shop
          Must say what to challenge: scenarios
          fix: Write one of these after challenge. To run every check and test, write urn-smith verify shop
          help: urn-smith challenge --help
      """
