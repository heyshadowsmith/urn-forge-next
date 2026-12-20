Feature: listed-place-check
  True when no file of the set breaks the rule listed-place.

  Scenario: A rule for decimals on a string breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            label:
              description: The label of the scenario
              intent: Gives the scenario a label
              type-parameters: none
              type: string
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule for decimals on a decimal keeps listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            amount:
              description: The amount of the scenario
              intent: Gives the scenario a amount
              type-parameters: none
              type: decimal
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A unique-items on a decimal breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            amount:
              description: The amount of the test
              intent: Gives the rules a place to apply
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule of this contract on a kind it lists keeps listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            value-input:
              description: The value-input of the test
              intent: Gives the rules a place to apply
              type: object
              type-parameters: none
              properties:
                value: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - floor
            output-input:
              description: The output-input of the test
              intent: Gives the rules a place to apply
              type: object
              type-parameters: none
              properties:
                input: decimal
                output: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - input
                      - output
                      - floor
            amount:
              description: The amount of the test
              intent: Gives the rules a place to apply
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:billing:rule:positive:
                    floor: 0
          rules:
            positive:
              description: A rule of the test
              intent: Gives the test a rule of its own
              applies-to:
                - decimal
              check: urn:acme:billing:operation:value-check
              failure-message: Must be more than {floor}
              fix: Use a value more than {floor}
              severity: error
          operations:
            value-check:
              description: A check of the test
              intent: Checks the rule of the test
              type-parameters: none
              input: urn:acme:billing:definition:value-input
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

  Scenario: A rule of this contract for outputs on an output keeps listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            value-input:
              description: The value-input of the test
              intent: Gives the rules a place to apply
              type: object
              type-parameters: none
              properties:
                value: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - floor
            output-input:
              description: The output-input of the test
              intent: Gives the rules a place to apply
              type: object
              type-parameters: none
              properties:
                input: decimal
                output: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - input
                      - output
                      - floor
            amount:
              description: The amount of the test
              intent: Gives the rules a place to apply
              type: decimal
              type-parameters: none
              rules: none
          rules:
            positive:
              description: A rule of the test
              intent: Gives the test a rule of its own
              applies-to:
                - output
              check: urn:acme:billing:operation:output-check
              failure-message: Must be more than {floor}
              fix: Use a value more than {floor}
              severity: error
          operations:
            output-check:
              description: A check of the test
              intent: Checks the rule of the test
              type-parameters: none
              input: urn:acme:billing:definition:output-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
              body: none
            pay:
              description: An operation of the test
              intent: Uses the rule of the test
              type-parameters: none
              input: decimal
              outputs:
                - result:
                    value: decimal
                    rules:
                      - urn:acme:billing:rule:positive:
                          floor: 0
                    when: always
              rules: none
              body: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A rule of this contract on a kind it does not list breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            value-input:
              description: The value-input of the test
              intent: Gives the rules a place to apply
              type: object
              type-parameters: none
              properties:
                value: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - floor
            output-input:
              description: The output-input of the test
              intent: Gives the rules a place to apply
              type: object
              type-parameters: none
              properties:
                input: decimal
                output: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - input
                      - output
                      - floor
            box:
              description: The box of the test
              intent: Gives the rules a place to apply
              type: object
              type-parameters: none
              properties:
                side: decimal
              rules:
                - urn:acme:billing:rule:positive:
                    floor: 0
          rules:
            positive:
              description: A rule of the test
              intent: Gives the test a rule of its own
              applies-to:
                - object
              check: urn:acme:billing:operation:value-check
              failure-message: Must be more than {floor}
              fix: Use a value more than {floor}
              severity: error
          operations:
            value-check:
              description: A check of the test
              intent: Checks the rule of the test
              type-parameters: none
              input: urn:acme:billing:definition:value-input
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

  Scenario: A rule for outputs whose check takes no output breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            value-input:
              description: The value-input of the test
              intent: Gives the rules a place to apply
              type: object
              type-parameters: none
              properties:
                value: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - floor
            output-input:
              description: The output-input of the test
              intent: Gives the rules a place to apply
              type: object
              type-parameters: none
              properties:
                input: decimal
                output: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - input
                      - output
                      - floor
            amount:
              description: The amount of the test
              intent: Gives the rules a place to apply
              type: decimal
              type-parameters: none
              rules: none
          rules:
            positive:
              description: A rule of the test
              intent: Gives the test a rule of its own
              applies-to:
                - output
              check: urn:acme:billing:operation:value-check
              failure-message: Must be more than {floor}
              fix: Use a value more than {floor}
              severity: error
          operations:
            value-check:
              description: A check of the test
              intent: Checks the rule of the test
              type-parameters: none
              input: urn:acme:billing:definition:value-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
              body: none
            pay:
              description: An operation of the test
              intent: Uses the rule of the test
              type-parameters: none
              input: decimal
              outputs:
                - result:
                    value: decimal
                    rules:
                      - urn:acme:billing:rule:positive:
                          floor: 0
                    when: always
              rules: none
              body: none
      """
    Then the output is "result":
      """
      false
      """
