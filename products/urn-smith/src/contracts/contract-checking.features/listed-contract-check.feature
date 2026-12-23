Feature: listed-contract-check
  True when no file of the set breaks the rule listed-contract.

  Scenario: A URN of a contract that uses does not list breaks listed-contract
    When I run "urn:urn-smith:contract-checking:operation:listed-contract-check" with:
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
            line:
              description: The line of the scenario
              intent: Gives the scenario a line
              type-parameters: none
              type: urn:acme:catalog:definition:sku
              rules: none
          rules: none
          operations: none
        catalog.contract.yaml: |
          contract:
            namespace: acme
            domain: catalog
            version: 1.0.0
            description: The catalog of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            sku:
              description: The sku of the scenario
              intent: Gives the scenario a sku
              type-parameters: none
              type: string
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A URN of a contract that uses lists keeps listed-contract
    When I run "urn:urn-smith:contract-checking:operation:listed-contract-check" with:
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
            urn:acme:catalog: 1.0.0
          definitions:
            line:
              description: The line of the scenario
              intent: Gives the scenario a line
              type-parameters: none
              type: urn:acme:catalog:definition:sku
              rules: none
          rules: none
          operations: none
        catalog.contract.yaml: |
          contract:
            namespace: acme
            domain: catalog
            version: 1.0.0
            description: The catalog of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            sku:
              description: The sku of the scenario
              intent: Gives the scenario a sku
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

  Scenario: A use of a core rule when uses does not list the core breaks listed-contract
    When I run "urn:urn-smith:contract-checking:operation:listed-contract-check" with:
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
          definitions:
            total:
              description: A value
              intent: Names a value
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
      false
      """

  Scenario: A check of a contract that uses does not list breaks listed-contract
    When I run "urn:urn-smith:contract-checking:operation:listed-contract-check" with:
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
            total-matches:
              description: A rule
              intent: Keeps totals
              applies-to:
                - decimal
              check: urn:acme:checks:operation:total
              failure-message: Must total
              fix: Add again
              severity: error
          operations: none
        checks.contract.yaml: |
          contract:
            namespace: acme
            domain: checks
            version: 1.0.0
            description: The checks that other contracts call
            intent: Checks each total once
          uses: none
          definitions:
            total:
              description: A value of the fixture
              intent: Gives the tests a part to name
              type: decimal
              type-parameters: none
              rules: none
          rules:
            total:
              description: A rule of the fixture
              intent: Gives the tests a rule to name
              applies-to:
                - decimal
              check: urn:acme:checks:operation:total
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            total:
              description: An operation of the fixture
              intent: Gives the tests an operation to name
              type-parameters: none
              input: decimal
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            total-check:
              description: An operation of the fixture
              intent: Gives the tests an operation to name
              type-parameters: none
              input: decimal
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

  Scenario: A condition of a contract that uses lists keeps listed-contract
    When I run "urn:urn-smith:contract-checking:operation:listed-contract-check" with:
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
            urn:acme:math: 1.0.0
          definitions: none
          rules: none
          operations:
            total:
              description: The total of the scenario
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:math:definition:pair
              outputs:
                - large:
                    value: decimal
                    rules: none
                    when: urn:acme:math:operation:is-large
                - small:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
        math.contract.yaml: |
          contract:
            namespace: acme
            domain: math
            version: 1.0.0
            description: The conditions that other contracts name
            intent: Answers each question once
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            pair:
              description: A value of the fixture
              intent: Gives the condition its input
              type: object
              type-parameters: none
              properties:
                left: decimal
                right: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - left
                      - right
          rules: none
          operations:
            is-large:
              description: An operation of the fixture
              intent: Gives the tests an operation to name
              type-parameters: none
              input: urn:acme:math:definition:pair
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
