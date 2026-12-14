Feature: type-match-check
  True when no file of the set breaks the rule type-match.

  Scenario: A body that gives a string for a decimal breaks type-match
    When I run "urn:urn-forge:contract-checking:operation:type-match-check" with:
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
            invoice:
              description: The invoice of the scenario
              intent: Gives the scenario a invoice
              type-parameters: none
              type: object
              properties:
                total: decimal
                note: string
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - total
          rules: none
          operations:
            total:
              description: Works out a value of an invoice
              intent: Gives the scenario a body to check
              type-parameters: none
              input: urn:acme:billing:definition:invoice
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
              body:
                string: one
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A body that gives a decimal keeps type-match
    When I run "urn:urn-forge:contract-checking:operation:type-match-check" with:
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
            invoice:
              description: The invoice of the scenario
              intent: Gives the scenario a invoice
              type-parameters: none
              type: object
              properties:
                total: decimal
                note: string
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - total
          rules: none
          operations:
            total:
              description: Works out a value of an invoice
              intent: Gives the scenario a body to check
              type-parameters: none
              input: urn:acme:billing:definition:invoice
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
              body:
                decimal: 1
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A string given to add breaks type-match
    When I run "urn:urn-forge:contract-checking:operation:type-match-check" with:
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
            order:
              description: The order of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                total: decimal
              rules:
                - urn:urn-forge:core:rule:required:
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
                urn:urn-forge:core:operation:add:
                  left:
                    path: input.total
                  right:
                    string: "1"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Booleans given to less-than breaks type-match
    When I run "urn:urn-forge:contract-checking:operation:type-match-check" with:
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
            order:
              description: The order of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                total: decimal
              rules:
                - urn:urn-forge:core:rule:required:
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
                    value: boolean
                    rules: none
                    when: always
              rules: none
              body:
                urn:urn-forge:core:operation:less-than:
                  left:
                    boolean: true
                  right:
                    boolean: false
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A literal list of decimals with a word in it breaks type-match
    When I run "urn:urn-forge:contract-checking:operation:type-match-check" with:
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
            order:
              description: The order of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                total: decimal
              rules:
                - urn:urn-forge:core:rule:required:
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
                urn:urn-forge:core:operation:size:
                  list:
                    value:
                      definition:
                        urn:urn-forge:core:definition:list-of:
                          t: decimal
                      is:
                        - one
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A guard that gives a boolean keeps type-match
    When I run "urn:urn-forge:contract-checking:operation:type-match-check" with:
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
            order:
              description: The order of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                total: decimal
              rules:
                - urn:urn-forge:core:rule:required:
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
                - refused:
                    value: none
                    rules: none
                    when:
                      urn:urn-forge:core:operation:less-than:
                        left:
                          path: input.total
                        right:
                          decimal: 0
                - paid:
                    value: decimal
                    rules: none
                    when: otherwise
              rules: none
              body: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A guard that gives a decimal breaks type-match
    When I run "urn:urn-forge:contract-checking:operation:type-match-check" with:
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
            order:
              description: The order of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                total: decimal
              rules:
                - urn:urn-forge:core:rule:required:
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
                - refused:
                    value: none
                    rules: none
                    when:
                      decimal: 1
                - paid:
                    value: decimal
                    rules: none
                    when: otherwise
              rules: none
              body: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Two fails given to equals keeps type-match
    When I run "urn:urn-forge:contract-checking:operation:type-match-check" with:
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
            order:
              description: The order of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                total: decimal
              rules:
                - urn:urn-forge:core:rule:required:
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
                    value: boolean
                    rules: none
                    when: always
              rules: none
              body:
                urn:urn-forge:core:operation:equals:
                  left: &a1
                    urn:urn-forge:core:operation:fail:
                      because:
                        string: never
                  right: *a1
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A union value after its variant guard keeps type-match
    When I run "urn:urn-forge:contract-checking:operation:type-match-check" with:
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
            order:
              description: The order of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                total: decimal
                shape: urn:acme:billing:definition:shape
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - total
                      - shape
            shape:
              description: The shape of the scenario
              intent: Gives the body a union to read
              type: union
              type-parameters: none
              variants:
                circle: urn:acme:billing:definition:circle
                square: urn:acme:billing:definition:square
              tag: kind
              rules: none
            circle:
              description: The circle of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                radius: decimal
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - radius
            square:
              description: The square of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                side: decimal
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - side
          rules: none
          operations:
            total:
              description: Works out a value of an order
              intent: Gives the scenario a body to check
              type-parameters: none
              input: urn:acme:billing:definition:order
              outputs:
                - result:
                    value: urn:acme:billing:definition:circle
                    rules: none
                    when: always
              rules: none
              body:
                urn:urn-forge:core:operation:if:
                  condition:
                    urn:urn-forge:core:operation:equals:
                      left:
                        urn:urn-forge:core:operation:variant:
                          value:
                            path: input.shape
                      right:
                        string: circle
                  then:
                    path: input.shape
                  else:
                    urn:urn-forge:core:operation:fail:
                      because:
                        string: never
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A union value on the other side of its variant guard breaks type-match
    When I run "urn:urn-forge:contract-checking:operation:type-match-check" with:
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
            order:
              description: The order of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                total: decimal
                shape: urn:acme:billing:definition:shape
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - total
                      - shape
            shape:
              description: The shape of the scenario
              intent: Gives the body a union to read
              type: union
              type-parameters: none
              variants:
                circle: urn:acme:billing:definition:circle
                square: urn:acme:billing:definition:square
              tag: kind
              rules: none
            circle:
              description: The circle of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                radius: decimal
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - radius
            square:
              description: The square of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                side: decimal
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - side
          rules: none
          operations:
            total:
              description: Works out a value of an order
              intent: Gives the scenario a body to check
              type-parameters: none
              input: urn:acme:billing:definition:order
              outputs:
                - result:
                    value: urn:acme:billing:definition:circle
                    rules: none
                    when: always
              rules: none
              body:
                urn:urn-forge:core:operation:if:
                  condition:
                    urn:urn-forge:core:operation:equals:
                      left:
                        urn:urn-forge:core:operation:variant:
                          value:
                            path: input.shape
                      right:
                        string: circle
                  then:
                    urn:urn-forge:core:operation:fail:
                      because:
                        string: never
                  else:
                    path: input.shape
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A union value with no variant guard breaks type-match
    When I run "urn:urn-forge:contract-checking:operation:type-match-check" with:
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
            order:
              description: The order of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                total: decimal
                shape: urn:acme:billing:definition:shape
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - total
                      - shape
            shape:
              description: The shape of the scenario
              intent: Gives the body a union to read
              type: union
              type-parameters: none
              variants:
                circle: urn:acme:billing:definition:circle
                square: urn:acme:billing:definition:square
              tag: kind
              rules: none
            circle:
              description: The circle of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                radius: decimal
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - radius
            square:
              description: The square of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                side: decimal
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - side
          rules: none
          operations:
            total:
              description: Works out a value of an order
              intent: Gives the scenario a body to check
              type-parameters: none
              input: urn:acme:billing:definition:order
              outputs:
                - result:
                    value: urn:acme:billing:definition:circle
                    rules: none
                    when: always
              rules: none
              body:
                path: input.shape
      """
    Then the output is "result":
      """
      false
      """
