Feature: right-sort-check
  True when no file of the set breaks the rule right-sort.

  Scenario: A type that names an operation breaks right-sort
    When I run "urn:urn-smith:contract-checking:operation:right-sort-check" with:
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
            a:
              description: The a of the scenario
              intent: Gives the scenario a a
              type-parameters: none
              type: urn:urn-smith:core:operation:add
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A type that names a definition keeps right-sort
    When I run "urn:urn-smith:contract-checking:operation:right-sort-check" with:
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
            a:
              description: The a of the scenario
              intent: Gives the scenario a a
              type-parameters: none
              type:
                urn:urn-smith:core:definition:list-of:
                  t: decimal
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A call to a definition breaks right-sort
    When I run "urn:urn-smith:contract-checking:operation:right-sort-check" with:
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
            order:
              description: The order of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                total: decimal
              rules:
                - urn:urn-smith:core:rule:required:
                    properties:
                      - total
          rules: none
          operations:
            total:
              description: Works out a value of an order
              intent: Gives the scenario a body to check
              type-parameters: none
              input: urn:acme:billing:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
              body:
                urn:urn-smith:core:definition:pair:
                  left:
                    decimal: 1
                  right:
                    decimal: 2
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule use that names a definition breaks right-sort
    When I run "urn:urn-smith:contract-checking:operation:right-sort-check" with:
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
            urn:acme:checks: 1.0.0
          definitions:
            total:
              description: A value
              intent: Names a value
              type-parameters: none
              type: decimal
              rules:
                - urn:acme:checks:definition:total: none
          rules: none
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

  Scenario: A check that names a rule breaks right-sort
    When I run "urn:urn-smith:contract-checking:operation:right-sort-check" with:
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
            urn:acme:checks: 1.0.0
          definitions: none
          rules:
            total-matches:
              description: A rule
              intent: Keeps totals
              applies-to:
                - decimal
              check: urn:acme:checks:rule:total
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

  Scenario: A rule use and a check that name a rule and an operation keeps right-sort
    When I run "urn:urn-smith:contract-checking:operation:right-sort-check" with:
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
            urn:acme:checks: 1.0.0
          definitions:
            total:
              description: A value
              intent: Names a value
              type-parameters: none
              type: decimal
              rules:
                - urn:acme:checks:rule:total: none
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
      true
      """
