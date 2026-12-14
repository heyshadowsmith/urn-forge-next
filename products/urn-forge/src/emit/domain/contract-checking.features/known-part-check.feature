Feature: known-part-check
  True when no file of the set breaks the rule known-part.

  Scenario: A type that names no part breaks known-part
    When I run "urn:urn-forge:contract-checking:operation:known-part-check" with:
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
              type: urn:acme:billing:definition:missing
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A type that names a part keeps known-part
    When I run "urn:urn-forge:contract-checking:operation:known-part-check" with:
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
