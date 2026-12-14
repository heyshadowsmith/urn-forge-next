Feature: guarded-read-check
  True when no file of the set breaks the rule guarded-read.

  Scenario: A read of an optional property with no guard breaks guarded-read
    When I run "urn:urn-forge:contract-checking:operation:guarded-read-check" with:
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
                urn:urn-forge:core:operation:length:
                  text:
                    path: input.note
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A read of an optional property after its has guard keeps guarded-read
    When I run "urn:urn-forge:contract-checking:operation:guarded-read-check" with:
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
                urn:urn-forge:core:operation:if:
                  condition:
                    urn:urn-forge:core:operation:has:
                      value:
                        path: input.note
                  then:
                    urn:urn-forge:core:operation:length:
                      text:
                        path: input.note
                  else:
                    decimal: 0
      """
    Then the output is "result":
      """
      true
      """
