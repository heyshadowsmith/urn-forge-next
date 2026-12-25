Feature: step-value-fits-type-check
  Checks the rule step-value-fits-type.

  Scenario: A run with nothing to report has no problem
    When I run "urn:urn-smith:scenario-checking:operation:step-value-fits-type-check" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A change that all scenarios pass with is a problem
    When I run "urn:urn-smith:scenario-checking:operation:step-value-fits-type-check" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants:
            - path: shop/shop.implementation.ts
              shown: shop/shop.implementation.ts
              line: 7
              function: half
              from: '0'
              to: '1'
              occurrence: 1
              survived: true
            - path: shop/shop.implementation.ts
              shown: shop/shop.implementation.ts
              line: 9
              function: half
              from: a < b
              to: a <= b
              occurrence: 2
              survived: true
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A doc string that is not YAML
    When I run "urn:urn-smith:scenario-checking:operation:step-value-fits-type-check" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios:
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: '4'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
              fault: Map keys must be unique
            expected:
              numbers: []
              issues: []
              unwritten: false
          - path: shop.features/price.feature
            scenario:
              title: Two items
              line: 3
              when:
                kind: run
                line: 4
                operation: urn:acme:shop:operation:price
                input: 'amount: 2'
              then:
                line: 8
                kind: output
                output: cost
                expected: 'a: 1'
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            given:
              numbers: []
              issues: []
              unwritten: false
            expected:
              numbers: []
              issues: []
              unwritten: false
              fault: Map keys must be unique
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      false
      """
