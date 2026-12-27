Feature: asks-for-help
  True when --help is the first word, or comes right after a command or the first word of one.

  Scenario: Only --help asks for help
    When I run "urn:urn-smith:command-line:operation:asks-for-help" with:
      """
      words:
        - '--help'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: --help after the first word of a command asks for help
    When I run "urn:urn-smith:command-line:operation:asks-for-help" with:
      """
      words:
        - 'check'
        - '--help'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: --help after a whole command asks for help
    When I run "urn:urn-smith:command-line:operation:asks-for-help" with:
      """
      words:
        - 'check'
        - 'types'
        - '--help'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: --help after verify asks for help
    When I run "urn:urn-smith:command-line:operation:asks-for-help" with:
      """
      words:
        - 'verify'
        - '--help'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A path after --help changes nothing
    When I run "urn:urn-smith:command-line:operation:asks-for-help" with:
      """
      words:
        - 'test'
        - 'scenarios'
        - '--help'
        - 'shop'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: --help after an unknown command does not ask for help
    When I run "urn:urn-smith:command-line:operation:asks-for-help" with:
      """
      words:
        - 'run'
        - '--help'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --help after an unknown second word does not ask for help
    When I run "urn:urn-smith:command-line:operation:asks-for-help" with:
      """
      words:
        - 'check'
        - 'shop'
        - '--help'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --help after a path does not ask for help
    When I run "urn:urn-smith:command-line:operation:asks-for-help" with:
      """
      words:
        - 'check'
        - 'types'
        - 'shop'
        - '--help'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: No word does not ask for help
    When I run "urn:urn-smith:command-line:operation:asks-for-help" with:
      """
      words: []
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A command does not ask for help
    When I run "urn:urn-smith:command-line:operation:asks-for-help" with:
      """
      words:
        - 'check'
        - 'types'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """
