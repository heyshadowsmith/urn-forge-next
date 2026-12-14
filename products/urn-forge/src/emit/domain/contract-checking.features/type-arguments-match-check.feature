Feature: type-arguments-match-check
  True when no file of the set breaks the rule type-arguments-match.

  Scenario: A generic definition with a wrong type parameter breaks type-arguments-match
    When I run "urn:urn-forge:contract-checking:operation:type-arguments-match-check" with:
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
            lines:
              description: The lines of the scenario
              intent: Gives the scenario a lines
              type-parameters: none
              type:
                urn:urn-forge:core:definition:list-of:
                  s: decimal
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A generic definition with its type parameter keeps type-arguments-match
    When I run "urn:urn-forge:contract-checking:operation:type-arguments-match-check" with:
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
            lines:
              description: The lines of the scenario
              intent: Gives the scenario a lines
              type-parameters: none
              type:
                urn:urn-forge:core:definition:list-of:
                  t: decimal
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
