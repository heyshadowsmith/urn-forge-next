Feature: read-command
  What the words ask for.

  Scenario: check reads its files and folders
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'check'
        - 'shop.contract.yaml'
        - 'people'
      """
    Then the output is "command":
      """
      kind: check
      strict: false
      paths:
        - shop.contract.yaml
        - people
      """

  Scenario: check reads --strict before its paths
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'check'
        - '--strict'
        - 'shop'
      """
    Then the output is "command":
      """
      kind: check
      strict: true
      paths:
        - shop
      """

  Scenario: test has HEAD as its base
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'test'
        - 'shop'
      """
    Then the output is "command":
      """
      kind: test
      strict: false
      base: HEAD
      paths:
        - shop
      """

  Scenario: test reads --strict, then --base and its ref
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'test'
        - '--strict'
        - '--base'
        - 'origin/main'
        - 'shop'
      """
    Then the output is "command":
      """
      kind: test
      strict: true
      base: origin/main
      paths:
        - shop
      """

  Scenario: build reads --out and its folder
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'build'
        - '--out'
        - 'generated'
        - 'shop'
      """
    Then the output is "command":
      """
      kind: build
      strict: false
      out: generated
      paths:
        - shop
      """

  Scenario: build reads --strict before --out
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'build'
        - '--strict'
        - '--out'
        - 'generated'
        - 'shop'
        - 'people'
      """
    Then the output is "command":
      """
      kind: build
      strict: true
      out: generated
      paths:
        - shop
        - people
      """

  Scenario: --help gives the usage
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - '--help'
      """
    Then the output is "help":
      """
      |
        usage: urn-smith build [--strict] --out <contract folder> <file or folder>...
               urn-smith check [--strict] <file or folder>...
               urn-smith test [--strict] [--base <ref>] <file or folder>...
               urn-smith [build | check | test] --help
      """

  Scenario: --strict after a path gives the usage
    When I run "urn:urn-smith:command-line:operation:read-command" with:
      """
      words:
        - 'check'
        - 'shop'
        - '--strict'
      """
    Then the output is "wrong-usage":
      """
      |
        usage: urn-smith build [--strict] --out <contract folder> <file or folder>...
               urn-smith check [--strict] <file or folder>...
               urn-smith test [--strict] [--base <ref>] <file or folder>...
               urn-smith [build | check | test] --help
      """
