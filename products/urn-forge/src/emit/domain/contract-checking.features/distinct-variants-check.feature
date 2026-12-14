Feature: distinct-variants-check
  True when no file of the set breaks the rule distinct-variants.

  Scenario: A union with no tag of two strings breaks distinct-variants
    When I run "urn:urn-forge:contract-checking:operation:distinct-variants-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions:
            code:
              description: The code of the scenario
              intent: Gives the scenario a code
              type-parameters: none
              type: union
              variants:
                short: string
                long: string
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A union with no tag of a string and a decimal keeps distinct-variants
    When I run "urn:urn-forge:contract-checking:operation:distinct-variants-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions:
            code:
              description: The code of the scenario
              intent: Gives the scenario a code
              type-parameters: none
              type: union
              variants:
                short: string
                long: decimal
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
