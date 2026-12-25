Feature: known-step-check
  Checks the rule known-step.

  Scenario: Feature files that cover each output have no problem
    When I run "urn:urn-smith:scenario-checking:operation:known-step-check" with:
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
    When I run "urn:urn-smith:scenario-checking:operation:known-step-check" with:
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

  Scenario: A line with no known form gets the nearest step
    When I run "urn:urn-smith:scenario-checking:operation:known-step-check" with:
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
            - '  Scenario: Wrong step'
            - '    When I runs "urn:acme:shop:operation:price" with:'
            - ''
      """
    Then the output is "result":
      """
      false
      """
