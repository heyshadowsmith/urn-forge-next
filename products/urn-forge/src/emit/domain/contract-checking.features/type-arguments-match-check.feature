Feature: type-arguments-match-check
  True when no file of the set breaks the rule type-arguments-match.

  Scenario: A generic definition with a wrong type parameter breaks type-arguments-match
    When I run "urn:urn-smith:contract-checking:operation:type-arguments-match-check" with:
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
            lines:
              description: The lines of the scenario
              intent: Gives the scenario a lines
              type-parameters: none
              type:
                urn:urn-smith:core:definition:list-of:
                  s: decimal
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A generic definition with its type parameter keeps type-arguments-match
    When I run "urn:urn-smith:contract-checking:operation:type-arguments-match-check" with:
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
            lines:
              description: The lines of the scenario
              intent: Gives the scenario a lines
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

  Scenario: A generic definition with each of its type arguments keeps type-arguments-match
    When I run "urn:urn-smith:contract-checking:operation:type-arguments-match-check" with:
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
            list-of:
              description: A value
              intent: Names a value
              rules: none
              type: array
              type-parameters:
                t: any
              items: t
            pair:
              description: A value
              intent: Names a value
              rules: none
              type: object
              type-parameters:
                k: any
                v: any
              properties:
                key: k
                value: v
            use:
              description: A value
              intent: Names a value
              type-parameters: none
              rules: none
              type: object
              properties:
                x:
                  urn:acme:billing:definition:pair:
                    k: string
                    v: decimal
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A generic definition that misses a type argument breaks type-arguments-match
    When I run "urn:urn-smith:contract-checking:operation:type-arguments-match-check" with:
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
            list-of:
              description: A value
              intent: Names a value
              rules: none
              type: array
              type-parameters:
                t: any
              items: t
            pair:
              description: A value
              intent: Names a value
              rules: none
              type: object
              type-parameters:
                k: any
                v: any
              properties:
                key: k
                value: v
            use:
              description: A value
              intent: Names a value
              type-parameters: none
              rules: none
              type: object
              properties:
                x:
                  urn:acme:billing:definition:pair:
                    k: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A generic definition with an extra type argument breaks type-arguments-match
    When I run "urn:urn-smith:contract-checking:operation:type-arguments-match-check" with:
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
            list-of:
              description: A value
              intent: Names a value
              rules: none
              type: array
              type-parameters:
                t: any
              items: t
            pair:
              description: A value
              intent: Names a value
              rules: none
              type: object
              type-parameters:
                k: any
                v: any
              properties:
                key: k
                value: v
            use:
              description: A value
              intent: Names a value
              type-parameters: none
              rules: none
              type: object
              properties:
                x:
                  urn:acme:billing:definition:pair:
                    k: string
                    v: decimal
                    w: decimal
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A kind with a type argument breaks type-arguments-match
    When I run "urn:urn-smith:contract-checking:operation:type-arguments-match-check" with:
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
            list-of:
              description: A value
              intent: Names a value
              rules: none
              type: array
              type-parameters:
                t: any
              items: t
            pair:
              description: A value
              intent: Names a value
              rules: none
              type: object
              type-parameters:
                k: any
                v: any
              properties:
                key: k
                value: v
            use:
              description: A value
              intent: Names a value
              type-parameters: none
              rules: none
              type: object
              properties:
                x:
                  decimal:
                    t: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A definition with no type parameters given a type argument breaks type-arguments-match
    When I run "urn:urn-smith:contract-checking:operation:type-arguments-match-check" with:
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
            list-of:
              description: A value
              intent: Names a value
              rules: none
              type: array
              type-parameters:
                t: any
              items: t
            pair:
              description: A value
              intent: Names a value
              rules: none
              type: object
              type-parameters:
                k: any
                v: any
              properties:
                key: k
                value: v
            use:
              description: A value
              intent: Names a value
              type-parameters: none
              rules: none
              type: object
              properties:
                x:
                  urn:acme:billing:definition:use:
                    t: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A generic definition named with no type arguments breaks type-arguments-match
    When I run "urn:urn-smith:contract-checking:operation:type-arguments-match-check" with:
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
            list-of:
              description: A value
              intent: Names a value
              rules: none
              type: array
              type-parameters:
                t: any
              items: t
            use:
              description: A value
              intent: Names a value
              type-parameters: none
              rules: none
              type: object
              properties:
                x: urn:acme:billing:definition:list-of
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A function type with no gives breaks type-arguments-match
    When I run "urn:urn-smith:contract-checking:operation:type-arguments-match-check" with:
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
                      total: decimal
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A function type that takes none and gives a kind keeps type-arguments-match
    When I run "urn:urn-smith:contract-checking:operation:type-arguments-match-check" with:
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
                    takes: none
                    gives: decimal
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A definition of another contract with a type argument that it does not take breaks type-arguments-match
    When I run "urn:urn-smith:contract-checking:operation:type-arguments-match-check" with:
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
            urn:acme:money: 1.0.0
          definitions:
            line:
              description: One line
              intent: Names one line
              type: object
              type-parameters: none
              properties:
                item:
                  urn:acme:money:definition:priced:
                    money: string
              rules: none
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

  Scenario: A definition of another contract with its type argument keeps type-arguments-match
    When I run "urn:urn-smith:contract-checking:operation:type-arguments-match-check" with:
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
            urn:acme:money: 1.0.0
          definitions:
            line:
              description: One line
              intent: Names one line
              type: object
              type-parameters: none
              properties:
                item:
                  urn:acme:money:definition:priced:
                    currency: string
              rules: none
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
