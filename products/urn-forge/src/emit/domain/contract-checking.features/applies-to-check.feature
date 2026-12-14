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

  Scenario: A unique-items on a decimal breaks applies-to
    When I run "urn:urn-forge:contract-checking:operation:applies-to-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
            compatibility:
              callers: refuse-unknown
          uses:
            urn:urn-forge:core: 0.1.0
          definitions:
            amount:
              description: The amount of the test
              intent: Gives the rules a place to apply
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-forge:core:rule:unique-items: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule of this contract on a kind it lists keeps applies-to
    When I run "urn:urn-forge:contract-checking:operation:applies-to-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
            compatibility:
              callers: refuse-unknown
          uses:
            urn:urn-forge:core: 0.1.0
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
                - urn:urn-forge:core:rule:required:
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
                - urn:urn-forge:core:rule:required:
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

  Scenario: A rule of this contract for outputs on an output keeps applies-to
    When I run "urn:urn-forge:contract-checking:operation:applies-to-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
            compatibility:
              callers: refuse-unknown
          uses:
            urn:urn-forge:core: 0.1.0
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
                - urn:urn-forge:core:rule:required:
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
                - urn:urn-forge:core:rule:required:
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

  Scenario: A rule of this contract on a kind it does not list breaks applies-to
    When I run "urn:urn-forge:contract-checking:operation:applies-to-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
            compatibility:
              callers: refuse-unknown
          uses:
            urn:urn-forge:core: 0.1.0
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
                - urn:urn-forge:core:rule:required:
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
                - urn:urn-forge:core:rule:required:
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

  Scenario: A rule for outputs whose check takes no output breaks applies-to
    When I run "urn:urn-forge:contract-checking:operation:applies-to-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
            compatibility:
              callers: refuse-unknown
          uses:
            urn:urn-forge:core: 0.1.0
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
                - urn:urn-forge:core:rule:required:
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
                - urn:urn-forge:core:rule:required:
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
