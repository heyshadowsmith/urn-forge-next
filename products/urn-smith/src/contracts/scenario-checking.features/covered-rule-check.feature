Feature: covered-rule-check
  Checks the rule covered-rule.

  Scenario: A check that gives false covers the rule
    When I run "urn:urn-smith:scenario-checking:operation:covered-rule-check" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:even-check
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules:
            - urn: urn:acme:shop:rule:even
              check: urn:acme:shop:operation:even-check
              definition: urn:acme:shop:definition:amount
          refusals:
            - urn:acme:shop:rule:even
          conditions: []
          checks:
            - urn:acme:shop:operation:even-check
        texts:
          shop.features/even-check.feature:
            - 'Feature: even-check'
            - ''
            - '  Scenario: F'
            - '    When I run "urn:acme:shop:operation:even-check" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      false'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Each output with no scenario is a gap
    When I run "urn:urn-smith:scenario-checking:operation:covered-rule-check" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:price
              input:
                - 'amount: <amount>'
                - 'member: <boolean>'
              outputs:
                - name: cost
                  valued: true
                - name: free
                  valued: false
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts: {}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A rule with no scenario that it refuses is a gap, and the output of its check is not
    When I run "urn:urn-smith:scenario-checking:operation:covered-rule-check" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:even-check
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules:
            - urn: urn:acme:shop:rule:even
              check: urn:acme:shop:operation:even-check
              definition: urn:acme:shop:definition:amount
          refusals:
            - urn:acme:shop:rule:even
          conditions: []
          checks:
            - urn:acme:shop:operation:even-check
        texts: {}
      """
    Then the output is "result":
      """
      false
      """
