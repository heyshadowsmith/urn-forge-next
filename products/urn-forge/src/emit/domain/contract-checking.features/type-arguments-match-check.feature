Feature: type-arguments-match-check
  True when no file of the set breaks the rule type-arguments-match.

  Scenario: A generic definition with a wrong type parameter breaks type-arguments-match
    When I run "urn:urn-forge:contract-checking:operation:type-arguments-match-check" with:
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
            lines:
              description: The lines of the scenario
              intent: Gives the scenario a lines
              type-parameters: none
              type:
                urn:urn-forge:core:definition:list-of:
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
    When I run "urn:urn-forge:contract-checking:operation:type-arguments-match-check" with:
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
            lines:
              description: The lines of the scenario
              intent: Gives the scenario a lines
              type-parameters: none
              type:
                urn:urn-forge:core:definition:list-of:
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
    When I run "urn:urn-forge:contract-checking:operation:type-arguments-match-check" with:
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
    When I run "urn:urn-forge:contract-checking:operation:type-arguments-match-check" with:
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
    When I run "urn:urn-forge:contract-checking:operation:type-arguments-match-check" with:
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
    When I run "urn:urn-forge:contract-checking:operation:type-arguments-match-check" with:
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
    When I run "urn:urn-forge:contract-checking:operation:type-arguments-match-check" with:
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
    When I run "urn:urn-forge:contract-checking:operation:type-arguments-match-check" with:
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
    When I run "urn:urn-forge:contract-checking:operation:type-arguments-match-check" with:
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
    When I run "urn:urn-forge:contract-checking:operation:type-arguments-match-check" with:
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
