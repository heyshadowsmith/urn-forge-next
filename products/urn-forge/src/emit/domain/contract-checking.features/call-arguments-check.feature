Feature: call-arguments-check
  True when no file of the set breaks the rule call-arguments.

  Scenario: A call to add with no right breaks call-arguments
    When I run "urn:urn-forge:contract-checking:operation:call-arguments-check" with:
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
            invoice:
              description: The invoice of the scenario
              intent: Gives the scenario a invoice
              type-parameters: none
              type: object
              properties:
                total: decimal
                note: string
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - total
          rules: none
          operations:
            total:
              description: Works out a value of an invoice
              intent: Gives the scenario a body to check
              type-parameters: none
              input: urn:acme:billing:definition:invoice
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
              body:
                urn:urn-forge:core:operation:add:
                  left:
                    decimal: 1
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A call to add with left and right keeps call-arguments
    When I run "urn:urn-forge:contract-checking:operation:call-arguments-check" with:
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
            invoice:
              description: The invoice of the scenario
              intent: Gives the scenario a invoice
              type-parameters: none
              type: object
              properties:
                total: decimal
                note: string
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - total
          rules: none
          operations:
            total:
              description: Works out a value of an invoice
              intent: Gives the scenario a body to check
              type-parameters: none
              input: urn:acme:billing:definition:invoice
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
              body:
                urn:urn-forge:core:operation:add:
                  left:
                    decimal: 1
                  right:
                    decimal: 2
      """
    Then the output is "result":
      """
      true
      """
