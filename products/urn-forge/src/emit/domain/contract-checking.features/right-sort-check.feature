Feature: right-sort-check
  True when no file of the set breaks the rule right-sort.

  Scenario: A type that names an operation breaks right-sort
    When I run "urn:urn-forge:contract-checking:operation:right-sort-check" with:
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
            a:
              description: The a of the scenario
              intent: Gives the scenario a a
              type-parameters: none
              type: urn:urn-forge:core:operation:add
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A type that names a definition keeps right-sort
    When I run "urn:urn-forge:contract-checking:operation:right-sort-check" with:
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
            a:
              description: The a of the scenario
              intent: Gives the scenario a a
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
