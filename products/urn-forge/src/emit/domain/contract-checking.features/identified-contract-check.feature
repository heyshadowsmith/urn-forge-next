Feature: identified-contract-check
  True when no file of the set breaks the rule identified-contract.

  Scenario: A definition that identifies a contract with no identifier breaks identified-contract
    When I run "urn:urn-forge:contract-checking:operation:identified-contract-check" with:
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
            urn:acme:catalog: 1.0.0
          definitions:
            line:
              description: The line of the scenario
              intent: Gives the scenario a line
              type-parameters: none
              type: urn:acme:catalog:definition:sku
              rules: none
            code:
              description: The code of the scenario
              intent: Gives the scenario a code
              type-parameters: none
              type: string
              identifies: urn:acme:catalog
              rules: none
          rules: none
          operations: none
        catalog.contract.yaml: |
          contract:
            namespace: acme
            domain: catalog
            version: 1.0.0
            description: The catalog of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions:
            sku:
              description: The sku of the scenario
              intent: Gives the scenario a sku
              type-parameters: none
              type: string
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A definition that identifies a contract with an identifier keeps identified-contract
    When I run "urn:urn-forge:contract-checking:operation:identified-contract-check" with:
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
            urn:acme:catalog: 1.0.0
          definitions:
            line:
              description: The line of the scenario
              intent: Gives the scenario a line
              type-parameters: none
              type: urn:acme:catalog:definition:product
              rules: none
            code:
              description: The code of the scenario
              intent: Gives the scenario a code
              type-parameters: none
              type: string
              identifies: urn:acme:catalog
              rules: none
          rules: none
          operations: none
        catalog.contract.yaml: |
          contract:
            namespace: acme
            domain: catalog
            version: 1.0.0
            description: The catalog of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses:
            urn:urn-forge:core: 0.1.0
          definitions:
            product:
              description: The product of the scenario
              intent: Gives the scenario a product
              type-parameters: none
              type: object
              properties:
                sku: string
              identifier: sku
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - sku
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
