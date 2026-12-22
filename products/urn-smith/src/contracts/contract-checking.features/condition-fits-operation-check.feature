Feature: condition-fits-operation-check
  True when no file of the set breaks the rule condition-fits-operation.

  Scenario: A condition with the same input and one boolean keeps condition-fits-operation
    When I run "urn:urn-smith:contract-checking:operation:condition-fits-operation-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions: none
          rules: none
          operations:
            pay:
              description: Pays an amount
              intent: Gives the scenario an operation with two outputs
              type-parameters: none
              input: decimal
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:billing:operation:is-refused
                - paid:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
              body: none
            is-refused:
              description: Tells whether pay refuses the amount
              intent: Gives the scenario a condition to check
              type-parameters: none
              input: decimal
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
              body: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A condition with another input breaks condition-fits-operation
    When I run "urn:urn-smith:contract-checking:operation:condition-fits-operation-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions: none
          rules: none
          operations:
            pay:
              description: Pays an amount
              intent: Gives the scenario an operation with two outputs
              type-parameters: none
              input: decimal
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:billing:operation:is-refused
                - paid:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
              body: none
            is-refused:
              description: Tells whether pay refuses the amount
              intent: Gives the scenario a condition to check
              type-parameters: none
              input: string
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
              body: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A condition that gives a decimal breaks condition-fits-operation
    When I run "urn:urn-smith:contract-checking:operation:condition-fits-operation-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions: none
          rules: none
          operations:
            pay:
              description: Pays an amount
              intent: Gives the scenario an operation with two outputs
              type-parameters: none
              input: decimal
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:billing:operation:is-refused
                - paid:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
              body: none
            is-refused:
              description: Tells whether pay refuses the amount
              intent: Gives the scenario a condition to check
              type-parameters: none
              input: decimal
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
              body: none
      """
    Then the output is "result":
      """
      false
      """
