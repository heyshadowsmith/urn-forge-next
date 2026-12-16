Feature: known-part-check
  True when no file of the set breaks the rule known-part.

  Scenario: A type that names no part breaks known-part
    When I run "urn:urn-smith:contract-checking:operation:known-part-check" with:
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
            a:
              description: The a of the scenario
              intent: Gives the scenario a a
              type-parameters: none
              type: urn:acme:billing:definition:missing
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A type that names a part keeps known-part
    When I run "urn:urn-smith:contract-checking:operation:known-part-check" with:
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

  Scenario: A call to an operation that does not exist breaks known-part
    When I run "urn:urn-smith:contract-checking:operation:known-part-check" with:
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
                urn:urn-smith:core:operation:plus:
                  left:
                    decimal: 1
                  right:
                    decimal: 2
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Kinds, type parameters and parts named by their URN keeps known-part
    When I run "urn:urn-smith:contract-checking:operation:known-part-check" with:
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
            urn:acme:catalog: 2.1.0
            urn:urn-smith:core: 0.1.0
          definitions:
            list-of:
              description: A value
              intent: Names a value
              rules: none
              type: array
              type-parameters:
                t: any
              items: t
            amount:
              description: A value
              intent: Names a value
              type-parameters: none
              rules: none
              type: decimal
            line:
              description: A value
              intent: Names a value
              type-parameters: none
              rules: none
              type: object
              properties:
                label: string
                amount: urn:acme:billing:definition:amount
                sku: urn:acme:catalog:definition:sku-code
                tags:
                  urn:acme:billing:definition:list-of:
                    t: string
            pair:
              description: A value
              intent: Names a value
              rules: none
              type: object
              type-parameters:
                t: any
              properties:
                left: t
                right:
                  urn:acme:billing:definition:list-of:
                    t: t
            step:
              description: A value
              intent: Names a value
              type-parameters: none
              rules: none
              type: object
              properties:
                run:
                  function:
                    takes:
                      total: urn:acme:billing:definition:amount
                      item: urn:acme:billing:definition:line
                    gives: decimal
            total:
              description: A value
              intent: Names a value
              type-parameters: none
              type: decimal
              rules:
                - urn:urn-smith:core:rule:minimum:
                    bound: 0
                - urn:acme:billing:rule:total-matches: none
          rules:
            total-matches:
              description: A rule
              intent: Keeps totals
              applies-to:
                - decimal
              check: urn:acme:billing:operation:total
              failure-message: Must total
              fix: Add again
              severity: error
          operations:
            pay:
              description: Pays an invoice
              intent: Settles what a customer owes
              type-parameters: none
              input: urn:acme:billing:definition:line
              outputs:
                - result:
                    value: none
                    rules: none
                    when: always
              rules: none
              body: none
            pick:
              description: Pays an invoice
              intent: Settles what a customer owes
              type-parameters:
                t: any
              input: t
              outputs:
                - result:
                    value: t
                    rules: none
                    when: always
              rules: none
              body: none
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
              body: none
        catalog.contract.yaml: |
          contract:
            namespace: acme
            domain: catalog
            version: 2.1.0
            description: The products that a customer can order
            intent: Names each product once
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions:
            sku-code:
              description: A value of the fixture
              intent: Gives the tests a part to name
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A property type that is a bare name of a part breaks known-part
    When I run "urn:urn-smith:contract-checking:operation:known-part-check" with:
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
            line:
              description: A value
              intent: Names a value
              type-parameters: none
              rules: none
              type: object
              properties:
                amount: amount
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A property type of none breaks known-part
    When I run "urn:urn-smith:contract-checking:operation:known-part-check" with:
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
            line:
              description: A value
              intent: Names a value
              type-parameters: none
              rules: none
              type: object
              properties:
                gone: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A property type of any breaks known-part
    When I run "urn:urn-smith:contract-checking:operation:known-part-check" with:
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
            line:
              description: A value
              intent: Names a value
              type-parameters: none
              rules: none
              type: object
              properties:
                any: any
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A type parameter of another definition breaks known-part
    When I run "urn:urn-smith:contract-checking:operation:known-part-check" with:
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
            box:
              description: A value
              intent: Names a value
              rules: none
              type: object
              type-parameters:
                t: any
              properties:
                item: t
            other:
              description: A value
              intent: Names a value
              type-parameters: none
              rules: none
              type: object
              properties:
                item: t
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A use of a rule that does not exist breaks known-part
    When I run "urn:urn-smith:contract-checking:operation:known-part-check" with:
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
                - urn:acme:billing:rule:total-matchs: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A check that names no operation breaks known-part
    When I run "urn:urn-smith:contract-checking:operation:known-part-check" with:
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
              check: urn:acme:billing:operation:totl
              failure-message: Must total
              fix: Add again
              severity: error
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An output value that names no part breaks known-part
    When I run "urn:urn-smith:contract-checking:operation:known-part-check" with:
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
          rules: none
          operations:
            pay:
              description: Pays an invoice
              intent: Settles what a customer owes
              type-parameters: none
              input: decimal
              outputs:
                - result:
                    value: urn:acme:billing:definition:receipt
                    rules: none
                    when: always
              rules: none
              body: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A type argument of another contract that names no kind breaks known-part
    When I run "urn:urn-smith:contract-checking:operation:known-part-check" with:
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
            urn:acme:money: 1.0.0
          definitions:
            line:
              description: A value
              intent: Names a value
              type-parameters: none
              rules: none
              type: object
              properties:
                price:
                  urn:acme:money:definition:priced:
                    currency: strng
          rules: none
          operations: none
        money.contract.yaml: |
          contract:
            namespace: acme
            domain: money
            version: 1.0.0
            description: The amounts of money in each currency
            intent: Keeps each amount with its currency
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions:
            priced:
              description: A value of the fixture
              intent: Gives the tests a part to name
              type: object
              type-parameters:
                currency: any
              properties:
                amount: decimal
                currency: currency
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A type argument of another contract that names a kind keeps known-part
    When I run "urn:urn-smith:contract-checking:operation:known-part-check" with:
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
            urn:acme:money: 1.0.0
          definitions:
            line:
              description: A value
              intent: Names a value
              type-parameters: none
              rules: none
              type: object
              properties:
                price:
                  urn:acme:money:definition:priced:
                    currency: string
          rules: none
          operations: none
        money.contract.yaml: |
          contract:
            namespace: acme
            domain: money
            version: 1.0.0
            description: The amounts of money in each currency
            intent: Keeps each amount with its currency
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions:
            priced:
              description: A value of the fixture
              intent: Gives the tests a part to name
              type: object
              type-parameters:
                currency: any
              properties:
                amount: decimal
                currency: currency
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A function input that names no part breaks known-part
    When I run "urn:urn-smith:contract-checking:operation:known-part-check" with:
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
            step:
              description: A value
              intent: Names a value
              type-parameters: none
              rules: none
              type: object
              properties:
                run:
                  function:
                    takes:
                      total: totl
                    gives: decimal
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Parts of different sections that share a name keeps known-part
    When I run "urn:urn-smith:contract-checking:operation:known-part-check" with:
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
              rules: none
              type: decimal
          rules:
            total:
              description: A rule
              intent: Keeps totals
              applies-to:
                - decimal
              check: urn:acme:billing:operation:total
              failure-message: Must total
              fix: Add again
              severity: error
          operations:
            total:
              description: Pays an invoice
              intent: Settles what a customer owes
              type-parameters: none
              input: urn:acme:billing:definition:total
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

  Scenario: A URN of another contract that names no part of it breaks known-part
    When I run "urn:urn-smith:contract-checking:operation:known-part-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: A domain of the test
            intent: Gives the test a contract to load
            compatibility:
              callers: refuse-unknown
          uses:
            urn:acme:catalog: 2.1.0
          definitions:
            line:
              description: One line
              intent: Names one line
              type: object
              type-parameters: none
              properties:
                item: urn:acme:catalog:definition:sku
              rules: none
          rules: none
          operations: none
        catalog.contract.yaml: |
          contract:
            namespace: acme
            domain: catalog
            version: 2.1.0
            description: The products that a customer can order
            intent: Names each product once
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions:
            sku-code:
              description: A value of the fixture
              intent: Gives the tests a part to name
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A URN of a contract with a wrong shape keeps known-part
    When I run "urn:urn-smith:contract-checking:operation:known-part-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: A domain of the test
            intent: Gives the test a contract to load
            compatibility:
              callers: refuse-unknown
          uses:
            urn:acme:orders: 1.0.0
          definitions:
            line:
              description: One line
              intent: Names one line
              type: object
              type-parameters: none
              properties:
                item: urn:acme:orders:definition:missing
              rules: none
          rules: none
          operations: none
        orders.contract.yaml: |
          contract:
            namespace: acme
            domain: orders
            version: 1.0.0
            description: A domain of the test
            intent: Gives the test a contract to load
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions:
            line:
              description: One line
              intent: Names one line
              type: object
              type-parameters: none
              properties:
                item: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
