Feature: covered-condition-check
  Checks the rule covered-condition.

  Scenario: A condition with both answers has no gap
    When I run "urn:urn-smith:scenario-checking:operation:covered-condition-check" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:is-member
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions:
            - urn:acme:shop:operation:is-member
          checks:
            - urn:acme:shop:operation:is-member
        texts:
          shop.features/is-member.feature:
            - 'Feature: is-member'
            - ''
            - '  Scenario: Gives false'
            - '    When I run "urn:acme:shop:operation:is-member" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      false'
            - '      """'
            - ''
            - '  Scenario: Gives true'
            - '    When I run "urn:acme:shop:operation:is-member" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      true'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Each output with no scenario is a gap
    When I run "urn:urn-smith:scenario-checking:operation:covered-condition-check" with:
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

  Scenario: A condition with only true needs a scenario that gives false
    When I run "urn:urn-smith:scenario-checking:operation:covered-condition-check" with:
      """
      value:
        facts:
          contract: shop.contract.yaml
          operations:
            - urn: urn:acme:shop:operation:is-member
              input:
                - 'n: <count>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions:
            - urn:acme:shop:definition:amount
          rules: []
          refusals: []
          conditions:
            - urn:acme:shop:operation:is-member
          checks:
            - urn:acme:shop:operation:is-member
        texts:
          shop.features/is-member.feature:
            - 'Feature: is-member'
            - ''
            - '  Scenario: Gives true'
            - '    When I run "urn:acme:shop:operation:is-member" with:'
            - '      """'
            - '      n: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      true'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      false
      """
