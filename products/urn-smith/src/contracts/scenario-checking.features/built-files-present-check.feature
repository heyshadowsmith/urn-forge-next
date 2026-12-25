Feature: built-files-present-check
  Checks the rule built-files-present.

  Scenario: A run with nothing to report has no problem
    When I run "urn:urn-smith:scenario-checking:operation:built-files-present-check" with:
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
    When I run "urn:urn-smith:scenario-checking:operation:built-files-present-check" with:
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

  Scenario: The first file that is not there gives the command that writes it
    When I run "urn:urn-smith:scenario-checking:operation:built-files-present-check" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built:
            - path: shop/shop.generated.ts
              present: true
            - path: shop/runtime.ts
              present: false
            - path: shop/core.generated.ts
              present: false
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
      false
      """
