Feature: plain-number-check
  Checks the rule plain-number.

  Scenario: Feature files that cover each output have no problem
    When I run "urn:urn-smith:scenario-checking:operation:plain-number-check" with:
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
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Each output with no scenario is a gap
    When I run "urn:urn-smith:scenario-checking:operation:plain-number-check" with:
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

  Scenario: A number with an exponent is not plain, in an input, a value and an output
    When I run "urn:urn-smith:scenario-checking:operation:plain-number-check" with:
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
          refusals:
            - urn:acme:shop:rule:even
          conditions: []
          checks: []
        texts:
          shop.features/price.feature:
            - 'Feature: price'
            - ''
            - '  Scenario: Two items cost 4'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      4'
            - '      """'
            - ''
            - '  Scenario: No item is free'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 0'
            - '      """'
            - '    Then the output is "free"'
            - ''
            - '  Scenario: In'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 1e3'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      2.50'
            - '      """'
            - ''
            - '  Scenario: Val'
            - '    When I check a "urn:acme:shop:definition:amount" with:'
            - '      """'
            - '      0x1F'
            - '      """'
            - '    Then the value is refused by "urn:acme:shop:rule:even"'
            - ''
            - '  Scenario: Out'
            - '    When I run "urn:acme:shop:operation:price" with:'
            - '      """'
            - '      amount: 2'
            - '      """'
            - '    Then the output is "cost":'
            - '      """'
            - '      - 1'
            - '      - .5'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      false
      """
