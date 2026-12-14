Feature: plain-decimal-check
  True when no file of the set breaks the rule plain-decimal.

  Scenario: A bound in exponent form breaks plain-decimal
    When I run "urn:urn-forge:contract-checking:operation:plain-decimal-check" with:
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
                    bound: 1e3
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A bound in plain digits keeps plain-decimal
    When I run "urn:urn-forge:contract-checking:operation:plain-decimal-check" with:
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
                    bound: 1000
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
