Feature: tagged-variants-check
  True when no file of the set breaks the rule tagged-variants.

  Scenario: A variant that has the tag as a property breaks tagged-variants
    When I run "urn:urn-forge:contract-checking:operation:tagged-variants-check" with:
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
          uses:
            urn:urn-forge:core: 0.1.0
          definitions:
            card:
              description: The card of the scenario
              intent: Gives the scenario a card
              type-parameters: none
              type: object
              properties:
                kind: string
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - kind
            payment:
              description: The payment of the scenario
              intent: Gives the scenario a payment
              type-parameters: none
              type: union
              tag: kind
              variants:
                card: urn:acme:billing:definition:card
                cash: urn:acme:billing:definition:card
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Variants that do not have the tag keeps tagged-variants
    When I run "urn:urn-forge:contract-checking:operation:tagged-variants-check" with:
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
          uses:
            urn:urn-forge:core: 0.1.0
          definitions:
            card:
              description: The card of the scenario
              intent: Gives the scenario a card
              type-parameters: none
              type: object
              properties:
                number: string
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - number
            payment:
              description: The payment of the scenario
              intent: Gives the scenario a payment
              type-parameters: none
              type: union
              tag: kind
              variants:
                card: urn:acme:billing:definition:card
                cash: urn:acme:billing:definition:card
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
