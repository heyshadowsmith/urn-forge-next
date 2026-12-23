Feature: acyclic-parts-check
  True when no file of the set breaks the rule acyclic-parts.

  Scenario: Two definitions that name each other breaks acyclic-parts
    When I run "urn:urn-smith:contract-checking:operation:acyclic-parts-check" with:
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
              type: urn:acme:billing:definition:a
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Two definitions in a chain that ends keeps acyclic-parts
    When I run "urn:urn-smith:contract-checking:operation:acyclic-parts-check" with:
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

  Scenario: An operation that is its own condition breaks acyclic-parts
    When I run "urn:urn-smith:contract-checking:operation:acyclic-parts-check" with:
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
            arg:
              description: The arg of the test
              intent: Gives the test a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
              type: object
              properties:
                value: decimal
          rules: none
          operations:
            a:
              description: The a of the scenario
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:billing:definition:arg
              outputs:
                - yes:
                    value: boolean
                    rules: none
                    when: urn:acme:billing:operation:a
                - no:
                    value: boolean
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Two operations that are the condition of each other breaks acyclic-parts
    When I run "urn:urn-smith:contract-checking:operation:acyclic-parts-check" with:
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
            arg:
              description: The arg of the test
              intent: Gives the test a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
              type: object
              properties:
                value: decimal
          rules: none
          operations:
            a:
              description: The a of the scenario
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:billing:definition:arg
              outputs:
                - yes:
                    value: boolean
                    rules: none
                    when: urn:acme:billing:operation:b
                - no:
                    value: boolean
                    rules: none
                    when: otherwise
              rules: none
            b:
              description: The b of the scenario
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:billing:definition:arg
              outputs:
                - yes:
                    value: boolean
                    rules: none
                    when: urn:acme:billing:operation:a
                - no:
                    value: boolean
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule whose check uses the rule breaks acyclic-parts
    When I run "urn:urn-smith:contract-checking:operation:acyclic-parts-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
          uses: none
          definitions: none
          rules:
            r:
              description: The r of the test
              intent: Gives the test a part
              applies-to:
                - operation
              check: urn:acme:billing:operation:c
              failure-message: Must hold
              fix: Change it
              severity: error
          operations:
            c:
              description: The c of the test
              intent: Gives the test a part
              type-parameters: none
              input: decimal
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules:
                - urn:acme:billing:rule:r: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An operation with a condition keeps acyclic-parts
    When I run "urn:urn-smith:contract-checking:operation:acyclic-parts-check" with:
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
            arg:
              description: The arg of the test
              intent: Gives the test a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
              type: object
              properties:
                value: decimal
          rules: none
          operations:
            a:
              description: The a of the scenario
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:billing:definition:arg
              outputs:
                - yes:
                    value: decimal
                    rules: none
                    when: urn:acme:billing:operation:b
                - no:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            b:
              description: The b of the scenario
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:billing:definition:arg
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

  Scenario: A rule whose check does not use the rule keeps acyclic-parts
    When I run "urn:urn-smith:contract-checking:operation:acyclic-parts-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
          uses: none
          definitions: none
          rules:
            r:
              description: The r of the test
              intent: Gives the test a part
              applies-to:
                - operation
              check: urn:acme:billing:operation:c
              failure-message: Must hold
              fix: Change it
              severity: error
          operations:
            c:
              description: The c of the test
              intent: Gives the test a part
              type-parameters: none
              input: decimal
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """
