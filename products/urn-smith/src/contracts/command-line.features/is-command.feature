Feature: is-command
  True when the words are a command, with its options before its paths and in the order of the usage.

  Scenario: check with a path is a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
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
        - './--shop'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: check with no path is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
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
        - 'shop'
        - '--strict'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --strict before --base in place of a ref is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'test'
        - '--base'
        - '--strict'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An option that check does not have is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'check'
        - '--base'
        - 'main'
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
        - '--verbose'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: build with no --out is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'build'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: build with an option as its folder is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'build'
        - '--out'
        - '--strict'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: build with no path is not a command
    When I run "urn:urn-smith:command-line:operation:is-command" with:
      """
      words:
        - 'build'
        - '--out'
        - 'generated'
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
