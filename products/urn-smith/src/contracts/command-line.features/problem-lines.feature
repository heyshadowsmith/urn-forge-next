Feature: problem-lines
  The lines of a problem.

  Scenario: A problem with only a message and a fix has three lines
    When I run "urn:urn-smith:command-line:operation:problem-lines" with:
      """
      place: shop.contract.yaml:13#/definitions/order
      severity: warning
      rule: urn:urn-smith:contract-checking:rule:known-part
      message: Must be a part that exists
      fix: Run urn-smith generate code
      """
    Then the output is "result":
      """
      - 'shop.contract.yaml:13#/definitions/order warning: breaks urn:urn-smith:contract-checking:rule:known-part'
      - '  Must be a part that exists'
      - '  fix: Run urn-smith generate code'
      """

  Scenario: Each label comes in its order
    When I run "urn:urn-smith:command-line:operation:problem-lines" with:
      """
      place: shop.contract.yaml:13#/definitions/order/type
      severity: error
      rule: urn:urn-smith:contract-checking:rule:known-part
      message: Must be a type that exists
      found: strin
      allowed: string, decimal
      nearest: string
      fix: Run the command again
      """
    Then the output is "result":
      """
      - 'shop.contract.yaml:13#/definitions/order/type error: breaks urn:urn-smith:contract-checking:rule:known-part'
      - '  Must be a type that exists'
      - '  found: strin'
      - '  allowed: string, decimal'
      - '  nearest: string'
      - '  fix: Run the command again'
      """
