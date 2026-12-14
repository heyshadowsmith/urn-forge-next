Feature: applies-to-check
  True when no file of the set breaks the rule applies-to.

  Scenario: A rule for decimals on a string breaks applies-to
    When I run "urn:urn-forge:contract-checking:operation:applies-to-check" with:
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
            label:
              description: The label of the scenario
              intent: Gives the scenario a label
              type-parameters: none
              type: string
              rules:
                - urn:urn-forge:core:rule:minimum:
                    bound: 0
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule for decimals on a decimal keeps applies-to
    When I run "urn:urn-forge:contract-checking:operation:applies-to-check" with:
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
            amount:
              description: The amount of the scenario
              intent: Gives the scenario a amount
              type-parameters: none
              type: decimal
              rules:
                - urn:urn-forge:core:rule:minimum:
                    bound: 0
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
