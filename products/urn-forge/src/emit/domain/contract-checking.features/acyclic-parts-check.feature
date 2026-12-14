Feature: acyclic-parts-check
  True when no file of the set breaks the rule acyclic-parts.

  Scenario: Two definitions that name each other breaks acyclic-parts
    When I run "urn:urn-forge:contract-checking:operation:acyclic-parts-check" with:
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
            a:
              description: The a of the scenario
              intent: Gives the scenario a a
              type-parameters: none
              type: urn:acme:billing:definition:b
              rules: none
            b:
              description: The b of the scenario
              intent: Gives the scenario a b
              type-parameters: none
              type: urn:acme:billing:definition:a
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Two definitions in a chain that ends keeps acyclic-parts
    When I run "urn:urn-forge:contract-checking:operation:acyclic-parts-check" with:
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
            a:
              description: The a of the scenario
              intent: Gives the scenario a a
              type-parameters: none
              type: urn:acme:billing:definition:b
              rules: none
            b:
              description: The b of the scenario
              intent: Gives the scenario a b
              type-parameters: none
              type: string
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
