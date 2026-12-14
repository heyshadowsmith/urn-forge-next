Feature: listed-contract-check
  True when no file of the set breaks the rule listed-contract.

  Scenario: A URN of a contract that uses does not list breaks listed-contract
    When I run "urn:urn-forge:contract-checking:operation:listed-contract-check" with:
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
            compatibility:
              callers: refuse-unknown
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
    When I run "urn:urn-forge:contract-checking:operation:listed-contract-check" with:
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
            compatibility:
              callers: refuse-unknown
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
    When I run "urn:urn-forge:contract-checking:operation:listed-contract-check" with:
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
          uses: none
          definitions:
            total:
              description: A value
              intent: Names a value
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
      false
      """

  Scenario: A check of a contract that uses does not list breaks listed-contract
    When I run "urn:urn-forge:contract-checking:operation:listed-contract-check" with:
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
            compatibility:
              callers: refuse-unknown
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
              body: none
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
              body: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A call in a body to a contract that uses lists keeps listed-contract
    When I run "urn:urn-forge:contract-checking:operation:listed-contract-check" with:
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
            urn:acme:math: 1.0.0
          definitions: none
          rules: none
          operations:
            total:
              description: Pays an invoice
              intent: Settles what a customer owes
              type-parameters: none
              input: decimal
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
              body:
                urn:acme:math:operation:add:
                  left:
                    decimal: 1
                  right:
                    decimal: 2
        math.contract.yaml: |
          contract:
            namespace: acme
            domain: math
            version: 1.0.0
            description: The arithmetic that bodies call
            intent: Computes each sum once
            compatibility:
              callers: refuse-unknown
          uses:
            urn:urn-forge:core: 0.1.0
          definitions:
            pair:
              description: A value of the fixture
              intent: Gives the add operation its input
              type: object
              type-parameters: none
              properties:
                left: decimal
                right: decimal
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - left
                      - right
          rules: none
          operations:
            add:
              description: An operation of the fixture
              intent: Gives the tests an operation to name
              type-parameters: none
              input: urn:acme:math:definition:pair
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
      true
      """
