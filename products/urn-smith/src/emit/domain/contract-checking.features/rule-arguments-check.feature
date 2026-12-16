Feature: rule-arguments-check
  True when no file of the set breaks the rule rule-arguments.

  Scenario: A minimum with no bound breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            urn:urn-smith:core: 0.1.0
          definitions:
            amount:
              description: The amount of the scenario
              intent: Gives the scenario a amount
              type-parameters: none
              type: decimal
              rules:
                - urn:urn-smith:core:rule:minimum: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A minimum with its bound keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            urn:urn-smith:core: 0.1.0
          definitions:
            amount:
              description: The amount of the scenario
              intent: Gives the scenario a amount
              type-parameters: none
              type: decimal
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: 0
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A minimum and an enum with their arguments keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            urn:urn-smith:core: 0.1.0
          definitions:
            amount:
              description: The amount of the test
              intent: Gives the rules a place to apply
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: 0
                - urn:urn-smith:core:rule:enum:
                    choices:
                      - 1
                      - 2.5
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An enum and a min-length on a string with their arguments keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: The code of the test
              intent: Gives the rules a place to apply
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:enum:
                    choices:
                      - a
                      - b
                - urn:urn-smith:core:rule:min-length:
                    count: 1
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A minimum with an argument it does not take breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            urn:urn-smith:core: 0.1.0
          definitions:
            amount:
              description: The amount of the test
              intent: Gives the rules a place to apply
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: 0
                    limit: 1
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A minimum whose bound is a string breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            urn:urn-smith:core: 0.1.0
          definitions:
            amount:
              description: The amount of the test
              intent: Gives the rules a place to apply
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: zero
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An enum on a decimal whose choice is a string breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            urn:urn-smith:core: 0.1.0
          definitions:
            amount:
              description: The amount of the test
              intent: Gives the rules a place to apply
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:enum:
                    choices:
                      - one
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """
