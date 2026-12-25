Feature: same-output-check
  Checks the rule same-output.

  Scenario: A run with nothing to report has no problem
    When I run "urn:urn-smith:scenario-checking:operation:same-output-check" with:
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
    When I run "urn:urn-smith:scenario-checking:operation:same-output-check" with:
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

  Scenario: A generated input with two different outputs
    When I run "urn:urn-smith:scenario-checking:operation:same-output-check" with:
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
        properties:
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            in-time: true
            own: 0
            refused: 0
            made: 0
            inputs:
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: gave
                    result: '4'
                  second:
                    kind: gave
                    result: '5'
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
          - place: shop/shop.contract.yaml#/operations/price
            operation:
              urn: urn:acme:shop:operation:price
              outputs:
                - name: cost
                  valued: true
              conditions: []
              checks: []
            in-time: true
            own: 0
            refused: 0
            made: 0
            inputs:
              - text: '{ amount: 2 }'
                fits: true
                calls:
                  first:
                    kind: threw
                    message: is not written yet
                    issues: []
                    refused: false
                    unwritten: true
                  second:
                    kind: gave
                    result: '5'
                kept:
                  numbers: []
                  issues: []
                  unwritten: false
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
