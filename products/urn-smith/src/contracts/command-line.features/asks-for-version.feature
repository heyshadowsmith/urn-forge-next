Feature: asks-for-version
  True when --version is the only word.

  Scenario: Only --version asks for the version
    When I run "urn:urn-smith:command-line:operation:asks-for-version" with:
      """
      words:
        - '--version'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: --version after a command does not ask for the version
    When I run "urn:urn-smith:command-line:operation:asks-for-version" with:
      """
      words:
        - 'verify'
        - '--version'
      """
    Then the output is "result":
      """
      false
      """

  Scenario: --version before another word does not ask for the version
    When I run "urn:urn-smith:command-line:operation:asks-for-version" with:
      """
      words:
        - '--version'
        - 'shop'
      """
    Then the output is "result":
      """
      false
      """
