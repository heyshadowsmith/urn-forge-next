Feature: problems-of-set
  The problems that check finds in small contracts with one or two mistakes, each cut down to the parts that the problem needs.

  Scenario: Operations charge outputs item 2 is a kind with arguments
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:people: 2.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - decimal:
                    t: string
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/charge/outputs/1/decimal/t
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because an output has no key t
        fix: Remove t
        severity: error
        line: 73
        allowed: value, rules, when
      - file: shop.contract.yaml
        path: /operations/charge/outputs/1/decimal/value
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have value, because an output needs it
        fix: Add value, as the example does
        severity: error
        line: 72
        example: 'value: decimal'
      - file: shop.contract.yaml
        path: /operations/charge/outputs/1/decimal/rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because an output needs it
        fix: Add rules, as the example does
        severity: error
        line: 72
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /operations/charge/outputs/1/decimal/when
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have when, because an output needs it
        fix: Add when, as the example does
        severity: error
        line: 72
        example: 'when: otherwise'
      """

  Scenario: Definitions buyer-id identifies is none
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |-
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
          rules: none
          operations: none
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:people: 2.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
            buyer-id:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              identifies: none
              rules: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/buyer-id/identifies
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be the URN of a contract
        fix: Write urn:acme:people in place of none
        severity: error
        line: 24
      """

  Scenario: People cannot be read
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: "contract: ["
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 1
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                price: urn:acme:shop:definition:price
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
                - urn:acme:shop:rule:is-low:
                    limit: 3
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                code: urn:acme:shop:definition:code
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-pay
                cash: urn:acme:shop:definition:cash-pay
              rules: none
            sku:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}"
            day:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
            rate:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            buyer-id:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              identifies: urn:acme:people
              rules: none
            sale:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
                at: urn:acme:shop:definition:day
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            codes:
              description: A part of the shop
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:code
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
            prices:
              description: A part of the shop
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              keys: string
              values: decimal
              rules: none
            box:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
                all:
                  urn:urn-smith:core:definition:list-of:
                    t: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            boxes:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t:
                    urn:acme:shop:definition:box:
                      t: decimal
              type-parameters: none
              rules: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      - file: people.contract.yaml
        path: ''
        rule: urn:urn-smith:contract-checking:rule:valid-yaml
        message: Must have quotes around a text that starts with a bracket
        fix: 'Write contract: "["'
        severity: error
        line: 1
        found: 'contract: ['
      """

  Scenario: Output rule unknown
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |-
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
          rules: none
          operations: none
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                buyer: urn:acme:people:definition:person
              rules:
                - urn:acme:shop:rule:is-low:
                    limit: 3
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - charged:
                    value: urn:acme:shop:definition:price
                    rules:
                      - urn:urn-smith:core:rule:zebra: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/charge/outputs/1/charged/rules/0/urn:urn-smith:core:rule:zebra
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of a rule that exists
        fix: Remove this rule, or declare a rule that applies to output
        severity: error
        line: 89
        found: urn:urn-smith:core:rule:zebra
      """

  Scenario: Check with no boolean operation left
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules: none
            old-name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              deprecated: true
              rules: none
            old-list:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t: t
              type-parameters:
                t: any
              deprecated: true
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 1
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                price: urn:acme:shop:definition:price
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
                - urn:acme:shop:rule:is-low:
                    limit: 3
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                code: urn:acme:shop:definition:code
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-pay
                cash: urn:acme:shop:definition:cash-pay
              rules: none
            sku:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}"
            day:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
            rate:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            buyer-id:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              identifies: urn:acme:people
              rules: none
            sale:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
                at: urn:acme:shop:definition:day
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            codes:
              description: A part of the shop
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:code
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
            prices:
              description: A part of the shop
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              keys: string
              values: decimal
              rules: none
            box:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
                all:
                  urn:urn-smith:core:definition:list-of:
                    t: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            boxes:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t:
                    urn:acme:shop:definition:box:
                      t: decimal
              type-parameters: none
              rules: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:charge
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: string
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
            is-big:
              description: A part of the shop
              intent: Gives the scenario a part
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
      - file: shop.contract.yaml
        path: /rules/is-low/check
        rule: urn:urn-smith:contract-checking:rule:rule-check-gives-boolean
        message: Must name an operation whose only output is a boolean
        fix: Declare an operation whose only output is a boolean, and write its URN here
        severity: error
        line: 171
        found: urn:acme:shop:operation:charge
      - file: shop.contract.yaml
        path: /rules/is-low/failure-message
        rule: urn:urn-smith:contract-checking:rule:message-parameters
        message: Must not name {limit}, because the rule takes only price and buyer
        fix: Write words in place of {limit}
        severity: error
        line: 172
        found: Must be lower than {limit}
      - file: shop.contract.yaml
        path: /operations/charge/outputs/0/refused/when
        rule: urn:urn-smith:contract-checking:rule:condition-fits-operation
        message: Must name an operation that takes the same input and gives one boolean
        fix: Declare an operation with the input of charge whose only output is a boolean, and write its URN here
        severity: error
        line: 196
        found: urn:acme:shop:operation:is-refused
      """

  Scenario: Rules is-low applies-to is none
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules: none
            old-name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              deprecated: true
              rules: none
            old-list:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t: t
              type-parameters:
                t: any
              deprecated: true
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 1
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                price: urn:acme:shop:definition:price
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
                - urn:acme:shop:rule:is-low:
                    limit: 3
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                code: urn:acme:shop:definition:code
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-pay
                cash: urn:acme:shop:definition:cash-pay
              rules: none
            sku:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}"
            day:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
            rate:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            buyer-id:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              identifies: urn:acme:people
              rules: none
            sale:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
                at: urn:acme:shop:definition:day
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            codes:
              description: A part of the shop
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:code
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
            prices:
              description: A part of the shop
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              keys: string
              values: decimal
              rules: none
            box:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
                all:
                  urn:urn-smith:core:definition:list-of:
                    t: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            boxes:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t:
                    urn:acme:shop:definition:box:
                      t: decimal
              type-parameters: none
              rules: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to: none
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /rules/is-low
        rule: urn:urn-smith:contract-checking:rule:parse-rule-in-core
        message: Must have a check and places, since only the core holds rules that the parse enforces
        fix: Write the URN of an operation as check, and the kinds of the values as applies-to
        severity: error
        line: 166
        example: |-
          check: urn:acme:shop:operation:is-low-check
          applies-to:
            - object
      """

  Scenario: Operations charge input is card-pay
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |-
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
          rules: none
          operations: none
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                buyer: urn:acme:people:definition:person
              rules:
                - urn:acme:shop:rule:is-low:
                    limit: 3
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/charge/input
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write urn:acme:shop:definition:card-pay in place of card-pay
        severity: error
        line: 80
        found: card-pay
      """

  Scenario: Flow nested empty
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          definitions:
            cash-pay:
              properties: {code: urn:acme:shop:definition:code, flag: {}, more: [[a, b], [c]]}
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must be written in block style, one entry on each line
        fix: Write each entry on its own line, as the example does
        severity: error
        line: 3
        example: |-
          properties:
            code: urn:acme:shop:definition:code
            flag: none
            more:
              - - a
                - b
              - - c
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties/flag
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must not be empty, because flag needs a value
        fix: Write a value for flag, as the example does
        severity: error
        line: 3
        found: '{}'
        example: 'flag: string'
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties/more/0
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must be written in block style, one entry on each line
        fix: Write each entry on its own line, as the example does
        severity: error
        line: 3
        example: |-
          0:
            - a
            - b
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties/more/1
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must be written in block style, one entry on each line
        fix: Write each entry on its own line, as the example does
        severity: error
        line: 3
        example: |-
          1:
            - c
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties/more
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the name of a type, or a definition with its type arguments
        fix: Write a kind such as string, or the URN of a definition
        severity: error
        line: 3
        found: a list
        example: 'more: string'
      - file: shop.contract.yaml
        path: /definitions/cash-pay/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because a definition needs it
        fix: Add description, as the example does
        severity: error
        line: 2
        example: 'description: The code of an order'
      - file: shop.contract.yaml
        path: /definitions/cash-pay/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because a definition needs it
        fix: Add intent, as the example does
        severity: error
        line: 2
        example: 'intent: Names one order in each program'
      - file: shop.contract.yaml
        path: /definitions/cash-pay/type
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type, because a definition needs it
        fix: Add type, as the example does
        severity: error
        line: 2
        example: 'type: string'
      - file: shop.contract.yaml
        path: /definitions/cash-pay/type-parameters
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type-parameters, because a definition needs it
        fix: Add type-parameters, as the example does
        severity: error
        line: 2
        example: 'type-parameters: none'
      - file: shop.contract.yaml
        path: /definitions/cash-pay/rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a definition needs it
        fix: Add rules, as the example does
        severity: error
        line: 2
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        fix: Add contract, as the example does
        severity: error
        line: 1
        example: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        fix: Add uses, as the example does
        severity: error
        line: 1
        example: 'uses: none'
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        fix: Add rules, as the example does
        severity: error
        line: 1
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        fix: Add operations, as the example does
        severity: error
        line: 1
        example: 'operations: none'
      """

  Scenario: Contract namespace is nothing
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: null
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/namespace
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a string
        fix: Write one text
        severity: error
        line: 2
        found: nothing
      """

  Scenario: Contract version is none
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: none
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/version
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be a version of three numbers joined by points
        fix: Write a version such as 1.0.0
        severity: error
        line: 4
        example: 'version: 1.0.0'
      """

  Scenario: Definitions code has the extra key pattern
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
              pattern: "[a-z]"
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/pattern
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a definition has no key pattern
        fix: Remove pattern, and use the rule matches-pattern under rules
        severity: error
        line: 18
        example: |-
          rules:
            - urn:urn-smith:core:rule:matches-pattern:
                pattern: "[a-z]"
      """

  Scenario: Operations charge outputs item 1 refused when is an unknown part
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |-
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
          rules: none
          operations: none
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                buyer: urn:acme:people:definition:person
              rules:
                - urn:acme:shop:rule:is-low:
                    limit: 3
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:definition:zebra
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/charge/outputs/0/refused/when
        rule: urn:urn-smith:contract-checking:rule:right-section
        message: Must be always, otherwise or the URN of an operation that exists
        fix: Write urn:acme:shop:operation:is-refused, or declare an operation with the same input and one output, a boolean
        severity: error
        line: 85
        found: urn:acme:shop:definition:zebra
        allowed: always, otherwise, urn:acme:shop:operation:is-refused
      """

  Scenario: Contract namespace is none
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |-
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
          rules: none
          operations: none
        shop.contract.yaml: |-
          contract:
            namespace: none
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                price: urn:acme:shop:definition:price
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
                - urn:acme:shop:rule:is-low:
                    limit: 3
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/card-pay/properties/price
        rule: urn:urn-smith:contract-checking:rule:listed-contract
        message: Must be a contract that exists, and urn:acme:shop is not one
        fix: Write urn:none:shop in place of urn:acme:shop
        severity: error
        line: 17
        found: urn:acme:shop:definition:price
      """

  Scenario: Definitions pay variants is a map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:people: 2.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                buyer: urn:acme:people:definition:person
              rules:
                - urn:acme:shop:rule:is-low:
                    limit: 3
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                flag: boolean
              rules: none
            pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                x: y
              rules: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/pay/variants
        rule: urn:urn-smith:core:rule:at-least-entries
        message: Must have 2 or more variants
        fix: Add another variant, or use the type of the variant in place of the union
        severity: error
        line: 41
        found: only x
        example: |-
          variants:
            card: urn:acme:shop:definition:card-pay
            cash: urn:acme:shop:definition:cash-pay
      """

  Scenario: Definitions sale rules item 1 required-properties properties item 1 is idx
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            day:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
            sale:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - idx
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/sale/rules/0/urn:urn-smith:core:rule:required-properties/properties/0
        rule: urn:urn-smith:contract-checking:rule:known-property
        message: Must be a property of the object
        fix: Write id in place of idx
        severity: error
        line: 29
        allowed: id
        found: idx
      - file: shop.contract.yaml
        path: /definitions/sale/identifier
        rule: urn:urn-smith:contract-checking:rule:identifier-property
        message: Must name a required property of the object that is a string or a decimal
        fix: Name a string or a decimal property here, and in the rule required-properties
        severity: error
        line: 23
        found: id
      """

  Scenario: An open quote
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: '  description: "A part'
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: ''
        rule: urn:urn-smith:contract-checking:rule:valid-yaml
        message: Must have a quote at the end of a text that starts with a quote
        fix: Write the same quote at the end of the text
        severity: error
        line: 1
        found: 'description: "A part'
      """

  Scenario: Contract namespace is a long text
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/namespace
        rule: urn:urn-smith:core:rule:at-most-characters
        message: Must have 32 or fewer characters
        fix: Shorten the text to 32 or fewer characters
        severity: error
        line: 2
        found: word word word word word word word word word word word word word word word word ...
      - file: shop.contract.yaml
        path: /contract/namespace
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be lowercase words joined by hyphens, such as order-line
        fix: Write lowercase words joined by hyphens, such as order-line
        severity: error
        line: 2
        found: word word word word word word word word word word word word word word word word ...
      """

  Scenario: Operations is none
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions: none
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /rules/is-low/check
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of an operation that exists
        fix: Declare an operation whose input has the property value and one output, a boolean, then write its URN here
        severity: error
        line: 15
        found: urn:acme:shop:operation:is-low-check
        example: 'check: urn:acme:shop:operation:is-low-check'
      """

  Scenario: Definitions box type-parameters t has the name tx
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            box:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters:
                tx: any
              properties:
                item: t
                all:
                  urn:urn-smith:core:definition:list-of:
                    t: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            boxes:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t:
                    urn:acme:shop:definition:box:
                      t: decimal
              type-parameters: none
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/box/properties/item
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write one of the allowed types, or declare a definition and write its URN
        severity: error
        line: 17
        found: t
        allowed: string, decimal, boolean, tx, urn:acme:shop:definition:boxes
      - file: shop.contract.yaml
        path: /definitions/box/properties/all/urn:urn-smith:core:definition:list-of/t
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write one of the allowed types, or declare a definition and write its URN
        severity: error
        line: 20
        found: t
        allowed: string, decimal, boolean, tx, urn:acme:shop:definition:boxes
      - file: shop.contract.yaml
        path: /definitions/boxes/type/urn:urn-smith:core:definition:list-of/t/urn:acme:shop:definition:box
        rule: urn:urn-smith:contract-checking:rule:type-arguments-match
        message: Must give a type for tx and not give t, because urn:acme:shop:definition:box takes only tx
        fix: Rename t to tx
        severity: error
        line: 30
        example: |-
          t:
            urn:acme:shop:definition:box:
              tx: decimal
      """

  Scenario: Uses is none
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules: none
            old-name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              deprecated: true
              rules: none
            old-list:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t: t
              type-parameters:
                t: any
              deprecated: true
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 1
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                price: urn:acme:shop:definition:price
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
                - urn:acme:shop:rule:is-low:
                    limit: 3
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                code: urn:acme:shop:definition:code
                flag: boolean
              rules: none
            pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-pay
                cash: urn:acme:shop:definition:cash-pay
              rules: none
            sku:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}"
            day:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
            rate:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            buyer-id:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              identifies: urn:acme:people
              rules: none
            sale:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
                at: urn:acme:shop:definition:day
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            codes:
              description: A part of the shop
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:code
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
            prices:
              description: A part of the shop
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              keys: string
              values: decimal
              rules: none
            box:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
                all:
                  urn:urn-smith:core:definition:list-of:
                    t: t
              rules: none
            boxes:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t:
                    urn:acme:shop:definition:box:
                      t: decimal
              type-parameters: none
              rules: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/rules/0/urn:urn-smith:core:rule:at-most-characters
        rule: urn:urn-smith:contract-checking:rule:listed-contract
        message: Must list urn:urn-smith:core in uses with its version
        fix: 'Add urn:urn-smith:core: 0.1.0 to uses'
        severity: error
        line: 15
        found: urn:urn-smith:core:rule:at-most-characters
        example: |-
          uses:
            urn:urn-smith:core: 0.1.0
      - file: shop.contract.yaml
        path: /definitions/card-pay/properties/buyer
        rule: urn:urn-smith:contract-checking:rule:listed-contract
        message: Must list urn:acme:people in uses with its version
        fix: 'Add urn:acme:people: 2.1.0 to uses'
        severity: error
        line: 38
        found: urn:acme:people:definition:person
        example: |-
          uses:
            urn:acme:people: 2.1.0
      - file: shop.contract.yaml
        path: /definitions/buyer-id/identifies
        rule: urn:urn-smith:contract-checking:rule:identified-contract
        message: Must name a contract in uses that has a definition with an identifier
        fix: Remove identifies, or add an identifier to a definition of that contract
        severity: error
        line: 92
        found: urn:acme:people
      - file: shop.contract.yaml
        path: /definitions/cash-pay
        rule: urn:urn-smith:contract-checking:rule:stated-required-properties
        message: Must say which properties are required, because a property is optional until required-properties names it
        fix: Add required-properties with each property that cash-pay always has, or with none when each one can be missing
        severity: warning
        line: 45
        example: |-
          rules:
            - urn:urn-smith:core:rule:required-properties:
                properties:
                  - code
                  - flag
      - file: shop.contract.yaml
        path: /definitions/box
        rule: urn:urn-smith:contract-checking:rule:stated-required-properties
        message: Must say which properties are required, because a property is optional until required-properties names it
        fix: Add required-properties with each property that box always has, or with none when each one can be missing
        severity: warning
        line: 124
        example: |-
          rules:
            - urn:urn-smith:core:rule:required-properties:
                properties:
                  - item
                  - all
      """

  Scenario: Definitions code type is a deprecated generic part
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |-
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            old-list:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t: t
              type-parameters:
                t: any
              deprecated: true
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:acme:people:definition:old-list:
                  t: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - paid
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/rules/0/urn:urn-smith:core:rule:at-most-characters
        rule: urn:urn-smith:contract-checking:rule:listed-place
        message: Must be a rule for array, and this rule is for string
        fix: Write urn:urn-smith:core:rule:at-most-items in place of urn:urn-smith:core:rule:at-most-characters
        severity: error
        line: 19
        found: urn:urn-smith:core:rule:at-most-characters
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-items:
                count: 9
      - file: shop.contract.yaml
        path: /definitions/code/rules/1/urn:urn-smith:core:rule:one-of-choices
        rule: urn:urn-smith:contract-checking:rule:listed-place
        message: Must be a rule for array, and this rule is for boolean, decimal and string
        fix: Use one of the allowed rules, or use this rule at another place
        severity: error
        line: 21
        found: urn:urn-smith:core:rule:one-of-choices
        allowed: urn:urn-smith:core:rule:at-least-items, urn:urn-smith:core:rule:at-most-items, urn:urn-smith:core:rule:distinct-items
      - file: shop.contract.yaml
        path: /definitions/code/type/urn:acme:people:definition:old-list
        rule: urn:urn-smith:contract-checking:rule:deprecated-part
        message: Must not name urn:acme:people:definition:old-list, which its contract marks deprecated
        fix: Write the part that replaces urn:acme:people:definition:old-list, which the description of the parts tells
        severity: warning
        line: 15
        allowed: urn:acme:people:definition:person
      """

  Scenario: Property map with optional
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                flag:
                  type: string
                  optional: true
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties/flag/type
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be one type, and not a map with other names
        fix: 'Write flag: string, on one line, in place of the map'
        severity: error
        line: 25
        found: a map with type and optional
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties/flag/optional
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be one type, and not a map with other names
        fix: Declare a definition with these properties, and write its URN in place of the map
        severity: error
        line: 26
        found: a map with type and optional
      """

  Scenario: Definitions card-pay type is map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:people: 2.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              properties:
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/card-pay
        rule: urn:urn-smith:contract-checking:rule:structure-of-an-object
        message: Must have the type object, because it has properties
        fix: 'Write type: object in place of type: map'
        severity: error
        line: 18
        found: 'type: map'
      """

  Scenario: Definitions code type is arguments of a part with none
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:acme:shop:definition:code:
                  t: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/type/urn:acme:shop:definition:code
        rule: urn:urn-smith:contract-checking:rule:type-arguments-match
        message: Must not give t, because urn:acme:shop:definition:code takes no type parameters
        fix: Write only urn:acme:shop:definition:code, with no type arguments
        severity: error
        line: 14
      - file: shop.contract.yaml
        path: /definitions/code
        rule: urn:urn-smith:contract-checking:rule:acyclic-parts
        message: Must not reach the definition itself through other parts
        fix: Change one part of the chain so that it does not name the next part
        severity: error
        line: 10
        found: urn:acme:shop:definition:code -> urn:acme:shop:definition:code
      """

  Scenario: Definitions is none
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions: none
          rules: none
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/is-low-check/input
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write one of the allowed types, or declare a definition and write its URN
        severity: error
        line: 15
        found: urn:acme:shop:definition:low-in
        allowed: string, decimal, boolean
      - file: shop.contract.yaml
        path: /operations/is-refused/input
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write one of the allowed types, or declare a definition and write its URN
        severity: error
        line: 26
        found: urn:acme:shop:definition:card-pay
        allowed: string, decimal, boolean
      - file: shop.contract.yaml
        path: /operations/charge/input
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write one of the allowed types, or declare a definition and write its URN
        severity: error
        line: 37
        found: urn:acme:shop:definition:card-pay
        allowed: string, decimal, boolean
      - file: shop.contract.yaml
        path: /operations/charge/outputs/1/charged/value
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write one of the allowed types, or declare a definition and write its URN
        severity: error
        line: 44
        found: urn:acme:shop:definition:price
        allowed: string, decimal, boolean
      """

  Scenario: Definitions card-pay properties is a map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                x: y
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
                - urn:acme:shop:rule:is-low:
                    limit: 3
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/card-pay/properties/x
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write one of the allowed types, or declare a definition and write its URN
        severity: error
        line: 16
        found: y
        allowed: string, decimal, boolean, urn:acme:shop:definition:low-in
      - file: shop.contract.yaml
        path: /definitions/card-pay/rules/0/urn:urn-smith:core:rule:required-properties/properties/0
        rule: urn:urn-smith:contract-checking:rule:known-property
        message: Must be a property of the object
        fix: Name a property of the object, or add the property to it
        severity: error
        line: 20
        allowed: x
        found: price
      """

  Scenario: File with no domain and another name
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        notes.yaml: ""
      """
    Then the output is "result":
      """
      - file: notes.yaml
        path: ''
        rule: urn:urn-smith:contract-checking:rule:contract-file-name
        message: Must be named <domain>.contract.yaml
        fix: Rename the file to <domain>.contract.yaml
        severity: error
        line: 1
        found: notes.yaml
      """

  Scenario: A tab
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |2-
            code:
          	description: A part of the shop
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: ''
        rule: urn:urn-smith:contract-checking:rule:valid-yaml
        message: Must be indented with spaces, and not with a tab
        fix: Write 4 spaces at the start of the line in place of the tab
        severity: error
        line: 2
        found: 'description: A part of the shop'
      """

  Scenario: Line no colon
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |2-
              description A part
              intent: Gives the scenario a part
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: ''
        rule: urn:urn-smith:contract-checking:rule:valid-yaml
        message: Must be a key, a colon, a space and a value
        fix: 'Write description: A part'
        severity: error
        line: 1
        found: description A part
      """

  Scenario: Definitions code type is a kind map with arguments
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                map:
                  t: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/type/map
        rule: urn:urn-smith:contract-checking:rule:type-with-structure
        message: Must not be map alone, because only a definition says what is in it
        fix: 'Declare a definition with type: t under definitions, and write its URN in place of t'
        severity: error
        line: 14
      """

  Scenario: Uses an unknown contract with a word
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:stock: one
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-pay
                cash: urn:acme:shop:definition:cash-pay
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}"
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /uses/urn:acme:stock
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be a version of three numbers joined by points
        fix: Write a version such as 1.0.0
        severity: error
        line: 8
        found: one
        example: 'urn:acme:stock: 1.0.0'
      """

  Scenario: Rules is-low description is a list
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:people: 2.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description:
                - x
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /rules/is-low/description
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a string
        fix: Write one text
        severity: error
        line: 42
      """

  Scenario: Definitions day rules item 1 standard-format format is none
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            day:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/day/rules/0/urn:urn-smith:core:rule:standard-format/format
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be one of the allowed values
        fix: Write one of the allowed values in place of none
        severity: error
        line: 17
        allowed: date, date-time, time, uuid, email, uri
      """

  Scenario: Definitions sale properties id has the name idx
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            day:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
            sale:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                idx: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/sale/rules/0/urn:urn-smith:core:rule:required-properties/properties/0
        rule: urn:urn-smith:contract-checking:rule:known-property
        message: Must be a property of the object
        fix: Write idx in place of id
        severity: error
        line: 29
        allowed: idx
        found: id
      - file: shop.contract.yaml
        path: /definitions/sale/identifier
        rule: urn:urn-smith:contract-checking:rule:identifier-property
        message: Must name a required property of the object that is a string or a decimal
        fix: Name a string or a decimal property here, and in the rule required-properties
        severity: error
        line: 23
        found: id
      """

  Scenario: Number 1.00000000000000000000
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          definitions:
            price:
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 1.00000000000000000000
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/price/rules/0/urn:urn-smith:core:rule:at-least-bound/bound
        rule: urn:urn-smith:contract-checking:rule:plain-decimal
        message: Must be digits with an optional minus and fraction, in the shortest form, with at most 100000 digits
        fix: Write the number with digits, an optional minus and fraction, and no extra zeros
        severity: error
        line: 5
      """

  Scenario: Definitions low-in properties value has the name vaue
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |-
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
          rules: none
          operations: none
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                price: urn:acme:shop:definition:price
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
                - urn:acme:shop:rule:is-low:
                    limit: 3
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                vaue: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/card-pay/rules/1/urn:acme:shop:rule:is-low
        rule: urn:urn-smith:contract-checking:rule:listed-place
        message: Must be a rule whose check gets value, with the types of this place
        fix: Declare an object with the properties of the example, name value in its required-properties, and write its URN as the input of urn:acme:shop:operation:is-low-check
        severity: error
        line: 29
        found: urn:acme:shop:operation:is-low-check gets a map with vaue and limit
        example: |-
          properties:
            value: urn:acme:shop:definition:card-pay
      - file: shop.contract.yaml
        path: /definitions/low-in/rules/0/urn:urn-smith:core:rule:required-properties/properties/0
        rule: urn:urn-smith:contract-checking:rule:known-property
        message: Must be a property of the object
        fix: Write vaue in place of value
        severity: error
        line: 42
        allowed: vaue, limit
        found: value
      """

  Scenario: Operation rule unknown
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |-
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
          rules: none
          operations: none
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                buyer: urn:acme:people:definition:person
              rules:
                - urn:acme:shop:rule:is-low:
                    limit: 3
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules:
                - urn:urn-smith:core:rule:zebra: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/charge/rules/0/urn:urn-smith:core:rule:zebra
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of a rule that exists
        fix: Remove this rule, or declare a rule that applies to operation
        severity: error
        line: 91
        found: urn:urn-smith:core:rule:zebra
      """

  Scenario: Uses is an empty map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: "uses: {}"
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must be none when it is empty
        fix: 'Write uses: none'
        severity: error
        line: 1
        found: '{}'
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        fix: Add contract, as the example does
        severity: error
        line: 1
        example: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
      - file: shop.contract.yaml
        path: /definitions
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have definitions, because a contract file needs it
        fix: Add definitions, as the example does
        severity: error
        line: 1
        example: 'definitions: none'
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        fix: Add rules, as the example does
        severity: error
        line: 1
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        fix: Add operations, as the example does
        severity: error
        line: 1
        example: 'operations: none'
      """

  Scenario: Definitions cash-pay properties flag is the word dict
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                flag: dict
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties/flag
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write the map with the type of its values, as the example does
        severity: error
        line: 24
        found: dict
        example: |-
          prices:
            urn:urn-smith:core:definition:map-of:
              t: decimal
      """

  Scenario: Definitions box properties all list-of has the extra key pattern
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            box:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                all:
                  urn:urn-smith:core:definition:list-of:
                    pattern: "[a-z]"
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/box/properties/all/urn:urn-smith:core:definition:list-of/pattern
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be the URN of a part
        fix: Write the URN of a part, such as urn:acme:shop:definition:order
        severity: error
        line: 19
        found: '[a-z]'
      """

  Scenario: Property is required true
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                flag: boolean
              rules: none
              required: true
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/cash-pay/required
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a definition has no key required
        fix: Remove required, and name the properties in the rule required-properties under rules
        severity: error
        line: 26
        example: |-
          rules:
            - urn:urn-smith:core:rule:required-properties:
                properties:
                  - code
      """

  Scenario: Contract has the extra key minimum
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
            minimum: 3
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/minimum
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because the header of a contract has no key minimum
        fix: Remove minimum
        severity: error
        line: 7
        allowed: namespace, domain, version, description, intent
      """

  Scenario: Definitions code type is an unlisted part
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: urn:acme:stock:definition:level
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - paid
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/type
        rule: urn:urn-smith:contract-checking:rule:listed-contract
        message: Must list urn:acme:stock in uses with its version
        fix: Add urn:acme:stock with its version to uses
        severity: error
        line: 13
        found: urn:acme:stock:definition:level
      """

  Scenario: Definitions code type is a map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                x: y
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/type/x
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be one type, and not a map with other names
        fix: Declare a definition with these properties, and write its URN in place of the map
        severity: error
        line: 14
        found: a map with x
      """

  Scenario: Definitions code type-parameters is arguments of a part with none
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters:
                urn:acme:shop:definition:code:
                  t: string
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/type-parameters/urn:acme:shop:definition:code
        rule: urn:urn-smith:core:rule:matches-pattern
        message: 'Key "urn:acme:shop:definition:code": Must be lowercase words joined by hyphens, such as urn-acme-shop-definition-code'
        fix: Use urn-acme-shop-definition-code
        severity: error
        line: 15
      - file: shop.contract.yaml
        path: /definitions/code/type-parameters/urn:acme:shop:definition:code
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be any, or a list of kinds
        fix: Write none, because the rule takes no parameters
        severity: error
        line: 15
        found: a map with t
        example: |-
          rules:
            - urn:acme:shop:definition:code: none
      """

  Scenario: Definitions code type is union
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code
        rule: urn:urn-smith:contract-checking:rule:structure-of-a-union
        message: Must have variants, because its type is union
        fix: Add variants, as the example does
        severity: error
        line: 10
        example: |-
          variants:
            card: urn:acme:shop:definition:card-payment
            cash: urn:acme:shop:definition:cash-payment
      """

  Scenario: Operations charge outputs item 2 charged when is an unknown part
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:people: 2.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: urn:acme:shop:definition:zebra
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/charge/outputs
        rule: urn:urn-smith:contract-checking:rule:guards-in-order
        message: Must have an operation as the guard of each output but the last, and otherwise as the guard of the last
        fix: 'Write when: otherwise for charged'
        severity: error
        line: 59
        found: refused when urn:acme:shop:operation:is-refused, charged when urn:acme:shop:definition:zebra
      """

  Scenario: Generated names that clash
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions: none
          rules: none
          operations:
            delete:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: string
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/delete
        rule: urn:urn-smith:contract-checking:rule:free-generated-name
        message: Must not give the generated name delete, which is a word of JavaScript or TypeScript
        fix: Rename delete, such as delete-value, here and at each place that names it
        severity: error
        line: 11
      """

  Scenario: Definitions price type is the word pric
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: pric
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 1
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            prices:
              description: A part of the shop
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              keys: string
              values: decimal
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/price/type
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write urn:acme:shop:definition:prices in place of pric
        severity: error
        line: 13
        found: pric
      """

  Scenario: Definitions code is missing
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                code: urn:acme:shop:definition:code
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            codes:
              description: A part of the shop
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:code
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties/code
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write urn:acme:shop:definition:codes in place of urn:acme:shop:definition:code
        severity: error
        line: 16
        found: urn:acme:shop:definition:code
      - file: shop.contract.yaml
        path: /definitions/codes/items
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write one of the allowed types, or declare a definition and write its URN
        severity: error
        line: 25
        found: urn:acme:shop:definition:code
        allowed: string, decimal, boolean, urn:acme:shop:definition:cash-pay
      """

  Scenario: Rule check with two outputs
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |-
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
          rules: none
          operations: none
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                buyer: urn:acme:people:definition:person
              rules:
                - urn:acme:shop:rule:is-low:
                    limit: 3
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - no:
                    value: boolean
                    rules: none
                    when: urn:acme:shop:operation:is-fine
                - yes:
                    value: boolean
                    rules: none
                    when: otherwise
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-fine:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /rules/is-low/check
        rule: urn:urn-smith:contract-checking:rule:rule-check-gives-boolean
        message: Must name an operation whose only output is a boolean
        fix: Write one of the allowed operations
        severity: error
        line: 48
        allowed: urn:acme:shop:operation:is-refused, urn:acme:shop:operation:is-fine
        found: urn:acme:shop:operation:is-low-check
      """

  Scenario: No finite union
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                x: urn:acme:shop:definition:b
                y: urn:acme:shop:definition:c
              rules: none
            b:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                n: urn:acme:shop:definition:a
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - n
            c:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                n: urn:acme:shop:definition:a
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - n
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a
        rule: urn:urn-smith:contract-checking:rule:finite-definition
        message: 'Must have a finite value: a list, a map, an optional property or another variant must end each chain back to it'
        fix: Make a list, a map, an optional property or another variant end the chain
        severity: error
        line: 10
      - file: shop.contract.yaml
        path: /definitions/b
        rule: urn:urn-smith:contract-checking:rule:finite-definition
        message: 'Must have a finite value: a list, a map, an optional property or another variant must end each chain back to it'
        fix: Remove n from the properties of the rule required-properties, or give n the type of a list
        severity: error
        line: 19
        found: b must have n, which leads back to b
      - file: shop.contract.yaml
        path: /definitions/c
        rule: urn:urn-smith:contract-checking:rule:finite-definition
        message: 'Must have a finite value: a list, a map, an optional property or another variant must end each chain back to it'
        fix: Remove n from the properties of the rule required-properties, or give n the type of a list
        severity: error
        line: 30
        found: c must have n, which leads back to c
      """

  Scenario: Definitions buyer-id identifies is the core
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |-
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
          rules: none
          operations: none
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                price: urn:acme:shop:definition:price
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
            buyer-id:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              identifies: urn:urn-smith:core
              rules: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/buyer-id/identifies
        rule: urn:urn-smith:contract-checking:rule:identified-contract
        message: Must name a contract in uses that has a definition with an identifier
        fix: Write urn:acme:people in place of urn:urn-smith:core
        severity: error
        line: 35
        found: urn:urn-smith:core
      """

  Scenario: Required property of no object
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - code
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/rules/0/urn:urn-smith:core:rule:required-properties
        rule: urn:urn-smith:contract-checking:rule:listed-place
        message: Must be a rule for string, and this rule is for object
        fix: Use one of the allowed rules, or use this rule at another place
        severity: error
        line: 16
        found: urn:urn-smith:core:rule:required-properties
        allowed: urn:urn-smith:core:rule:one-of-choices, urn:urn-smith:core:rule:at-least-characters, urn:urn-smith:core:rule:at-most-characters, urn:urn-smith:core:rule:matches-pattern, urn:urn-smith:core:rule:standard-format
      """

  Scenario: An empty file
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: ""
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: ''
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map of the sections contract, uses, definitions, rules and operations, and lifecycles when the contract has one
        fix: Write it in the form of the example
        severity: error
        line: 1
        found: nothing
        example: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses: none
          definitions: none
          rules: none
          operations: none
      """

  Scenario: Contract domain is a text of 80 letters
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:contract-checking:rule:domain-matches-file
        message: Must be shop, the name of the file
        fix: Write shop in place of wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww, or rename the file to wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww.contract.yaml
        severity: error
        line: 3
        found: wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww
      """

  Scenario: Definitions price type is the word date
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: date
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/price/type
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write string in place of date, and add the rule standard-format
        severity: error
        line: 13
        found: date
        example: |-
          rules:
            - urn:urn-smith:core:rule:standard-format:
                format: date
      """

  Scenario: Definitions low-in properties value is none
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: none
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/low-in/properties/value
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type, and none is not one
        fix: Write the type of value, as the example does
        severity: error
        line: 16
        found: none
        example: 'value: string'
      """

  Scenario: Definitions box properties all list-of has the extra key body
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            box:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                all:
                  urn:urn-smith:core:definition:list-of:
                    t: t
                    body: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/box/properties/all/urn:urn-smith:core:definition:list-of
        rule: urn:urn-smith:contract-checking:rule:type-arguments-match
        message: Must not give body, because urn:urn-smith:core:definition:list-of takes only t
        fix: Remove body
        severity: error
        line: 18
        example: |-
          all:
            urn:urn-smith:core:definition:list-of:
              t: t
      - file: shop.contract.yaml
        path: /definitions/box/properties/all/urn:urn-smith:core:definition:list-of/body
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type, and none is not one
        fix: Write the type of body, as the example does
        severity: error
        line: 20
        found: none
        example: 'body: string'
      """

  Scenario: Definitions prices values is none
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            prices:
              description: A part of the shop
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              keys: string
              values: none
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/prices/values
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type, and none is not one
        fix: Write the type of values, as the example does
        severity: error
        line: 15
        found: none
        example: 'values: decimal'
      """

  Scenario: Definitions code type is a text with a space
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: size > 1
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/type
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be a type that exists
        fix: Write one of the allowed types, or declare a definition and write its URN
        severity: error
        line: 13
        found: size > 1
        allowed: string, decimal, boolean, object, array, map, union
      """

  Scenario: Uses core is none
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: none
          definitions:
            box:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                    t: t
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /uses/urn:urn-smith:core
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be the version of urn:urn-smith:core that is given
        fix: Write 0.1.0 in place of none
        severity: error
        line: 8
      """

  Scenario: Contract has the extra key required
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
            required:
              - price
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/required
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because the header of a contract has no key required
        fix: Remove required, and name the properties in the rule required-properties under rules
        severity: error
        line: 7
        example: |-
          rules:
            - urn:urn-smith:core:rule:required-properties:
                properties:
                  - price
      """

  Scenario: Contract is a map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            x: y
          uses:
            urn:acme:people: 2.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:acme:shop:rule:is-low:
                    limit: 3
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:code
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
            prices:
              description: A part of the shop
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              keys: string
              values: decimal
              rules: none
            box:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                    urn:acme:shop:definition:box:
                      t: decimal
              type-parameters: none
              rules: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/x
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because the header of a contract has no key x
        fix: Remove x
        severity: error
        line: 2
        allowed: namespace, domain, version, description, intent
      - file: shop.contract.yaml
        path: /contract/namespace
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have namespace, because the header of a contract needs it
        fix: Add namespace, as the example does
        severity: error
        line: 1
        example: 'namespace: acme'
      - file: shop.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have domain, because the header of a contract needs it
        fix: Add domain, as the example does
        severity: error
        line: 1
        example: 'domain: shop'
      - file: shop.contract.yaml
        path: /contract/version
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have version, because the header of a contract needs it
        fix: Add version, as the example does
        severity: error
        line: 1
        example: 'version: 1.0.0'
      - file: shop.contract.yaml
        path: /contract/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because the header of a contract needs it
        fix: Add description, as the example does
        severity: error
        line: 1
        example: 'description: The code of an order'
      - file: shop.contract.yaml
        path: /contract/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because the header of a contract needs it
        fix: Add intent, as the example does
        severity: error
        line: 1
        example: 'intent: Names one order in each program'
      """

  Scenario: Operations charge outputs item 1 is a kind with arguments
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:people: 2.1.0
          definitions:
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - decimal:
                    t: string
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/charge/outputs/0/decimal/t
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because an output has no key t
        fix: Remove t
        severity: error
        line: 50
        allowed: value, rules, when
      - file: shop.contract.yaml
        path: /operations/charge/outputs/0/decimal/value
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have value, because an output needs it
        fix: Add value, as the example does
        severity: error
        line: 49
        example: 'value: decimal'
      - file: shop.contract.yaml
        path: /operations/charge/outputs/0/decimal/rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because an output needs it
        fix: Add rules, as the example does
        severity: error
        line: 49
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /operations/charge/outputs/0/decimal/when
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have when, because an output needs it
        fix: Add when, as the example does
        severity: error
        line: 49
        example: 'when: urn:acme:shop:operation:is-refused'
      """

  Scenario: Contract is missing
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          uses:
            urn:acme:people: 2.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
            buyer-id:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules: none
            sale:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        fix: Add contract, as the example does
        severity: error
        line: 1
        example: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
      """

  Scenario: Definitions code rules item 1 is an unknown part
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:acme:shop:definition:zebra
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - paid
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/rules/0
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the URN of a rule that exists
        fix: Write one of the allowed URNs, or declare a rule under rules
        severity: error
        line: 16
        found: urn:acme:shop:definition:zebra
        allowed: urn:urn-smith:core:rule:one-of-choices, urn:urn-smith:core:rule:at-least-characters, urn:urn-smith:core:rule:at-most-characters, urn:urn-smith:core:rule:matches-pattern, urn:urn-smith:core:rule:standard-format
      """

  Scenario: Definitions code rules item 1 is a rule
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:people: 2.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:acme:shop:rule:is-low
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/rules/0
        rule: urn:urn-smith:core:rule:value-fits-type
        message: 'Must be one rule use: the URN of a rule with a colon, then its arguments or none'
        fix: Write a colon after the URN, then a value for limit
        severity: error
        line: 16
        found: urn:acme:shop:rule:is-low
        example: |-
          rules:
            - urn:acme:shop:rule:is-low:
                limit: 10
      """

  Scenario: Rules has the extra key size
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions: none
          rules:
            size: 3
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /rules/size
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map of the fields of a rule
        fix: Write it in the form of the example
        severity: error
        line: 10
        found: '3'
        example: |-
          size:
            description: An order that is paid has a payment
            intent: Keeps an order with no payment from being paid
            applies-to:
              - object
            check: urn:acme:shop:operation:paid-with-payment-check
            failure-message: An order that is paid must have a payment
            fix: Add the payment to the order
            severity: error
      """

  Scenario: Operations is-low-check outputs item 1 result when is a number
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:people: 2.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: 5
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/is-low-check/outputs/0/result/when
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be always, otherwise or the URN of an operation
        fix: Move the logic to an operation that takes the same input and gives one boolean, and write the URN of that operation here
        severity: error
        line: 60
        found: '5'
      """

  Scenario: Contract namespace is a number
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: 5
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/namespace
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a string
        fix: Write "5" with quotes
        severity: error
        line: 2
        found: '5'
      """

  Scenario: Definitions code type is array
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code
        rule: urn:urn-smith:contract-checking:rule:structure-of-an-array
        message: Must have items, because its type is array
        fix: Add items, as the example does
        severity: error
        line: 10
        example: 'items: string'
      """

  Scenario: Decimal with keys
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
              keys: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/price
        rule: urn:urn-smith:contract-checking:rule:structure-of-a-map
        message: Must not have keys, because its type is decimal
        fix: Remove keys
        severity: error
        line: 10
        found: 'type: decimal'
      """

  Scenario: Object with properties and items
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            day:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
            sale:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
              items: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/sale
        rule: urn:urn-smith:contract-checking:rule:structure-of-an-array
        message: Must not have items, because its type is object
        fix: Remove items
        severity: error
        line: 18
        found: 'type: object'
      """

  Scenario: Definitions code rules item 2 one-of-choices choices item 1 is a list
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - - x
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/rules/1/urn:urn-smith:core:rule:one-of-choices/choices/0
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a string for the parameter choices
        fix: Write one text in place of a list
        severity: error
        line: 20
        found: a list
      """

  Scenario: Definitions day rules item 1 standard-format format is dae
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            day:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: dae
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/day/rules/0/urn:urn-smith:core:rule:standard-format/format
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be one of the allowed values
        fix: Write date in place of dae
        severity: error
        line: 17
        found: dae
        allowed: date, date-time, time, uuid, email, uri
      """

  Scenario: Operations charge outputs item 1 refused when is always
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:people: 2.1.0
          definitions:
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: always
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/charge/outputs
        rule: urn:urn-smith:contract-checking:rule:guards-in-order
        message: Must have an operation as the guard of each output but the last, and otherwise as the guard of the last
        fix: Write the URN of an operation as the guard of refused
        severity: error
        line: 48
        found: refused when always, charged when otherwise
      """

  Scenario: Pattern [a-z
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            sku:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[a-z"
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/sku/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485) with at most 2000 steps
        fix: Write the pattern with no ^ at its start, no $ at its end, and only characters, classes such as [a-z], groups, | and repeats such as *, + and ?
        severity: error
        line: 17
        found: '[a-z'
      """

  Scenario: Contract is an empty map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: "contract: {}"
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must be a map of the five fields of the header
        fix: Write it in the form of the example
        severity: error
        line: 1
        found: '{}'
        example: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
      - file: shop.contract.yaml
        path: /contract/namespace
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have namespace, because the header of a contract needs it
        fix: Add namespace, as the example does
        severity: error
        line: 1
        example: 'namespace: acme'
      - file: shop.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have domain, because the header of a contract needs it
        fix: Add domain, as the example does
        severity: error
        line: 1
        example: 'domain: shop'
      - file: shop.contract.yaml
        path: /contract/version
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have version, because the header of a contract needs it
        fix: Add version, as the example does
        severity: error
        line: 1
        example: 'version: 1.0.0'
      - file: shop.contract.yaml
        path: /contract/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because the header of a contract needs it
        fix: Add description, as the example does
        severity: error
        line: 1
        example: 'description: The code of an order'
      - file: shop.contract.yaml
        path: /contract/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because the header of a contract needs it
        fix: Add intent, as the example does
        severity: error
        line: 1
        example: 'intent: Names one order in each program'
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        fix: Add uses, as the example does
        severity: error
        line: 1
        example: 'uses: none'
      - file: shop.contract.yaml
        path: /definitions
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have definitions, because a contract file needs it
        fix: Add definitions, as the example does
        severity: error
        line: 1
        example: 'definitions: none'
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        fix: Add rules, as the example does
        severity: error
        line: 1
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        fix: Add operations, as the example does
        severity: error
        line: 1
        example: 'operations: none'
      """

  Scenario: Contract domain is a text with a space
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: size > 1
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:contract-checking:rule:domain-matches-file
        message: Must be shop, the name of the file
        fix: Write shop in place of size > 1, or rename the file to size > 1.contract.yaml
        severity: error
        line: 3
        found: size > 1
      """

  Scenario: Rules is-low applies-to is map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:people: 2.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to: map
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /rules/is-low/applies-to
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a list of the kinds that the rule applies to
        fix: Write it in the form of the example
        severity: error
        line: 44
        found: map
        example: |-
          applies-to:
            - map
      """

  Scenario: Contract domain is none
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules: none
            old-name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              deprecated: true
              rules: none
            old-list:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t: t
              type-parameters:
                t: any
              deprecated: true
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: none
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 1
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                price: urn:acme:shop:definition:price
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
                - urn:acme:shop:rule:is-low:
                    limit: 3
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                code: urn:acme:shop:definition:code
                flag: boolean
              rules: none
            pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-pay
                cash: urn:acme:shop:definition:cash-pay
              rules: none
            sku:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}"
            day:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
            rate:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            buyer-id:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              identifies: urn:acme:people
              rules: none
            sale:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
                at: urn:acme:shop:definition:day
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            codes:
              description: A part of the shop
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:code
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
            prices:
              description: A part of the shop
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              keys: string
              values: decimal
              rules: none
            box:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
                all:
                  urn:urn-smith:core:definition:list-of:
                    t: t
              rules: none
            boxes:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t:
                    urn:acme:shop:definition:box:
                      t: decimal
              type-parameters: none
              rules: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:contract-checking:rule:domain-matches-file
        message: Must be shop, the name of the file
        fix: Write shop in place of none, or rename the file to none.contract.yaml
        severity: error
        line: 3
      """

  Scenario: Definitions sale identifier is none
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            day:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
            sale:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: none
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/sale/identifier
        rule: urn:urn-smith:contract-checking:rule:identifier-property
        message: Must name a required property of the object that is a string or a decimal
        fix: Write id in place of none
        severity: error
        line: 23
        allowed: id
      """

  Scenario: A name two times
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |2-
              type: string
              type: string
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: ''
        rule: urn:urn-smith:contract-checking:rule:valid-yaml
        message: Must not have the same name two times in one map
        fix: Rename this entry, or remove one of the two
        severity: error
        line: 2
        found: 'type: string'
      """

  Scenario: Two documents
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |2-
              rules: none
          ---
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: ''
        rule: urn:urn-smith:contract-checking:rule:valid-yaml
        message: Must be the only contract of the file
        fix: Remove the line with --- or ..., and write a second contract in its own file
        severity: error
        line: 2
        found: ---
      """

  Scenario: Aliases of aliases that grow without end
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          a: &a [x, x, x, x, x, x, x, x, x]
          b: &b [*a, *a, *a, *a, *a, *a, *a, *a, *a]
          c: &c [*b, *b, *b, *b, *b, *b, *b, *b, *b]
          d: [*c, *c, *c, *c, *c, *c, *c, *c, *c]
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: ''
        rule: urn:urn-smith:contract-checking:rule:valid-yaml
        message: Must not repeat aliases of aliases, because the value grows too large to read
        fix: Write the value itself in place of each alias
        severity: error
        line: 4
        found: 'd: [*c, *c, *c, *c, *c, *c, *c, *c, *c]'
      """

  Scenario: Last line with no colon
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |2-
            code:
            zone
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: ''
        rule: urn:urn-smith:contract-checking:rule:valid-yaml
        message: Must be a key, a colon, a space and a value
        fix: Write a colon, a space and a value after zone, or remove the line
        severity: error
        line: 2
        found: zone
      """

  Scenario: A bad file at the first line
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: "\tcontract:"
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: ''
        rule: urn:urn-smith:contract-checking:rule:valid-yaml
        message: Must be indented with spaces, and not with a tab
        fix: Write 0 spaces at the start of the line in place of the tab
        severity: error
        line: 1
        found: 'contract:'
      """

  Scenario: Chain with an unknown rule
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type: urn:acme:shop:definition:b
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:zebra: none
            b:
              description: A part of the shop
              intent: Gives the scenario a part
              type: urn:acme:shop:definition:a
              type-parameters: none
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/rules/0/urn:urn-smith:core:rule:zebra
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of a rule that exists
        fix: Write one of the allowed URNs, or declare a rule under rules
        severity: error
        line: 16
        found: urn:urn-smith:core:rule:zebra
        allowed: urn:urn-smith:core:rule:one-of-choices, urn:urn-smith:core:rule:at-least-bound, urn:urn-smith:core:rule:more-than-bound, urn:urn-smith:core:rule:at-most-bound, urn:urn-smith:core:rule:less-than-bound, urn:urn-smith:core:rule:at-most-fraction-digits, urn:urn-smith:core:rule:multiple-of-factor, urn:urn-smith:core:rule:at-least-characters, urn:urn-smith:core:rule:at-most-characters, urn:urn-smith:core:rule:matches-pattern, urn:urn-smith:core:rule:standard-format, urn:urn-smith:core:rule:at-least-items, urn:urn-smith:core:rule:at-most-items, urn:urn-smith:core:rule:distinct-items, urn:urn-smith:core:rule:at-least-entries, urn:urn-smith:core:rule:at-most-entries, urn:urn-smith:core:rule:required-properties
      - file: shop.contract.yaml
        path: /definitions/a
        rule: urn:urn-smith:contract-checking:rule:acyclic-parts
        message: Must not reach the definition itself through other parts
        fix: Change one part of the chain so that it does not name the next part
        severity: error
        line: 10
        found: urn:acme:shop:definition:a -> urn:acme:shop:definition:b -> urn:acme:shop:definition:a
      - file: shop.contract.yaml
        path: /definitions/b
        rule: urn:urn-smith:contract-checking:rule:acyclic-parts
        message: Must not reach the definition itself through other parts
        fix: Change one part of the chain so that it does not name the next part
        severity: error
        line: 17
        found: urn:acme:shop:definition:b -> urn:acme:shop:definition:a -> urn:acme:shop:definition:b
      """

  Scenario: Guard with two outputs
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |-
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
          rules: none
          operations: none
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 1
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                buyer: urn:acme:people:definition:person
              rules:
                - urn:acme:shop:rule:is-low:
                    limit: 3
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-odd
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
            is-odd:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - no:
                    value: boolean
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - yes:
                    value: boolean
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/charge/outputs/0/refused/when
        rule: urn:urn-smith:contract-checking:rule:condition-fits-operation
        message: Must name an operation that takes the same input and gives one boolean
        fix: Write urn:acme:shop:operation:is-refused in place of urn:acme:shop:operation:is-odd
        severity: error
        line: 87
        found: urn:acme:shop:operation:is-odd
      """

  Scenario: A domain that code cannot use
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        class.contract.yaml: |-
          contract:
            namespace: acme
            domain: class
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: class.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:contract-checking:rule:free-generated-name
        message: Must not give the generated name class, which is a word of JavaScript or TypeScript
        fix: Rename the part
        severity: error
        line: 3
        found: class
      """

  Scenario: A key that is a map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          uses:
            ? {a: b}
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must be none when it is empty
        fix: 'Write uses: none'
        severity: error
        line: 1
        found: '{}'
      - file: shop.contract.yaml
        path: /uses/{"a":"b"}
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a string
        fix: Write one text
        severity: error
        line: 2
      """

  Scenario: A key that is an alias
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            acme: 1.0.0
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /uses/acme
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be the URN of a contract
        fix: Write urn, the namespace and the domain of the contract, joined by colons
        severity: error
        line: 8
        found: acme
        example: |-
          uses:
            urn:urn-smith:core: 0.1.0
      """

  Scenario: Pattern ^[a-z
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            sku:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: ^[a-z
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/sku/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485) with at most 2000 steps
        fix: Write the pattern with no ^ at its start, no $ at its end, and only characters, classes such as [a-z], groups, | and repeats such as *, + and ?
        severity: error
        line: 17
        found: ^[a-z
      """

  Scenario: Rule with no check
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions: none
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: none
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /rules/is-low
        rule: urn:urn-smith:contract-checking:rule:parse-rule-in-core
        message: Must have a check and places, since only the core holds rules that the parse enforces
        fix: Write the URN of an operation as check, and the kinds of the values as applies-to
        severity: error
        line: 10
        example: |-
          check: urn:acme:shop:operation:is-low-check
          applies-to:
            - object
      """

  Scenario: File with no stem
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        .contract.yaml: |-
          contract:
            domain: shop
      """
    Then the output is "result":
      """
      - file: .contract.yaml
        path: ''
        rule: urn:urn-smith:contract-checking:rule:contract-file-name
        message: Must be named <domain>.contract.yaml
        fix: Rename the file to shop.contract.yaml
        severity: error
        line: 1
        found: .contract.yaml
      """

  Scenario: Price type and rule unknown
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: zebra
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:zebra: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/price/type
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write one of the allowed types, or declare a definition and write its URN
        severity: error
        line: 13
        found: zebra
        allowed: string, decimal, boolean, object, array, map, union
      - file: shop.contract.yaml
        path: /definitions/price/rules/0/urn:urn-smith:core:rule:zebra
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of a rule that exists
        fix: Write one of the allowed URNs, or declare a rule under rules
        severity: error
        line: 16
        found: urn:urn-smith:core:rule:zebra
        allowed: urn:urn-smith:core:rule:one-of-choices, urn:urn-smith:core:rule:at-least-bound, urn:urn-smith:core:rule:more-than-bound, urn:urn-smith:core:rule:at-most-bound, urn:urn-smith:core:rule:less-than-bound, urn:urn-smith:core:rule:at-most-fraction-digits, urn:urn-smith:core:rule:multiple-of-factor, urn:urn-smith:core:rule:at-least-characters, urn:urn-smith:core:rule:at-most-characters, urn:urn-smith:core:rule:matches-pattern, urn:urn-smith:core:rule:standard-format, urn:urn-smith:core:rule:at-least-items, urn:urn-smith:core:rule:at-most-items, urn:urn-smith:core:rule:distinct-items, urn:urn-smith:core:rule:at-least-entries, urn:urn-smith:core:rule:at-most-entries, urn:urn-smith:core:rule:required-properties
      """

  Scenario: Number 123456789012.50
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          definitions:
            price:
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 123456789012.50
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/price/rules/0/urn:urn-smith:core:rule:at-least-bound/bound
        rule: urn:urn-smith:contract-checking:rule:plain-decimal
        message: Must be digits with an optional minus and fraction, in the shortest form, with at most 100000 digits
        fix: Write 123456789012.5
        severity: error
        line: 5
        found: '123456789012.50'
      """

  Scenario: Definition with the name of a common word
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                flag: list
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            list:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties/flag
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write urn:acme:shop:definition:list in place of list
        severity: error
        line: 24
        found: list
      """

  Scenario: Type parameter misspelled
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            pack:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters:
                element: any
              properties:
                item: elemnt
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/pack/properties/item
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write element in place of elemnt
        severity: error
        line: 17
        found: elemnt
      """

  Scenario: Property map of two properties
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                flag:
                  first: string
                  last: string
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties/flag/first
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be one type, and not a map with other names
        fix: Declare a definition with these properties, and write its URN in place of the map
        severity: error
        line: 25
        found: a map with first and last
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties/flag/last
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be one type, and not a map with other names
        fix: Declare a definition with these properties, and write its URN in place of the map
        severity: error
        line: 26
        found: a map with first and last
      """

  Scenario: Union with one related
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules: none
            old-name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              deprecated: true
              rules: none
            old-list:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t: t
              type-parameters:
                t: any
              deprecated: true
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 1
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                price: urn:acme:shop:definition:price
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
                - urn:acme:shop:rule:is-low:
                    limit: 3
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                code: urn:acme:shop:definition:code
                flag: boolean
              rules: none
            pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-pay
                cash: urn:acme:shop:definition:cash-pay
              rules: none
            sku:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}"
            day:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
            rate:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            buyer-id:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              identifies: urn:acme:people
              rules: none
            sale:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
                at: urn:acme:shop:definition:day
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            codes:
              description: A part of the shop
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:code
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
            prices:
              description: A part of the shop
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              keys: string
              values: decimal
              rules: none
            box:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
                all:
                  urn:urn-smith:core:definition:list-of:
                    t: t
              rules: none
            boxes:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t:
                    urn:acme:shop:definition:box:
                      t: decimal
              type-parameters: none
              rules: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - limit
            in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              rules: none
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/in
        rule: urn:urn-smith:contract-checking:rule:structure-of-a-union
        message: Must have variants, because its type is union
        fix: Add variants, as the example does
        severity: error
        line: 161
        example: |-
          variants:
            card: urn:acme:shop:definition:card-payment
            cash: urn:acme:shop:definition:cash-payment
      """

  Scenario: Map with keys and properties
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            prices:
              description: A part of the shop
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              rules: none
              properties:
                a: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/prices
        rule: urn:urn-smith:contract-checking:rule:structure-of-an-object
        message: Must have the type object, because it has properties
        fix: 'Write type: object in place of type: map'
        severity: error
        line: 9
        found: 'type: map'
      """

  Scenario: Two identified contracts
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |-
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
          rules: none
          operations: none
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                price: urn:acme:shop:definition:price
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
            buyer-id:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              identifies: urn:acme:shp
              rules: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/buyer-id/identifies
        rule: urn:urn-smith:contract-checking:rule:identified-contract
        message: Must name a contract in uses that has a definition with an identifier
        fix: Write urn:acme:people in place of urn:acme:shp
        severity: error
        line: 35
        found: urn:acme:shp
      """

  Scenario: Generic guard
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |-
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
          rules: none
          operations: none
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 1
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                buyer: urn:acme:people:definition:person
              rules:
                - urn:acme:shop:rule:is-low:
                    limit: 3
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-any
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
            is-any:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters:
                t: any
              input: t
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/charge/outputs/0/refused/when
        rule: urn:urn-smith:contract-checking:rule:condition-fits-operation
        message: Must name an operation that takes the same input and gives one boolean
        fix: Write urn:acme:shop:operation:is-refused in place of urn:acme:shop:operation:is-any
        severity: error
        line: 87
        found: urn:acme:shop:operation:is-any
      """

  Scenario: A finite union
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules: none
            old-name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              deprecated: true
              rules: none
            old-list:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t: t
              type-parameters:
                t: any
              deprecated: true
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 1
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                price: urn:acme:shop:definition:price
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
                - urn:acme:shop:rule:is-low:
                    limit: 3
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                code: urn:acme:shop:definition:code
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-pay
                cash: urn:acme:shop:definition:cash-pay
              rules: none
            sku:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}"
            day:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
            rate:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            buyer-id:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              identifies: urn:acme:people
              rules: none
            sale:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
                at: urn:acme:shop:definition:day
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            codes:
              description: A part of the shop
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:code
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
            prices:
              description: A part of the shop
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              keys: string
              values: decimal
              rules: none
            box:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
                all:
                  urn:urn-smith:core:definition:list-of:
                    t: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            boxes:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t:
                    urn:acme:shop:definition:box:
                      t: decimal
              type-parameters: none
              rules: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - limit
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                x: urn:acme:shop:definition:b
                y: urn:acme:shop:definition:c
              rules: none
            b:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                n: urn:acme:shop:definition:a
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - n
            c:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                n: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - n
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      []
      """

  Scenario: No finite value in a definition of an object
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type: urn:acme:shop:definition:b
              type-parameters: none
              rules: none
            b:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                n: urn:acme:shop:definition:a
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - n
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a
        rule: urn:urn-smith:contract-checking:rule:finite-definition
        message: 'Must have a finite value: a list, a map, an optional property or another variant must end each chain back to it'
        fix: Make a list, a map, an optional property or another variant end the chain
        severity: error
        line: 10
      - file: shop.contract.yaml
        path: /definitions/b
        rule: urn:urn-smith:contract-checking:rule:finite-definition
        message: 'Must have a finite value: a list, a map, an optional property or another variant must end each chain back to it'
        fix: Remove n from the properties of the rule required-properties, or give n the type of a list
        severity: error
        line: 16
        found: b must have n, which leads back to b
      """

  Scenario: Number 1234567890123.50
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          definitions:
            price:
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 1234567890123.50
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/price/rules/0/urn:urn-smith:core:rule:at-least-bound/bound
        rule: urn:urn-smith:contract-checking:rule:plain-decimal
        message: Must be digits with an optional minus and fraction, in the shortest form, with at most 100000 digits
        fix: Write the number with digits, an optional minus and fraction, and no extra zeros
        severity: error
        line: 5
      """

  Scenario: Number 1e30
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          definitions:
            price:
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 1e+30
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/price/rules/0/urn:urn-smith:core:rule:at-least-bound/bound
        rule: urn:urn-smith:contract-checking:rule:plain-decimal
        message: Must be digits with an optional minus and fraction, in the shortest form, with at most 100000 digits
        fix: Write the number with digits, an optional minus and fraction, and no extra zeros
        severity: error
        line: 5
      """

  Scenario: Line escape
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: '    description: "[0-9] \d+"'
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: ''
        rule: urn:urn-smith:contract-checking:rule:valid-yaml
        message: Must write each backslash two times in a text with double quotes
        fix: 'Write description: "[0-9] \\d+"'
        severity: error
        line: 1
        found: 'description: "[0-9] \d+"'
      """

  Scenario: Own deprecated part
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules: none
            old-name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              deprecated: true
              rules: none
            old-list:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t: t
              type-parameters:
                t: any
              deprecated: true
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
              deprecated: true
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 1
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                price: urn:acme:shop:definition:price
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
                - urn:acme:shop:rule:is-low:
                    limit: 3
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                code: urn:acme:shop:definition:code
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-pay
                cash: urn:acme:shop:definition:cash-pay
              rules: none
            sku:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}"
            day:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
            rate:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            buyer-id:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              identifies: urn:acme:people
              rules: none
            sale:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
                at: urn:acme:shop:definition:day
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            codes:
              description: A part of the shop
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:code
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
            prices:
              description: A part of the shop
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              keys: string
              values: decimal
              rules: none
            box:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
                all:
                  urn:urn-smith:core:definition:list-of:
                    t: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            boxes:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t:
                    urn:acme:shop:definition:box:
                      t: decimal
              type-parameters: none
              rules: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Uses is a map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            x: y
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /uses/x
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be the URN of a contract
        fix: Write urn, the namespace and the domain of the contract, joined by colons
        severity: error
        line: 8
        found: x
        example: |-
          uses:
            urn:urn-smith:core: 0.1.0
      """

  Scenario: Pay is an object
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules: none
            old-name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              deprecated: true
              rules: none
            old-list:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t: t
              type-parameters:
                t: any
              deprecated: true
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 1
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                price: urn:acme:shop:definition:price
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
                - urn:acme:shop:rule:is-low:
                    limit: 3
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                code: urn:acme:shop:definition:code
                flag: boolean
              rules: none
            pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              rules: none
            sku:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}"
            day:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
            rate:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            buyer-id:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              identifies: urn:acme:people
              rules: none
            sale:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
                at: urn:acme:shop:definition:day
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            codes:
              description: A part of the shop
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:code
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
            prices:
              description: A part of the shop
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              keys: string
              values: decimal
              rules: none
            box:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
                all:
                  urn:urn-smith:core:definition:list-of:
                    t: t
              rules: none
            boxes:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t:
                    urn:acme:shop:definition:box:
                      t: decimal
              type-parameters: none
              rules: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/pay
        rule: urn:urn-smith:contract-checking:rule:structure-of-an-object
        message: Must have properties, because its type is object
        fix: Add properties, as the example does
        severity: error
        line: 56
        example: |-
          properties:
            code: string
            total: decimal
      """

  Scenario: Object with keys
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            day:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
            sale:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
              keys: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/sale
        rule: urn:urn-smith:contract-checking:rule:structure-of-a-map
        message: Must not have keys, because its type is object
        fix: Remove keys
        severity: error
        line: 18
        found: 'type: object'
      """

  Scenario: File with another name
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml.txt: |-
          contract:
            domain: shop
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml.txt
        path: ''
        rule: urn:urn-smith:contract-checking:rule:contract-file-name
        message: Must be named <domain>.contract.yaml
        fix: Rename the file to shop.contract.yaml
        severity: error
        line: 1
        found: shop.contract.yaml.txt
      """

  Scenario: Guard with another type argument
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            box:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                all:
                  urn:urn-smith:core:definition:list-of:
                    t: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
          rules: none
          operations:
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input:
                urn:acme:shop:definition:box:
                  t: string
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-odd
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
            is-odd:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input:
                urn:acme:shop:definition:box:
                  t: decimal
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/charge/outputs/0/refused/when
        rule: urn:urn-smith:contract-checking:rule:condition-fits-operation
        message: Must name an operation that takes the same input and gives one boolean
        fix: Declare an operation with the input of charge whose only output is a boolean, and write its URN here
        severity: error
        line: 44
        found: urn:acme:shop:operation:is-odd
      """

  Scenario: An anchor and its alias
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules: none
            old-name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              deprecated: true
              rules: none
            old-list:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t: t
              type-parameters:
                t: any
              deprecated: true
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: &part A part of the shop
            intent: *part
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 1
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                price: urn:acme:shop:definition:price
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
                - urn:acme:shop:rule:is-low:
                    limit: 3
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                code: urn:acme:shop:definition:code
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-pay
                cash: urn:acme:shop:definition:cash-pay
              rules: none
            sku:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}"
            day:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:standard-format:
                    format: date
            rate:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            buyer-id:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              identifies: urn:acme:people
              rules: none
            sale:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: string
                at: urn:acme:shop:definition:day
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            codes:
              description: A part of the shop
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:code
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
            prices:
              description: A part of the shop
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              keys: string
              values: decimal
              rules: none
            box:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
                all:
                  urn:urn-smith:core:definition:list-of:
                    t: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            boxes:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                urn:urn-smith:core:definition:list-of:
                  t:
                    urn:acme:shop:definition:box:
                      t: decimal
              type-parameters: none
              rules: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            charge:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:shop:operation:is-refused
                - charged:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Broken check and no argument
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |-
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
          rules: none
          operations: none
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                price: urn:acme:shop:definition:price
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
                - urn:acme:shop:rule:is-low: none
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: string
                    rules: none
                    when: always
              rules: none
            is-refused:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:card-pay
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/card-pay/rules/1/urn:acme:shop:rule:is-low
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must give limit, which the rule needs
        fix: Add limit with a value
        severity: error
        line: 29
        example: |-
          rules:
            - urn:acme:shop:rule:is-low:
                limit: 10
      - file: shop.contract.yaml
        path: /rules/is-low/check
        rule: urn:urn-smith:contract-checking:rule:rule-check-gives-boolean
        message: Must name an operation whose only output is a boolean
        fix: Write urn:acme:shop:operation:is-refused in place of urn:acme:shop:operation:is-low-check
        severity: error
        line: 48
        found: urn:acme:shop:operation:is-low-check
      """

  Scenario: Three bounds that cross
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 9
                - urn:urn-smith:core:rule:more-than-bound:
                    bound: 3
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 1
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/price/rules
        rule: urn:urn-smith:contract-checking:rule:one-bound-per-side
        message: Must have at most one lower and one upper bound for each measure
        fix: Keep one bound on each side and remove the others
        severity: error
        line: 15
        found: at-least-bound 9, more-than-bound 3, at-most-bound 1
      - file: shop.contract.yaml
        path: /definitions/price/rules
        rule: urn:urn-smith:contract-checking:rule:bounds-in-order
        message: Must have each lower bound at most its upper bound, and below it when either is exclusive
        fix: Lower the lower bound or raise the upper bound
        severity: error
        line: 15
        found: at-least-bound 9, more-than-bound 3, at-most-bound 1
      """

  Scenario: Definitions code rules item 2 one-of-choices choices is a number
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
                - urn:urn-smith:core:rule:one-of-choices:
                    choices: 5
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/rules/1/urn:urn-smith:core:rule:one-of-choices/choices
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a list for the parameter choices
        fix: Write choices as a list, with a dash before each item
        severity: error
        line: 19
        found: '5'
        example: |-
          rules:
            - urn:urn-smith:core:rule:one-of-choices:
                choices:
                  - "5"
      """

  Scenario: Definitions code rules item 2 one-of-choices choices is a map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      x: y
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/rules/1/urn:urn-smith:core:rule:one-of-choices/choices
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a list for the parameter choices
        fix: Write choices as a list, with a dash before each item
        severity: error
        line: 19
        found: a map with x
        example: |-
          rules:
            - urn:urn-smith:core:rule:one-of-choices:
                choices:
                  - x
      """

  Scenario: Definitions price type is a map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type:
                x: y
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/price/type/x
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be one type, and not a map with other names
        fix: Declare a definition with these properties, and write its URN in place of the map
        severity: error
        line: 14
        found: a map with x
      """

  Scenario: Definitions rate rules item 1 at-most-fraction-digits digits is a negative number
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            rate:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: -1
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/rate/rules/0/urn:urn-smith:core:rule:at-most-fraction-digits/digits
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: 'Must keep the rules of its type: Must be at least 0'
        fix: Change digits so that it keeps the rule that the message names
        severity: error
        line: 17
        found: '-1'
      """

  Scenario: An unknown part with arguments
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - paid
            cash-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                flag:
                  urn:acme:shop:definition:bx:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            box:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                    t: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties/flag/urn:acme:shop:definition:bx
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write urn:acme:shop:definition:box in place of urn:acme:shop:definition:bx
        severity: error
        line: 26
      """

  Scenario: Check that names a definition
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |-
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
          rules: none
          operations: none
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - paid
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                price: urn:acme:shop:definition:price
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:definition:code
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /rules/is-low/check
        rule: urn:urn-smith:contract-checking:rule:right-section
        message: Must be the URN of an operation that exists
        fix: Write urn:acme:shop:operation:is-low-check in place of urn:acme:shop:definition:code
        severity: error
        line: 55
        found: urn:acme:shop:definition:code
      """

  Scenario: Argument with two broken rules
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            rate:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: -1.5
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/rate/rules/0/urn:urn-smith:core:rule:at-most-fraction-digits/digits
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: 'Must keep the rules of its type: Must have at most 0 digits after the point'
        fix: Change digits so that it keeps the rule that the message names
        severity: error
        line: 17
        found: '-1.5'
      - file: shop.contract.yaml
        path: /definitions/rate/rules/0/urn:urn-smith:core:rule:at-most-fraction-digits/digits
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: 'Must keep the rules of its type: Must be at least 0'
        fix: Change digits so that it keeps the rule that the message names
        severity: error
        line: 17
        found: '-1.5'
      """

  Scenario: Definitions code rules item 1 at-most-characters count is an empty map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          definitions:
            code:
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: {}
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/rules/0/urn:urn-smith:core:rule:at-most-characters/count
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must not be empty, because the rule needs count
        fix: Write it in the form of the example
        severity: error
        line: 5
        found: '{}'
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-characters:
                count: 10
      - file: shop.contract.yaml
        path: /definitions/code/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because a definition needs it
        fix: Add description, as the example does
        severity: error
        line: 2
        example: 'description: The code of an order'
      - file: shop.contract.yaml
        path: /definitions/code/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because a definition needs it
        fix: Add intent, as the example does
        severity: error
        line: 2
        example: 'intent: Names one order in each program'
      - file: shop.contract.yaml
        path: /definitions/code/type
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type, because a definition needs it
        fix: Add type, as the example does
        severity: error
        line: 2
        example: 'type: string'
      - file: shop.contract.yaml
        path: /definitions/code/type-parameters
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type-parameters, because a definition needs it
        fix: Add type-parameters, as the example does
        severity: error
        line: 2
        example: 'type-parameters: none'
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        fix: Add contract, as the example does
        severity: error
        line: 1
        example: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        fix: Add uses, as the example does
        severity: error
        line: 1
        example: 'uses: none'
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        fix: Add rules, as the example does
        severity: error
        line: 1
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        fix: Add operations, as the example does
        severity: error
        line: 1
        example: 'operations: none'
      """

  Scenario: Uses core is an empty map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          uses:
            urn:urn-smith:core: {}
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /uses/urn:urn-smith:core
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must not be empty, because urn:urn-smith:core needs a value
        fix: Write a value for urn:urn-smith:core, as the example does
        severity: error
        line: 2
        found: '{}'
        example: |-
          uses:
            urn:urn-smith:core: 0.1.0
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        fix: Add contract, as the example does
        severity: error
        line: 1
        example: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
      - file: shop.contract.yaml
        path: /definitions
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have definitions, because a contract file needs it
        fix: Add definitions, as the example does
        severity: error
        line: 1
        example: 'definitions: none'
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        fix: Add rules, as the example does
        severity: error
        line: 1
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        fix: Add operations, as the example does
        severity: error
        line: 1
        example: 'operations: none'
      """

  Scenario: Definitions low-in properties limit is missing
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |-
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            person:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                id: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
          rules: none
          operations: none
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                price: urn:acme:shop:definition:price
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
                - urn:acme:shop:rule:is-low:
                    limit: 3
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:card-pay
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/card-pay/rules/1/urn:acme:shop:rule:is-low/limit
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must not give limit, because the rule takes no parameters
        fix: Write none in place of the arguments, as the example does
        severity: error
        line: 30
        found: '3'
        example: |-
          rules:
            - urn:acme:shop:rule:is-low: none
      - file: shop.contract.yaml
        path: /definitions/low-in/rules/0/urn:urn-smith:core:rule:required-properties/properties/1
        rule: urn:urn-smith:contract-checking:rule:known-property
        message: Must be a property of the object
        fix: Name a property of the object, or add the property to it
        severity: error
        line: 42
        allowed: value
        found: limit
      - file: shop.contract.yaml
        path: /rules/is-low/failure-message
        rule: urn:urn-smith:contract-checking:rule:message-parameters
        message: Must not name {limit}, because the rule takes no parameters
        fix: Write words in place of {limit}
        severity: error
        line: 50
        found: Must be lower than {limit}
      """

  Scenario: Choice two times
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 9
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - open
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/rules/1/urn:urn-smith:core:rule:one-of-choices/choices
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: 'Must keep the rules of its type: Must not have an item two times'
        fix: Remove one open from choices
        severity: error
        line: 19
        found: open, two times
      """

  Scenario: Pattern \d+
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            sku:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: \d+
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/sku/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        fix: Write "[0-9]+"
        severity: error
        line: 17
        found: \d+
      """

  Scenario: Definitions code rules item 1 at-most-characters is an empty map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          definitions:
            code:
              rules:
                - urn:urn-smith:core:rule:at-most-characters: {}
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/rules/0/urn:urn-smith:core:rule:at-most-characters
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must be none, or a map from the name of each parameter of the rule to its value
        fix: Write it in the form of the example
        severity: error
        line: 4
        found: '{}'
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-characters:
                count: 10
      - file: shop.contract.yaml
        path: /definitions/code/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because a definition needs it
        fix: Add description, as the example does
        severity: error
        line: 2
        example: 'description: The code of an order'
      - file: shop.contract.yaml
        path: /definitions/code/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because a definition needs it
        fix: Add intent, as the example does
        severity: error
        line: 2
        example: 'intent: Names one order in each program'
      - file: shop.contract.yaml
        path: /definitions/code/type
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type, because a definition needs it
        fix: Add type, as the example does
        severity: error
        line: 2
        example: 'type: string'
      - file: shop.contract.yaml
        path: /definitions/code/type-parameters
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type-parameters, because a definition needs it
        fix: Add type-parameters, as the example does
        severity: error
        line: 2
        example: 'type-parameters: none'
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        fix: Add contract, as the example does
        severity: error
        line: 1
        example: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        fix: Add uses, as the example does
        severity: error
        line: 1
        example: 'uses: none'
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        fix: Add rules, as the example does
        severity: error
        line: 1
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        fix: Add operations, as the example does
        severity: error
        line: 1
        example: 'operations: none'
      """

  Scenario: Definitions box properties all list-of is an empty map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          definitions:
            box:
              properties:
                all:
                  urn:urn-smith:core:definition:list-of: {}
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/box/properties/all/urn:urn-smith:core:definition:list-of
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must be a map that gives each type parameter its type
        fix: Write it in the form of the example
        severity: error
        line: 5
        found: '{}'
        example: |-
          all:
            urn:urn-smith:core:definition:list-of:
              t: string
      - file: shop.contract.yaml
        path: /definitions/box/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because a definition needs it
        fix: Add description, as the example does
        severity: error
        line: 2
        example: 'description: The code of an order'
      - file: shop.contract.yaml
        path: /definitions/box/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because a definition needs it
        fix: Add intent, as the example does
        severity: error
        line: 2
        example: 'intent: Names one order in each program'
      - file: shop.contract.yaml
        path: /definitions/box/type
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type, because a definition needs it
        fix: Add type, as the example does
        severity: error
        line: 2
        example: 'type: string'
      - file: shop.contract.yaml
        path: /definitions/box/type-parameters
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type-parameters, because a definition needs it
        fix: Add type-parameters, as the example does
        severity: error
        line: 2
        example: 'type-parameters: none'
      - file: shop.contract.yaml
        path: /definitions/box/rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a definition needs it
        fix: Add rules, as the example does
        severity: error
        line: 2
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        fix: Add contract, as the example does
        severity: error
        line: 1
        example: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        fix: Add uses, as the example does
        severity: error
        line: 1
        example: 'uses: none'
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        fix: Add rules, as the example does
        severity: error
        line: 1
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        fix: Add operations, as the example does
        severity: error
        line: 1
        example: 'operations: none'
      """

  Scenario: Definitions code rules item 2 one-of-choices choices item 1 is an empty map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          definitions:
            code:
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - {}
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/rules/1/urn:urn-smith:core:rule:one-of-choices/choices/0
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must not be empty
        fix: Write a value, or remove it
        severity: error
        line: 7
        found: '{}'
      - file: shop.contract.yaml
        path: /definitions/code/rules/0/urn:urn-smith:core:rule:at-most-characters
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be none, or a map from the name of each parameter of the rule to its value
        fix: Give a value for count
        severity: error
        line: 4
        found: nothing
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-characters:
                count: 10
      - file: shop.contract.yaml
        path: /definitions/code/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because a definition needs it
        fix: Add description, as the example does
        severity: error
        line: 2
        example: 'description: The code of an order'
      - file: shop.contract.yaml
        path: /definitions/code/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because a definition needs it
        fix: Add intent, as the example does
        severity: error
        line: 2
        example: 'intent: Names one order in each program'
      - file: shop.contract.yaml
        path: /definitions/code/type
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type, because a definition needs it
        fix: Add type, as the example does
        severity: error
        line: 2
        example: 'type: string'
      - file: shop.contract.yaml
        path: /definitions/code/type-parameters
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type-parameters, because a definition needs it
        fix: Add type-parameters, as the example does
        severity: error
        line: 2
        example: 'type-parameters: none'
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        fix: Add contract, as the example does
        severity: error
        line: 1
        example: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        fix: Add uses, as the example does
        severity: error
        line: 1
        example: 'uses: none'
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        fix: Add rules, as the example does
        severity: error
        line: 1
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        fix: Add operations, as the example does
        severity: error
        line: 1
        example: 'operations: none'
      """

  Scenario: Definitions low-in properties value is an empty map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          definitions:
            low-in:
              properties:
                value: {}
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/low-in/properties/value
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must not be empty, because value needs a value
        fix: Write a value for value, as the example does
        severity: error
        line: 4
        found: '{}'
        example: 'value: string'
      - file: shop.contract.yaml
        path: /definitions/low-in/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because a definition needs it
        fix: Add description, as the example does
        severity: error
        line: 2
        example: 'description: The code of an order'
      - file: shop.contract.yaml
        path: /definitions/low-in/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because a definition needs it
        fix: Add intent, as the example does
        severity: error
        line: 2
        example: 'intent: Names one order in each program'
      - file: shop.contract.yaml
        path: /definitions/low-in/type
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type, because a definition needs it
        fix: Add type, as the example does
        severity: error
        line: 2
        example: 'type: string'
      - file: shop.contract.yaml
        path: /definitions/low-in/type-parameters
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type-parameters, because a definition needs it
        fix: Add type-parameters, as the example does
        severity: error
        line: 2
        example: 'type-parameters: none'
      - file: shop.contract.yaml
        path: /definitions/low-in/rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a definition needs it
        fix: Add rules, as the example does
        severity: error
        line: 2
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        fix: Add contract, as the example does
        severity: error
        line: 1
        example: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        fix: Add uses, as the example does
        severity: error
        line: 1
        example: 'uses: none'
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        fix: Add rules, as the example does
        severity: error
        line: 1
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        fix: Add operations, as the example does
        severity: error
        line: 1
        example: 'operations: none'
      """

  Scenario: Contract namespace is an empty map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: {}
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/namespace
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must not be empty, because namespace needs a value
        fix: Write a value for namespace, as the example does
        severity: error
        line: 2
        found: '{}'
        example: 'namespace: acme'
      - file: shop.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have domain, because the header of a contract needs it
        fix: Add domain, as the example does
        severity: error
        line: 1
        example: 'domain: shop'
      - file: shop.contract.yaml
        path: /contract/version
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have version, because the header of a contract needs it
        fix: Add version, as the example does
        severity: error
        line: 1
        example: 'version: 1.0.0'
      - file: shop.contract.yaml
        path: /contract/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because the header of a contract needs it
        fix: Add description, as the example does
        severity: error
        line: 1
        example: 'description: The code of an order'
      - file: shop.contract.yaml
        path: /contract/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because the header of a contract needs it
        fix: Add intent, as the example does
        severity: error
        line: 1
        example: 'intent: Names one order in each program'
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        fix: Add uses, as the example does
        severity: error
        line: 1
        example: 'uses: none'
      - file: shop.contract.yaml
        path: /definitions
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have definitions, because a contract file needs it
        fix: Add definitions, as the example does
        severity: error
        line: 1
        example: 'definitions: none'
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        fix: Add rules, as the example does
        severity: error
        line: 1
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        fix: Add operations, as the example does
        severity: error
        line: 1
        example: 'operations: none'
      """

  Scenario: Kind that is an empty map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          rules:
            is-low:
              applies-to:
                - {}
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /rules/is-low/applies-to/0
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must not be empty
        fix: Write a value, or remove it
        severity: error
        line: 4
        found: '{}'
      - file: shop.contract.yaml
        path: /rules/is-low/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because a rule needs it
        fix: Add description, as the example does
        severity: error
        line: 2
        example: 'description: The code of an order'
      - file: shop.contract.yaml
        path: /rules/is-low/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because a rule needs it
        fix: Add intent, as the example does
        severity: error
        line: 2
        example: 'intent: Names one order in each program'
      - file: shop.contract.yaml
        path: /rules/is-low/check
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have check, because a rule needs it
        fix: Add check, as the example does
        severity: error
        line: 2
        example: 'check: urn:acme:shop:operation:paid-with-payment-check'
      - file: shop.contract.yaml
        path: /rules/is-low/failure-message
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have failure-message, because a rule needs it
        fix: Add failure-message, as the example does
        severity: error
        line: 2
        example: 'failure-message: An order that is paid must have a payment'
      - file: shop.contract.yaml
        path: /rules/is-low/fix
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have fix, because a rule needs it
        fix: Add fix, as the example does
        severity: error
        line: 2
        example: 'fix: Add the payment to the order'
      - file: shop.contract.yaml
        path: /rules/is-low/severity
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have severity, because a rule needs it
        fix: Add severity, as the example does
        severity: error
        line: 2
        example: 'severity: error'
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        fix: Add contract, as the example does
        severity: error
        line: 1
        example: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        fix: Add uses, as the example does
        severity: error
        line: 1
        example: 'uses: none'
      - file: shop.contract.yaml
        path: /definitions
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have definitions, because a contract file needs it
        fix: Add definitions, as the example does
        severity: error
        line: 1
        example: 'definitions: none'
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        fix: Add operations, as the example does
        severity: error
        line: 1
        example: 'operations: none'
      """

  Scenario: Property named rules that is empty
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          definitions:
            sale:
              properties:
                rules: {}
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/sale/properties/rules
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must not be empty, because rules needs a value
        fix: Write a value for rules, as the example does
        severity: error
        line: 4
        found: '{}'
        example: 'rules: string'
      - file: shop.contract.yaml
        path: /definitions/sale/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because a definition needs it
        fix: Add description, as the example does
        severity: error
        line: 2
        example: 'description: The code of an order'
      - file: shop.contract.yaml
        path: /definitions/sale/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because a definition needs it
        fix: Add intent, as the example does
        severity: error
        line: 2
        example: 'intent: Names one order in each program'
      - file: shop.contract.yaml
        path: /definitions/sale/type
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type, because a definition needs it
        fix: Add type, as the example does
        severity: error
        line: 2
        example: 'type: string'
      - file: shop.contract.yaml
        path: /definitions/sale/type-parameters
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type-parameters, because a definition needs it
        fix: Add type-parameters, as the example does
        severity: error
        line: 2
        example: 'type-parameters: none'
      - file: shop.contract.yaml
        path: /definitions/sale/rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a definition needs it
        fix: Add rules, as the example does
        severity: error
        line: 2
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        fix: Add contract, as the example does
        severity: error
        line: 1
        example: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        fix: Add uses, as the example does
        severity: error
        line: 1
        example: 'uses: none'
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        fix: Add rules, as the example does
        severity: error
        line: 1
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        fix: Add operations, as the example does
        severity: error
        line: 1
        example: 'operations: none'
      """

  Scenario: Unknown contract with an empty version
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          uses:
            urn:acme:none: {}
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /uses/urn:acme:none
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must not be empty, because urn:acme:none needs a value
        fix: Write a value for urn:acme:none, as the example does
        severity: error
        line: 2
        found: '{}'
        example: |-
          uses:
            urn:acme:none: 1.0.0
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        fix: Add contract, as the example does
        severity: error
        line: 1
        example: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
      - file: shop.contract.yaml
        path: /definitions
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have definitions, because a contract file needs it
        fix: Add definitions, as the example does
        severity: error
        line: 1
        example: 'definitions: none'
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        fix: Add rules, as the example does
        severity: error
        line: 1
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        fix: Add operations, as the example does
        severity: error
        line: 1
        example: 'operations: none'
      """

  Scenario: Number in quotes for a bound
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: "5"
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/price/rules
        rule: urn:urn-smith:contract-checking:rule:bounds-in-order
        message: Must give a number to at-least-bound
        fix: Write 5 for bound, with no quotes
        severity: error
        line: 15
        found: at-least-bound 5, at-most-bound 9
      """

  Scenario: Number in quotes for a count
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 1,200
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - paid
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/rules/0/urn:urn-smith:core:rule:at-most-characters/count
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a decimal for the parameter count
        fix: Write 1200 for count, with no quotes
        severity: error
        line: 17
        found: '"1,200"'
      """

  Scenario: Definition with an underscore
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            sale:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                at: urn:acme:shop:definition:my_text
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
            my_text:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/sale/properties/at
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must end with lowercase words joined by hyphens, such as my-text
        fix: Write urn:acme:shop:definition:my-text in place of urn:acme:shop:definition:my_text
        severity: error
        line: 16
        found: urn:acme:shop:definition:my_text
      - file: shop.contract.yaml
        path: /definitions/my_text
        rule: urn:urn-smith:core:rule:matches-pattern
        message: 'Key "my_text": Must be lowercase words joined by hyphens, such as my-text'
        fix: Use my-text
        severity: error
        line: 21
      """

  Scenario: Definition with a digit for a name
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            "9":
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules: none
            sale:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                at: urn:acme:shop:definition:9
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/9
        rule: urn:urn-smith:core:rule:matches-pattern
        message: 'Key "9": Must be lowercase words joined by hyphens, such as order-line'
        fix: Write lowercase words joined by hyphens, such as order-line
        severity: error
        line: 10
      - file: shop.contract.yaml
        path: /definitions/sale/properties/at
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must end with lowercase words joined by hyphens, such as order-line
        fix: Write urn:acme:shop:definition:order-line in place of urn:acme:shop:definition:9
        severity: error
        line: 22
        found: urn:acme:shop:definition:9
      """

  Scenario: Operation with a capital
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:people: 2.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is-low:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:isBig
              failure-message: Must be lower than {limit}
              fix: Lower the price
              severity: error
          operations:
            isBig:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /rules/is-low/check
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must end with lowercase words joined by hyphens, such as is-big
        fix: Write urn:acme:shop:operation:is-big in place of urn:acme:shop:operation:isBig
        severity: error
        line: 46
        found: urn:acme:shop:operation:isBig
      - file: shop.contract.yaml
        path: /operations/isBig
        rule: urn:urn-smith:core:rule:matches-pattern
        message: 'Key "isBig": Must be lowercase words joined by hyphens, such as is-big'
        fix: Use is-big
        severity: error
        line: 51
      """

  Scenario: Rule with an underscore
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:people: 2.1.0
          definitions:
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 9
            card-pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                buyer: urn:acme:people:definition:person
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - price
                - urn:acme:shop:rule:is_big:
                    limit: 3
            low-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                limit: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - limit
          rules:
            is_big:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:is-low-check
              failure-message: Must be low
              fix: Lower the price
              severity: error
          operations:
            is-low-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:low-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/card-pay/rules/1/urn:acme:shop:rule:is_big
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must end with lowercase words joined by hyphens, such as is-big
        fix: Write urn:acme:shop:rule:is-big in place of urn:acme:shop:rule:is_big
        severity: error
        line: 29
      - file: shop.contract.yaml
        path: /rules/is_big
        rule: urn:urn-smith:core:rule:matches-pattern
        message: 'Key "is_big": Must be lowercase words joined by hyphens, such as is-big'
        fix: Use is-big
        severity: error
        line: 43
      """

  Scenario: Patterns of JavaScript get a fix that passes
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            anchored:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '^[A-Z]{2}[0-9]{4}$'
            ends-only:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: 'a^b$'
            starts-only:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '^a$b'
            short:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '^GC-\d{8}$'
            short-in-class:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '[\d\s-]\w'
            branches:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '(?:^a$|^b$)'
            literal:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '[(?:^$|](?:a)\d'
            signs:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '\$5\/\.\d'
            signs-in-class:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '[\$\/]\d[a]\$'
            after-class:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '[a](^b\d$)'
            one-sign:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '$'
            middle:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: 'a$b|a^b\d'
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/anchored/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: ^[A-Z]{2}[0-9]{4}$
        fix: Write "[A-Z]{2}[0-9]{4}"
        line: 17
        severity: error
      - file: shop.contract.yaml
        path: /definitions/ends-only/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: a^b$
        fix: Write "a^b"
        line: 25
        severity: error
      - file: shop.contract.yaml
        path: /definitions/starts-only/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: ^a$b
        fix: Write "a$b"
        line: 33
        severity: error
      - file: shop.contract.yaml
        path: /definitions/short/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: ^GC-\d{8}$
        fix: Write "GC-[0-9]{8}"
        line: 41
        severity: error
      - file: shop.contract.yaml
        path: /definitions/short-in-class/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: "[\\d\\s-]\\w"
        fix: Write "[0-9 \\t\\n\\r-][A-Za-z0-9_]"
        line: 49
        severity: error
      - file: shop.contract.yaml
        path: /definitions/branches/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: (?:^a$|^b$)
        fix: Write "(a|b)"
        line: 57
        severity: error
      - file: shop.contract.yaml
        path: /definitions/literal/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: "[(?:^$|](?:a)\\d"
        fix: Write "[(?:^$|](a)[0-9]"
        line: 65
        severity: error
      - file: shop.contract.yaml
        path: /definitions/signs/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: \$5\/\.\d
        fix: Write "[$]5/\\.[0-9]"
        line: 73
        severity: error
      - file: shop.contract.yaml
        path: /definitions/signs-in-class/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: "[\\$\\/]\\d[a]\\$"
        fix: Write "[$/][0-9][a][$]"
        line: 81
        severity: error
      - file: shop.contract.yaml
        path: /definitions/after-class/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: "[a](^b\\d$)"
        fix: Write "[a](b[0-9])"
        line: 89
        severity: error
      - file: shop.contract.yaml
        path: /definitions/one-sign/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: $
        fix: Write ""
        line: 97
        severity: error
      - file: shop.contract.yaml
        path: /definitions/middle/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: a$b|a^b\d
        fix: Write "a$b|a^b[0-9]"
        line: 105
        severity: error
      """

  Scenario: Patterns with no such form get the part to remove
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            ahead:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '(?=a)a'
            lazy:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: 'a+?'
            word-end:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '\d\bfoo'
            not-digit:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '[\D]'
            open:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '\+?('
            open-after-class:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '[+?]('
            open-group:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: '\p{L}\n('
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/ahead/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which has no (?=
        found: (?=a)a
        fix: Write the pattern without (?=, or check that part with a rule of your own
        line: 17
        severity: error
      - file: shop.contract.yaml
        path: /definitions/lazy/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which has no +?
        found: a+?
        fix: Write the pattern without +?, or check that part with a rule of your own
        line: 25
        severity: error
      - file: shop.contract.yaml
        path: /definitions/word-end/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which has no \b
        found: \d\bfoo
        fix: Write the pattern without \b, or check that part with a rule of your own
        line: 33
        severity: error
      - file: shop.contract.yaml
        path: /definitions/not-digit/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which has no \D
        found: "[\\D]"
        fix: Write the pattern without \D, or check that part with a rule of your own
        line: 41
        severity: error
      - file: shop.contract.yaml
        path: /definitions/open/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485) with at most 2000 steps
        found: \+?(
        fix: Write the pattern with no ^ at its start, no $ at its end, and only characters, classes such as [a-z], groups, | and repeats such as *, + and ?
        line: 49
        severity: error
      - file: shop.contract.yaml
        path: /definitions/open-after-class/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485) with at most 2000 steps
        found: "[+?]("
        fix: Write the pattern with no ^ at its start, no $ at its end, and only characters, classes such as [a-z], groups, | and repeats such as *, + and ?
        line: 57
        severity: error
      - file: shop.contract.yaml
        path: /definitions/open-group/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485) with at most 2000 steps
        found: \p{L}\n(
        fix: Write the pattern with no ^ at its start, no $ at its end, and only characters, classes such as [a-z], groups, | and repeats such as *, + and ?
        line: 65
        severity: error
      """

  Scenario: A key pattern and a key max-length move to rules
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              pattern: ^[A-Z]\d$
              rules: none
            name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              maxLength: 40
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/code/pattern
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a definition has no key pattern
        fix: Remove pattern, and use the rule matches-pattern under rules
        example: |-
          rules:
            - urn:urn-smith:core:rule:matches-pattern:
                pattern: "[A-Z][0-9]"
        line: 15
        severity: error
      - file: shop.contract.yaml
        path: /definitions/name/maxLength
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a definition has no key maxLength
        fix: Remove maxLength, and use the rule at-most-characters under rules
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-characters:
                count: 40
        line: 22
        severity: error
      """

  Scenario: The checks of rules do not get the value, the input or the output
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            name:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:acme:shop:rule:on-text: none
            price:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules: none
            code:
              description: A part of the shop
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:acme:shop:rule:other-type: none
            size:
              description: A part of the shop
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:shop:rule:no-value: none
            order:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                total: urn:acme:shop:definition:price
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - total
                - urn:acme:shop:rule:on-order: none
            price-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:price
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
            total-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                total: urn:acme:shop:definition:price
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - total
            input-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                input: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - input
          rules:
            on-text:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - string
              check: urn:acme:shop:operation:on-text-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
            other-type:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - string
              check: urn:acme:shop:operation:other-type-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
            no-value:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:shop:operation:no-value-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
            on-order:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:on-order-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
            on-output:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - output
              check: urn:acme:shop:operation:on-output-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
            on-operation:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - operation
              check: urn:acme:shop:operation:on-operation-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            on-text-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:name
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            other-type-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:price-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            no-value-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:total-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            on-order-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            on-output-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:input-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            on-operation-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: decimal
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - result:
                    value: urn:acme:shop:definition:price
                    rules:
                      - urn:acme:shop:rule:on-output: none
                    when: always
              rules: none
            close:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - result:
                    value: urn:acme:shop:definition:price
                    rules: none
                    when: always
              rules:
                - urn:acme:shop:rule:on-operation: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/name/rules/0/urn:acme:shop:rule:on-text
        rule: urn:urn-smith:contract-checking:rule:listed-place
        message: Must be a rule whose check gets value, with the types of this place
        found: urn:acme:shop:operation:on-text-check gets urn:acme:shop:definition:name
        fix: Declare an object with the properties of the example, name value in its required-properties, and write its URN as the input of urn:acme:shop:operation:on-text-check
        example: |-
          properties:
            value: urn:acme:shop:definition:name
        line: 16
        severity: error
      - file: shop.contract.yaml
        path: /definitions/code/rules/0/urn:acme:shop:rule:other-type
        rule: urn:urn-smith:contract-checking:rule:listed-place
        message: Must be a rule whose check gets value, with the types of this place
        found: urn:acme:shop:operation:other-type-check gets value as urn:acme:shop:definition:price
        fix: Declare an object with the properties of the example, name value in its required-properties, and write its URN as the input of urn:acme:shop:operation:other-type-check
        example: |-
          properties:
            value: urn:acme:shop:definition:code
        line: 29
        severity: error
      - file: shop.contract.yaml
        path: /definitions/size/rules/0/urn:acme:shop:rule:no-value
        rule: urn:urn-smith:contract-checking:rule:listed-place
        message: Must be a rule whose check gets value, with the types of this place
        found: urn:acme:shop:operation:no-value-check gets a map with total
        fix: Declare an object with the properties of the example, name value in its required-properties, and write its URN as the input of urn:acme:shop:operation:no-value-check
        example: |-
          properties:
            value: urn:acme:shop:definition:size
        line: 36
        severity: error
      - file: shop.contract.yaml
        path: /definitions/order/rules/1/urn:acme:shop:rule:on-order
        rule: urn:urn-smith:contract-checking:rule:listed-place
        message: Must be a rule whose check gets value, with the types of this place
        found: urn:acme:shop:operation:on-order-check gets a map with total
        fix: Declare an object with the properties of the example, name value in its required-properties, and write its URN as the input of urn:acme:shop:operation:on-order-check
        example: |-
          properties:
            value: urn:acme:shop:definition:order
        line: 48
        severity: error
      - file: shop.contract.yaml
        path: /operations/pay/outputs/0/result/rules/0/urn:acme:shop:rule:on-output
        rule: urn:urn-smith:contract-checking:rule:listed-place
        message: Must be a rule whose check gets input and output, with the types of this place
        found: urn:acme:shop:operation:on-output-check gets a map with input
        fix: Declare an object with the properties of the example, name input and output in its required-properties, and write its URN as the input of urn:acme:shop:operation:on-output-check
        example: |-
          properties:
            input: urn:acme:shop:definition:order
            output: urn:acme:shop:definition:price
        line: 213
        severity: error
      - file: shop.contract.yaml
        path: /operations/close/rules/0/urn:acme:shop:rule:on-operation
        rule: urn:urn-smith:contract-checking:rule:listed-place
        message: Must be a rule whose check gets input, with the types of this place
        found: urn:acme:shop:operation:on-operation-check gets decimal
        fix: Declare an object with the properties of the example, name input in its required-properties, and write its URN as the input of urn:acme:shop:operation:on-operation-check
        example: |-
          properties:
            input: urn:acme:shop:definition:order
        line: 227
        severity: error
      """

  Scenario: Empty descriptions and intents get what to write
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description:
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            value-in:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
            code:
              description: A part of the shop
              intent:
              type: string
              type-parameters: none
              rules: none
            order:
              description: A part of the shop
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                total: decimal
                description:
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - total
          rules:
            kept:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:shop:operation:kept-check
              failure-message: 
              fix: Change the value
              severity: error
          operations:
            kept-check:
              description: 5
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:value-in
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/description
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must not be empty, because description needs a value
        fix: Write what this part is or does, in one line
        found: nothing
        example: "description: The code of an order"
        line: 5
        severity: error
      - file: shop.contract.yaml
        path: /definitions/code/intent
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must not be empty, because intent needs a value
        fix: Write why this part exists, in one line
        found: nothing
        example: "intent: Names one order in each program"
        line: 23
        severity: error
      - file: shop.contract.yaml
        path: /definitions/order/properties/description
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the name of a type, or a definition with its type arguments
        fix: Write a kind such as string, or the URN of a definition
        found: nothing
        example: "description: string"
        line: 34
        severity: error
      - file: shop.contract.yaml
        path: /rules/kept/failure-message
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a string
        fix: Write one text
        found: nothing
        line: 46
        severity: error
      - file: shop.contract.yaml
        path: /operations/kept-check/description
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a string
        fix: Write "5" with quotes
        found: "5"
        line: 51
        severity: error
      """
