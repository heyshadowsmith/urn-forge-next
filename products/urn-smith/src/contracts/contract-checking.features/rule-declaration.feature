Feature: rule-declaration
  A rule: its fields, its name and the places it applies to.

  Scenario: A rule with no description is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-declaration" with:
      """
      intent: Keeps each invoice honest
      applies-to:
        - object
      check: urn:acme:checks:operation:total-check
      failure-message: Must total {lines}
      fix: Add up the lines again
      severity: error
      """
    Then the value is refused by "urn:urn-smith:core:rule:required-properties"

  Scenario: A rule with no intent is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-declaration" with:
      """
      description: The total is the sum of the lines
      applies-to:
        - object
      check: urn:acme:checks:operation:total-check
      failure-message: Must total {lines}
      fix: Add up the lines again
      severity: error
      """
    Then the value is refused by "urn:urn-smith:core:rule:required-properties"

  Scenario: A rule with no applies-to is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-declaration" with:
      """
      description: The total is the sum of the lines
      intent: Keeps each invoice honest
      check: urn:acme:checks:operation:total-check
      failure-message: Must total {lines}
      fix: Add up the lines again
      severity: error
      """
    Then the value is refused by "urn:urn-smith:core:rule:required-properties"

  Scenario: A rule with no check is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-declaration" with:
      """
      description: The total is the sum of the lines
      intent: Keeps each invoice honest
      applies-to:
        - object
      failure-message: Must total {lines}
      fix: Add up the lines again
      severity: error
      """
    Then the value is refused by "urn:urn-smith:core:rule:required-properties"

  Scenario: A rule with no failure-message is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-declaration" with:
      """
      description: The total is the sum of the lines
      intent: Keeps each invoice honest
      applies-to:
        - object
      check: urn:acme:checks:operation:total-check
      fix: Add up the lines again
      severity: error
      """
    Then the value is refused by "urn:urn-smith:core:rule:required-properties"

  Scenario: A rule with no fix is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-declaration" with:
      """
      description: The total is the sum of the lines
      intent: Keeps each invoice honest
      applies-to:
        - object
      check: urn:acme:checks:operation:total-check
      failure-message: Must total {lines}
      severity: error
      """
    Then the value is refused by "urn:urn-smith:core:rule:required-properties"

  Scenario: A rule with no severity is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-declaration" with:
      """
      description: The total is the sum of the lines
      intent: Keeps each invoice honest
      applies-to:
        - object
      check: urn:acme:checks:operation:total-check
      failure-message: Must total {lines}
      fix: Add up the lines again
      """
    Then the value is refused by "urn:urn-smith:core:rule:required-properties"

  Scenario: A rule name is not reserved
    When I check a "urn:urn-smith:contract-checking:definition:rule-declarations" with:
      """
      always:
        description: The total is the sum of the lines
        intent: Keeps each invoice honest
        applies-to:
          - object
        check: urn:acme:checks:operation:total-check
        failure-message: Must total {lines}
        fix: Add up the lines again
        severity: error
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:not-reserved"

  Scenario: A rule name with a capital letter is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-declarations" with:
      """
      Total:
        description: The total is the sum of the lines
        intent: Keeps each invoice honest
        applies-to:
          - object
        check: urn:acme:checks:operation:total-check
        failure-message: Must total {lines}
        fix: Add up the lines again
        severity: error
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A place listed twice is refused
    When I check a "urn:urn-smith:contract-checking:definition:places" with:
      """
      - string
      - string
      """
    Then the value is refused by "urn:urn-smith:core:rule:distinct-items"

  Scenario: An unknown place is refused
    When I check a "urn:urn-smith:contract-checking:definition:places" with:
      """
      - text
      """
    Then the value is refused by "urn:urn-smith:core:rule:one-of-choices"

  Scenario: A check that is not a URN is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-declaration" with:
      """
      description: The total is the sum of the lines
      intent: Keeps each invoice honest
      applies-to:
        - object
      failure-message: Must total {lines}
      fix: Add up the lines again
      severity: error
      check: total-check
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A failure message of only spaces is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-declaration" with:
      """
      description: The total is the sum of the lines
      intent: Keeps each invoice honest
      applies-to:
        - object
      check: urn:acme:checks:operation:total-check
      fix: Add up the lines again
      severity: error
      failure-message: '  '
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A fix of two lines is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-declaration" with:
      """
      description: The total is the sum of the lines
      intent: Keeps each invoice honest
      applies-to:
        - object
      check: urn:acme:checks:operation:total-check
      failure-message: Must total {lines}
      severity: error
      fix: |-
        one
        two
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A severity other than error or warning is refused
    When I check a "urn:urn-smith:contract-checking:definition:severity" with:
      """
      info
      """
    Then the value is refused by "urn:urn-smith:core:rule:one-of-choices"
