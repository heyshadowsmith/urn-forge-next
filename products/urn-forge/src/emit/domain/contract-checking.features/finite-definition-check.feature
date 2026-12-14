Feature: finite-definition-check
  True when no file of the set breaks the rule finite-definition.

  Scenario: An object that needs itself breaks finite-definition
    When I run "urn:urn-forge:contract-checking:operation:finite-definition-check" with:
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
            node:
              description: The node of the scenario
              intent: Gives the scenario a node
              type-parameters: none
              type: object
              properties:
                next: urn:acme:billing:definition:node
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - next
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An object that may end the chain keeps finite-definition
    When I run "urn:urn-forge:contract-checking:operation:finite-definition-check" with:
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
            node:
              description: The node of the scenario
              intent: Gives the scenario a node
              type-parameters: none
              type: object
              properties:
                next: urn:acme:billing:definition:node
                label: string
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - label
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
