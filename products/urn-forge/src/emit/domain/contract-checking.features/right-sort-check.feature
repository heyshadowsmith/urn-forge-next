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

  Scenario: A call to a definition breaks right-sort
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
            order:
              description: The order of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                total: decimal
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - total
          rules: none
          operations:
            total:
              description: Works out a value of an order
              intent: Gives the scenario a body to check
              type-parameters: none
              input: urn:acme:billing:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
              body:
                urn:urn-forge:core:definition:pair:
                  left:
                    decimal: 1
                  right:
                    decimal: 2
      """
    Then the output is "result":
      """
      false
      """
