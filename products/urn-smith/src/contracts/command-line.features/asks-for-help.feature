Feature: asks-for-help
  True when --help is the first word, or the word after build, check or test.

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

  Scenario: --help after build asks for help
    When I run "urn:urn-smith:command-line:operation:asks-for-help" with:
      """
      words:
        - 'build'
        - '--help'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: --help after check asks for help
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

  Scenario: --help after test asks for help
    When I run "urn:urn-smith:command-line:operation:asks-for-help" with:
      """
      words:
        - 'test'
        - '--help'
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

  Scenario: --help after a path does not ask for help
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
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """
