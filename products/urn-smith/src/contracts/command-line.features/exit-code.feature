Feature: exit-code
  The number that a command ends with.

  Scenario: Words that are not a command end with 2
    When I run "urn:urn-smith:command-line:operation:exit-code" with:
      """
      understood: false
      strict: false
      errors: false
      warnings: false
      """
    Then the output is "result":
      """
      2
      """

  Scenario: A command that finds nothing ends with 0
    When I run "urn:urn-smith:command-line:operation:exit-code" with:
      """
      understood: true
      strict: false
      errors: false
      warnings: false
      """
    Then the output is "result":
      """
      0
      """

  Scenario: --strict changes nothing when there is no problem
    When I run "urn:urn-smith:command-line:operation:exit-code" with:
      """
      understood: true
      strict: true
      errors: false
      warnings: false
      """
    Then the output is "result":
      """
      0
      """

  Scenario: An error ends with 1
    When I run "urn:urn-smith:command-line:operation:exit-code" with:
      """
      understood: true
      strict: false
      errors: true
      warnings: false
      """
    Then the output is "result":
      """
      1
      """

  Scenario: A warning ends with 0
    When I run "urn:urn-smith:command-line:operation:exit-code" with:
      """
      understood: true
      strict: false
      errors: false
      warnings: true
      """
    Then the output is "result":
      """
      0
      """

  Scenario: A warning with --strict ends with 1
    When I run "urn:urn-smith:command-line:operation:exit-code" with:
      """
      understood: true
      strict: true
      errors: false
      warnings: true
      """
    Then the output is "result":
      """
      1
      """
