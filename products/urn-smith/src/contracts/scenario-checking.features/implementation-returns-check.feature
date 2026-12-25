Feature: implementation-returns-check
  Checks the rule implementation-returns.

  Scenario: A run with nothing to report has no problem
    When I run "urn:urn-smith:scenario-checking:operation:implementation-returns-check" with:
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
    When I run "urn:urn-smith:scenario-checking:operation:implementation-returns-check" with:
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

  Scenario: An implementation that does not load
    When I run "urn:urn-smith:scenario-checking:operation:implementation-returns-check" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads:
            - path: shop/shop.implementation.ts
              present: true
              written: true
              cause: x is not defined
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
      false
      """
