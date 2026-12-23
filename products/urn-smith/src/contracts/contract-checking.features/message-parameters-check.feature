Feature: message-parameters-check
  True when no file of the set breaks the rule message-parameters.

  Scenario: A message that names no parameter of the rule breaks message-parameters
    When I run "urn:urn-smith:contract-checking:operation:message-parameters-check" with:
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
            floor-input:
              description: The floor-input of the scenario
              intent: Gives the scenario a floor-input
              type-parameters: none
              type: object
              properties:
                value: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - floor
          rules:
            floor:
              description: The total is at least a floor
              intent: Keeps each total above its floor
              applies-to:
                - decimal
              check: urn:acme:billing:operation:floor-check
              failure-message: Must be at least {ceiling}
              fix: Raise the total
              severity: error
          operations:
            floor-check:
              description: Works out a value of an invoice
              intent: Gives the scenario a body to check
              type-parameters: none
              input: urn:acme:billing:definition:floor-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A message that names a parameter of the rule keeps message-parameters
    When I run "urn:urn-smith:contract-checking:operation:message-parameters-check" with:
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
            floor-input:
              description: The floor-input of the scenario
              intent: Gives the scenario a floor-input
              type-parameters: none
              type: object
              properties:
                value: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - floor
          rules:
            floor:
              description: The total is at least a floor
              intent: Keeps each total above its floor
              applies-to:
                - decimal
              check: urn:acme:billing:operation:floor-check
              failure-message: Must be at least {floor}
              fix: Raise the total
              severity: error
          operations:
            floor-check:
              description: Works out a value of an invoice
              intent: Gives the scenario a body to check
              type-parameters: none
              input: urn:acme:billing:definition:floor-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A fix that names no parameter of the rule breaks message-parameters
    When I run "urn:urn-smith:contract-checking:operation:message-parameters-check" with:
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
            floor-input:
              description: The input of the check
              intent: Gives the check its value and its floor
              type: object
              type-parameters: none
              properties:
                value: decimal
                input: decimal
                output: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - floor
          rules:
            positive:
              description: A rule of the test
              intent: Gives the test a message to check
              applies-to:
                - decimal
              check: urn:acme:billing:operation:floor-check
              failure-message: Must be more than {floor}
              fix: Use more than {value}
              severity: error
          operations:
            floor-check:
              description: A check of the test
              intent: Checks the rule of the test
              type-parameters: none
              input: urn:acme:billing:definition:floor-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Messages of a rule for outputs that name its reserved names breaks message-parameters
    When I run "urn:urn-smith:contract-checking:operation:message-parameters-check" with:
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
            floor-input:
              description: The input of the check
              intent: Gives the check its value and its floor
              type: object
              type-parameters: none
              properties:
                value: decimal
                input: decimal
                output: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - floor
          rules:
            positive:
              description: A rule of the test
              intent: Gives the test a message to check
              applies-to:
                - output
              check: urn:acme:billing:operation:floor-check
              failure-message: Must be more than {input}
              fix: Use {output}
              severity: error
          operations:
            floor-check:
              description: A check of the test
              intent: Checks the rule of the test
              type-parameters: none
              input: urn:acme:billing:definition:floor-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A message of a rule for operations that names the value keeps message-parameters
    When I run "urn:urn-smith:contract-checking:operation:message-parameters-check" with:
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
            floor-input:
              description: The input of the check
              intent: Gives the check its value and its floor
              type: object
              type-parameters: none
              properties:
                value: decimal
                input: decimal
                output: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - floor
          rules:
            positive:
              description: A rule of the test
              intent: Gives the test a message to check
              applies-to:
                - operation
              check: urn:acme:billing:operation:floor-check
              failure-message: Must be more than {value}
              fix: Use {floor} or more
              severity: error
          operations:
            floor-check:
              description: A check of the test
              intent: Checks the rule of the test
              type-parameters: none
              input: urn:acme:billing:definition:floor-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A message with a name in braces for a rule whose check takes a missing definition keeps message-parameters
    When I run "urn:urn-smith:contract-checking:operation:message-parameters-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions: none
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - string
              check: urn:acme:lab:operation:kept-check
              failure-message: Must be {limit} or less
              fix: Change the value
              severity: error
          operations:
            kept-check:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:crate
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """
