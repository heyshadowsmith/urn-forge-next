Feature: body-form-check
  True when no file of the set breaks the rule body-form.

  Scenario: A literal decimal of a word breaks body-form
    When I run "urn:urn-smith:contract-checking:operation:body-form-check" with:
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
            invoice:
              description: The invoice of the scenario
              intent: Gives the scenario a invoice
              type-parameters: none
              type: object
              properties:
                total: decimal
                note: string
              rules:
                - urn:urn-smith:core:rule:required:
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
                decimal: one
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A literal decimal of a number keeps body-form
    When I run "urn:urn-smith:contract-checking:operation:body-form-check" with:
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
            invoice:
              description: The invoice of the scenario
              intent: Gives the scenario a invoice
              type-parameters: none
              type: object
              properties:
                total: decimal
                note: string
              rules:
                - urn:urn-smith:core:rule:required:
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

  Scenario: A call to add keeps body-form
    When I run "urn:urn-smith:contract-checking:operation:body-form-check" with:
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
                urn:urn-smith:core:operation:add:
                  left:
                    path: input.total
                  right:
                    decimal: 1
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A let that binds a name keeps body-form
    When I run "urn:urn-smith:contract-checking:operation:body-form-check" with:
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
                let:
                  name: doubled
                  value:
                    urn:urn-smith:core:operation:multiply:
                      left:
                        path: input.total
                      right:
                        decimal: 2
                  in:
                    path: doubled
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A function given to sum keeps body-form
    When I run "urn:urn-smith:contract-checking:operation:body-form-check" with:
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
                lines:
                  urn:urn-smith:core:definition:list-of:
                    t: decimal
              rules:
                - urn:urn-smith:core:rule:required:
                    properties:
                      - total
                      - lines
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
                urn:urn-smith:core:operation:sum:
                  list:
                    path: input.lines
                  of:
                    each:
                      item: line
                    gives:
                      path: line
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A literal list of decimals keeps body-form
    When I run "urn:urn-smith:contract-checking:operation:body-form-check" with:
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
                urn:urn-smith:core:operation:size:
                  list:
                    value:
                      definition:
                        urn:urn-smith:core:definition:list-of:
                          t: decimal
                      is:
                        - 1
                        - 2
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A make of a definition keeps body-form
    When I run "urn:urn-smith:contract-checking:operation:body-form-check" with:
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
                shape: urn:acme:billing:definition:shape
              rules:
                - urn:urn-smith:core:rule:required:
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
                - urn:urn-smith:core:rule:required:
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
                - urn:urn-smith:core:rule:required:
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
                urn:urn-smith:core:operation:make:
                  definition: urn:acme:billing:definition:circle
                  properties:
                    radius:
                      path: input.total
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An if with a fail on one side keeps body-form
    When I run "urn:urn-smith:contract-checking:operation:body-form-check" with:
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
                urn:urn-smith:core:operation:if:
                  condition:
                    boolean: true
                  then:
                    decimal: 1
                  else:
                    urn:urn-smith:core:operation:fail:
                      because:
                        string: never
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A call by a name that is not a URN breaks body-form
    When I run "urn:urn-smith:contract-checking:operation:body-form-check" with:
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
                add:
                  left:
                    path: input.total
                  right:
                    decimal: 1
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A function where a value is needed breaks body-form
    When I run "urn:urn-smith:contract-checking:operation:body-form-check" with:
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
                urn:urn-smith:core:operation:add:
                  left:
                    each:
                      item: line
                    gives:
                      path: line
                  right:
                    decimal: 1
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A let with no in breaks body-form
    When I run "urn:urn-smith:contract-checking:operation:body-form-check" with:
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
                let:
                  name: x
                  value:
                    decimal: 1
      """
    Then the output is "result":
      """
      false
      """
