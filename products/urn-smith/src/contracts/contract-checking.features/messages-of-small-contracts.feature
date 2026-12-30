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
        allowed: value, rules, when
        severity: error
        line: 72
      - file: shop.contract.yaml
        path: /operations/charge/outputs/1/decimal/value
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have value, because an output needs it
        severity: error
        line: 71
      - file: shop.contract.yaml
        path: /operations/charge/outputs/1/decimal/rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because an output needs it
        severity: error
        line: 71
      - file: shop.contract.yaml
        path: /operations/charge/outputs/1/decimal/when
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have when, because an output needs it
        severity: error
        line: 71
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
        found: urn:urn-smith:core:rule:zebra
        severity: error
        line: 88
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
        severity: error
        line: 171
        found: urn:acme:shop:operation:charge
      - file: shop.contract.yaml
        path: /rules/is-low/failure-message
        rule: urn:urn-smith:contract-checking:rule:message-parameters
        message: Must not name {limit}, because the rule takes only price and buyer
        severity: error
        line: 172
        found: Must be lower than {limit}
      - file: shop.contract.yaml
        path: /operations/charge/outputs/0/refused/when
        rule: urn:urn-smith:contract-checking:rule:condition-fits-operation
        message: Must name an operation that takes the same input and gives one boolean
        found: urn:acme:shop:operation:is-refused
        severity: error
        line: 195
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
        severity: error
        line: 166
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
        found: card-pay
        nearest: urn:acme:shop:definition:card-pay
        severity: error
        line: 79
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
        severity: error
        line: 3
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties/flag
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must not be empty, because flag needs a value
        severity: error
        line: 3
        found: '{}'
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties/more/0
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must be written in block style, one entry on each line
        severity: error
        line: 3
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties/more/1
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must be written in block style, one entry on each line
        severity: error
        line: 3
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties/more
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the name of a type, or a definition with its type arguments
        severity: error
        line: 3
        found: a list
      - file: shop.contract.yaml
        path: /definitions/cash-pay/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/cash-pay/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/cash-pay/type
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/cash-pay/type-parameters
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type-parameters, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/cash-pay/rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        severity: error
        line: 1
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
        message: Must be a version of three numbers joined by points, such as 1.0.0
        severity: error
        line: 4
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
        nearest: the rule urn:urn-smith:core:rule:matches-pattern
        severity: error
        line: 18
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
        found: urn:acme:shop:definition:zebra
        allowed: always, otherwise, urn:acme:shop:operation:is-refused
        severity: error
        line: 84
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
        found: urn:acme:shop:definition:price
        nearest: urn:none:shop
        severity: error
        line: 17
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
        severity: error
        line: 41
        found: only x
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
        allowed: id
        nearest: id
        found: idx
        severity: error
        line: 29
      - file: shop.contract.yaml
        path: /definitions/sale/identifier
        rule: urn:urn-smith:contract-checking:rule:identifier-property
        message: Must name a required property of the object that is a string or a decimal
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
        severity: error
        line: 2
        found: word word word word word word word word word word word word word word word word ...
      - file: shop.contract.yaml
        path: /contract/namespace
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be lowercase words joined by hyphens, such as order-line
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
              severity: error
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /rules/is-low/check
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of an operation that exists
        severity: error
        line: 15
        found: urn:acme:shop:operation:is-low-check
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
        severity: error
        line: 17
        found: t
        allowed: string, decimal, boolean, tx, urn:acme:shop:definition:boxes
      - file: shop.contract.yaml
        path: /definitions/box/properties/all/urn:urn-smith:core:definition:list-of/t
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        severity: error
        line: 20
        found: t
        allowed: string, decimal, boolean, tx, urn:acme:shop:definition:boxes
      - file: shop.contract.yaml
        path: /definitions/boxes/type/urn:urn-smith:core:definition:list-of/t/urn:acme:shop:definition:box
        rule: urn:urn-smith:contract-checking:rule:type-arguments-match
        message: Must give a type for tx and not give t, because urn:acme:shop:definition:box takes only tx
        severity: error
        line: 30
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
        message: Must list urn:urn-smith:core in uses with its version, 0.1.0
        found: urn:urn-smith:core:rule:at-most-characters
        severity: error
        line: 15
      - file: shop.contract.yaml
        path: /definitions/card-pay/properties/buyer
        rule: urn:urn-smith:contract-checking:rule:listed-contract
        message: Must list urn:acme:people in uses with its version, 2.1.0
        found: urn:acme:people:definition:person
        severity: error
        line: 38
      - file: shop.contract.yaml
        path: /definitions/buyer-id/identifies
        rule: urn:urn-smith:contract-checking:rule:identified-contract
        message: Must name a contract in uses that has a definition with an identifier
        severity: error
        line: 92
        found: urn:acme:people
      - file: shop.contract.yaml
        path: /definitions/cash-pay
        rule: urn:urn-smith:contract-checking:rule:stated-required-properties
        message: Must say which properties are required, because a property is optional until required-properties names it
        severity: warning
        line: 45
      - file: shop.contract.yaml
        path: /definitions/box
        rule: urn:urn-smith:contract-checking:rule:stated-required-properties
        message: Must say which properties are required, because a property is optional until required-properties names it
        severity: warning
        line: 124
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
        found: urn:urn-smith:core:rule:at-most-characters
        nearest: urn:urn-smith:core:rule:at-most-items
        severity: error
        line: 19
      - file: shop.contract.yaml
        path: /definitions/code/rules/1/urn:urn-smith:core:rule:one-of-choices
        rule: urn:urn-smith:contract-checking:rule:listed-place
        message: Must be a rule for array, and this rule is for boolean, decimal and string
        severity: error
        line: 21
        found: urn:urn-smith:core:rule:one-of-choices
        allowed: urn:urn-smith:core:rule:at-least-items, urn:urn-smith:core:rule:at-most-items, urn:urn-smith:core:rule:distinct-items
      - file: shop.contract.yaml
        path: /definitions/code/type/urn:acme:people:definition:old-list
        rule: urn:urn-smith:contract-checking:rule:deprecated-part
        message: Must not name urn:acme:people:definition:old-list, which its contract marks deprecated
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
        severity: error
        line: 25
        found: a map with type and optional
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties/flag/optional
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be one type, and not a map with other names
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
        severity: error
        line: 14
      - file: shop.contract.yaml
        path: /definitions/code
        rule: urn:urn-smith:contract-checking:rule:acyclic-parts
        message: Must not reach the definition itself through other parts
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
        severity: error
        line: 15
        found: urn:acme:shop:definition:low-in
        allowed: string, decimal, boolean
      - file: shop.contract.yaml
        path: /operations/is-refused/input
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        severity: error
        line: 26
        found: urn:acme:shop:definition:card-pay
        allowed: string, decimal, boolean
      - file: shop.contract.yaml
        path: /operations/charge/input
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        severity: error
        line: 37
        found: urn:acme:shop:definition:card-pay
        allowed: string, decimal, boolean
      - file: shop.contract.yaml
        path: /operations/charge/outputs/1/charged/value
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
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
        severity: error
        line: 16
        found: y
        allowed: string, decimal, boolean, urn:acme:shop:definition:low-in
      - file: shop.contract.yaml
        path: /definitions/card-pay/rules/0/urn:urn-smith:core:rule:required-properties/properties/0
        rule: urn:urn-smith:contract-checking:rule:known-property
        message: Must be a property of the object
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
        message: Must be a version of three numbers joined by points, such as 1.0.0
        found: one
        severity: error
        line: 8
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
        found: a list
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
        allowed: idx
        nearest: idx
        found: id
        severity: error
        line: 29
      - file: shop.contract.yaml
        path: /definitions/sale/identifier
        rule: urn:urn-smith:contract-checking:rule:identifier-property
        message: Must name a required property of the object that is a string or a decimal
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
        severity: error
        line: 29
        found: urn:acme:shop:operation:is-low-check gets a map with vaue and limit
      - file: shop.contract.yaml
        path: /definitions/low-in/rules/0/urn:urn-smith:core:rule:required-properties/properties/0
        rule: urn:urn-smith:contract-checking:rule:known-property
        message: Must be a property of the object
        allowed: vaue, limit
        nearest: vaue
        found: value
        severity: error
        line: 42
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
        found: urn:urn-smith:core:rule:zebra
        severity: error
        line: 90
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
        severity: error
        line: 1
        found: '{}'
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /definitions
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have definitions, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        severity: error
        line: 1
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
        found: dict
        nearest: urn:urn-smith:core:definition:map-of
        severity: error
        line: 24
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
        message: Must not be here, because the rule required-properties names the required properties
        severity: error
        line: 26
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
        severity: error
        line: 15
      - file: shop.contract.yaml
        path: /definitions/code/type-parameters/urn:acme:shop:definition:code
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be any, or a list of kinds
        severity: error
        line: 15
        found: a map with t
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
        severity: error
        line: 10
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
        found: refused when urn:acme:shop:operation:is-refused, charged when urn:acme:shop:definition:zebra
        severity: error
        line: 58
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
        found: pric
        nearest: urn:acme:shop:definition:prices
        severity: error
        line: 13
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
        found: urn:acme:shop:definition:code
        nearest: urn:acme:shop:definition:codes
        severity: error
        line: 16
      - file: shop.contract.yaml
        path: /definitions/codes/items
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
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
        severity: error
        line: 10
      - file: shop.contract.yaml
        path: /definitions/b
        rule: urn:urn-smith:contract-checking:rule:finite-definition
        message: 'Must have a finite value: a list, a map, an optional property or another variant must end each chain back to it'
        severity: error
        line: 19
        found: b must have n, which leads back to b
      - file: shop.contract.yaml
        path: /definitions/c
        rule: urn:urn-smith:contract-checking:rule:finite-definition
        message: 'Must have a finite value: a list, a map, an optional property or another variant must end each chain back to it'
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
        severity: error
        line: 1
        found: nothing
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
        found: date
        nearest: string
        severity: error
        line: 13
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
        severity: error
        line: 16
        found: none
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
        severity: error
        line: 18
      - file: shop.contract.yaml
        path: /definitions/box/properties/all/urn:urn-smith:core:definition:list-of/body
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type, and none is not one
        severity: error
        line: 20
        found: none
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
        severity: error
        line: 15
        found: none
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
        message: Must be the version of urn:urn-smith:core that is given, 0.1.0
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
        message: Must not be here, because the rule required-properties names the required properties
        severity: error
        line: 7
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
        severity: error
        line: 2
        allowed: namespace, domain, version, description, intent
      - file: shop.contract.yaml
        path: /contract/namespace
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have namespace, because the header of a contract needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have domain, because the header of a contract needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /contract/version
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have version, because the header of a contract needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /contract/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because the header of a contract needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /contract/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because the header of a contract needs it
        severity: error
        line: 1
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
        allowed: value, rules, when
        severity: error
        line: 49
      - file: shop.contract.yaml
        path: /operations/charge/outputs/0/decimal/value
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have value, because an output needs it
        severity: error
        line: 48
      - file: shop.contract.yaml
        path: /operations/charge/outputs/0/decimal/rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because an output needs it
        severity: error
        line: 48
      - file: shop.contract.yaml
        path: /operations/charge/outputs/0/decimal/when
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have when, because an output needs it
        severity: error
        line: 48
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
        severity: error
        line: 1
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
        severity: error
        line: 16
        found: urn:acme:shop:rule:is-low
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
        severity: error
        line: 10
        found: '3'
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
        found: "5"
        severity: error
        line: 59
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
        severity: error
        line: 10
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
        found: dae
        allowed: date, date-time, time, uuid, email, uri
        nearest: date
        severity: error
        line: 17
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
        found: refused when always, charged when otherwise
        severity: error
        line: 47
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
        severity: error
        line: 1
        found: '{}'
      - file: shop.contract.yaml
        path: /contract/namespace
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have namespace, because the header of a contract needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have domain, because the header of a contract needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /contract/version
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have version, because the header of a contract needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /contract/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because the header of a contract needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /contract/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because the header of a contract needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /definitions
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have definitions, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        severity: error
        line: 1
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
        severity: error
        line: 44
        found: map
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
        severity: error
        line: 16
        found: urn:urn-smith:core:rule:zebra
        allowed: urn:urn-smith:core:rule:one-of-choices, urn:urn-smith:core:rule:at-least-bound, urn:urn-smith:core:rule:more-than-bound, urn:urn-smith:core:rule:at-most-bound, urn:urn-smith:core:rule:less-than-bound, urn:urn-smith:core:rule:at-most-fraction-digits, urn:urn-smith:core:rule:multiple-of-factor, urn:urn-smith:core:rule:at-least-characters, urn:urn-smith:core:rule:at-most-characters, urn:urn-smith:core:rule:matches-pattern, urn:urn-smith:core:rule:standard-format, urn:urn-smith:core:rule:at-least-items, urn:urn-smith:core:rule:at-most-items, urn:urn-smith:core:rule:distinct-items, urn:urn-smith:core:rule:at-least-entries, urn:urn-smith:core:rule:at-most-entries, urn:urn-smith:core:rule:required-properties
      - file: shop.contract.yaml
        path: /definitions/a
        rule: urn:urn-smith:contract-checking:rule:acyclic-parts
        message: Must not reach the definition itself through other parts
        severity: error
        line: 10
        found: urn:acme:shop:definition:a -> urn:acme:shop:definition:b -> urn:acme:shop:definition:a
      - file: shop.contract.yaml
        path: /definitions/b
        rule: urn:urn-smith:contract-checking:rule:acyclic-parts
        message: Must not reach the definition itself through other parts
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
        nearest: urn:acme:shop:operation:is-refused
        found: urn:acme:shop:operation:is-odd
        severity: error
        line: 86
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
        severity: error
        line: 1
        found: '{}'
      - file: shop.contract.yaml
        path: /uses/{"a":"b"}
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a string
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
        severity: error
        line: 8
        found: acme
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
              severity: error
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /rules/is-low
        rule: urn:urn-smith:contract-checking:rule:parse-rule-in-core
        message: Must have a check and places, since only the core holds rules that the parse enforces
        severity: error
        line: 10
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
        severity: error
        line: 13
        found: zebra
        allowed: string, decimal, boolean, object, array, map, union
      - file: shop.contract.yaml
        path: /definitions/price/rules/0/urn:urn-smith:core:rule:zebra
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of a rule that exists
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
        found: list
        nearest: urn:acme:shop:definition:list
        severity: error
        line: 24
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
        found: elemnt
        nearest: element
        severity: error
        line: 17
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
        severity: error
        line: 25
        found: a map with first and last
      - file: shop.contract.yaml
        path: /definitions/cash-pay/properties/flag/last
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be one type, and not a map with other names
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
        severity: error
        line: 161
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
        nearest: urn:acme:shop:operation:is-refused
        found: urn:acme:shop:operation:is-any
        severity: error
        line: 86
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
        severity: error
        line: 10
      - file: shop.contract.yaml
        path: /definitions/b
        rule: urn:urn-smith:contract-checking:rule:finite-definition
        message: 'Must have a finite value: a list, a map, an optional property or another variant must end each chain back to it'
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
        severity: error
        line: 8
        found: x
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
        severity: error
        line: 56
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
        severity: error
        line: 29
      - file: shop.contract.yaml
        path: /rules/is-low/check
        rule: urn:urn-smith:contract-checking:rule:rule-check-gives-boolean
        message: Must name an operation whose only output is a boolean
        nearest: urn:acme:shop:operation:is-refused
        found: urn:acme:shop:operation:is-low-check
        severity: error
        line: 48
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
        severity: error
        line: 15
        found: at-least-bound 9, more-than-bound 3, at-most-bound 1
      - file: shop.contract.yaml
        path: /definitions/price/rules
        rule: urn:urn-smith:contract-checking:rule:bounds-in-order
        message: Must have each lower bound at most its upper bound, and below it when either is exclusive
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
        severity: error
        line: 19
        found: '5'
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
        severity: error
        line: 19
        found: a map with x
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
        nearest: urn:acme:shop:definition:box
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
        found: urn:acme:shop:definition:code
        nearest: urn:acme:shop:operation:is-low-check
        severity: error
        line: 55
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
        severity: error
        line: 17
        found: '-1.5'
      - file: shop.contract.yaml
        path: /definitions/rate/rules/0/urn:urn-smith:core:rule:at-most-fraction-digits/digits
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: 'Must keep the rules of its type: Must be at least 0'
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
        severity: error
        line: 5
        found: '{}'
      - file: shop.contract.yaml
        path: /definitions/code/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/code/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/code/type
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/code/type-parameters
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type-parameters, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        severity: error
        line: 1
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
        severity: error
        line: 2
        found: '{}'
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /definitions
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have definitions, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        severity: error
        line: 1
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
        severity: error
        line: 30
        found: limit
      - file: shop.contract.yaml
        path: /definitions/low-in/rules/0/urn:urn-smith:core:rule:required-properties/properties/1
        rule: urn:urn-smith:contract-checking:rule:known-property
        message: Must be a property of the object
        severity: error
        line: 42
        allowed: value
        found: limit
      - file: shop.contract.yaml
        path: /rules/is-low/failure-message
        rule: urn:urn-smith:contract-checking:rule:message-parameters
        message: Must not name {limit}, because the rule takes no parameters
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
        found: \d+
        nearest: "[0-9]+"
        severity: error
        line: 17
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
        severity: error
        line: 4
        found: '{}'
      - file: shop.contract.yaml
        path: /definitions/code/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/code/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/code/type
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/code/type-parameters
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type-parameters, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        severity: error
        line: 1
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
        severity: error
        line: 5
        found: '{}'
      - file: shop.contract.yaml
        path: /definitions/box/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/box/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/box/type
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/box/type-parameters
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type-parameters, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/box/rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        severity: error
        line: 1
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
        severity: error
        line: 7
        found: '{}'
      - file: shop.contract.yaml
        path: /definitions/code/rules/0/urn:urn-smith:core:rule:at-most-characters
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be none, or a map from the name of each parameter of the rule to its value
        severity: error
        line: 4
        found: nothing
      - file: shop.contract.yaml
        path: /definitions/code/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/code/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/code/type
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/code/type-parameters
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type-parameters, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        severity: error
        line: 1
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
        severity: error
        line: 4
        found: '{}'
      - file: shop.contract.yaml
        path: /definitions/low-in/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/low-in/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/low-in/type
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/low-in/type-parameters
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type-parameters, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/low-in/rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        severity: error
        line: 1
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
        severity: error
        line: 2
        found: '{}'
      - file: shop.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have domain, because the header of a contract needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /contract/version
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have version, because the header of a contract needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /contract/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because the header of a contract needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /contract/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because the header of a contract needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /definitions
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have definitions, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        severity: error
        line: 1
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
        severity: error
        line: 4
        found: '{}'
      - file: shop.contract.yaml
        path: /rules/is-low/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because a rule needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /rules/is-low/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because a rule needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /rules/is-low/check
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have check, because a rule needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /rules/is-low/failure-message
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have failure-message, because a rule needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /rules/is-low/severity
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have severity, because a rule needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /definitions
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have definitions, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        severity: error
        line: 1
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
        severity: error
        line: 4
        found: '{}'
      - file: shop.contract.yaml
        path: /definitions/sale/description
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have description, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/sale/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/sale/type
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/sale/type-parameters
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type-parameters, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /definitions/sale/rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a definition needs it
        severity: error
        line: 2
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have uses, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        severity: error
        line: 1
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
        severity: error
        line: 2
        found: '{}'
      - file: shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have contract, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /definitions
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have definitions, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a contract file needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        severity: error
        line: 1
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
        severity: error
        line: 16
        found: urn:acme:shop:definition:my_text
      - file: shop.contract.yaml
        path: /definitions/my_text
        rule: urn:urn-smith:core:rule:matches-pattern
        message: 'Key "my_text": Must be lowercase words joined by hyphens, such as my-text'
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
        severity: error
        line: 10
      - file: shop.contract.yaml
        path: /definitions/sale/properties/at
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must end with lowercase words joined by hyphens, such as order-line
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
        severity: error
        line: 46
        found: urn:acme:shop:operation:isBig
      - file: shop.contract.yaml
        path: /operations/isBig
        rule: urn:urn-smith:core:rule:matches-pattern
        message: 'Key "isBig": Must be lowercase words joined by hyphens, such as is-big'
        severity: error
        line: 50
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
        severity: error
        line: 29
      - file: shop.contract.yaml
        path: /rules/is_big
        rule: urn:urn-smith:core:rule:matches-pattern
        message: 'Key "is_big": Must be lowercase words joined by hyphens, such as is-big'
        severity: error
        line: 43
      """

  Scenario: Patterns of JavaScript get the nearest pattern that passes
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
        nearest: "[A-Z]{2}[0-9]{4}"
        severity: error
        line: 17
      - file: shop.contract.yaml
        path: /definitions/ends-only/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: a^b$
        nearest: a^b
        severity: error
        line: 25
      - file: shop.contract.yaml
        path: /definitions/starts-only/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: ^a$b
        nearest: a$b
        severity: error
        line: 33
      - file: shop.contract.yaml
        path: /definitions/short/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: ^GC-\d{8}$
        nearest: GC-[0-9]{8}
        severity: error
        line: 41
      - file: shop.contract.yaml
        path: /definitions/short-in-class/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: "[\\d\\s-]\\w"
        nearest: "[0-9 \\t\\n\\r-][A-Za-z0-9_]"
        severity: error
        line: 49
      - file: shop.contract.yaml
        path: /definitions/branches/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: (?:^a$|^b$)
        nearest: (a|b)
        severity: error
        line: 57
      - file: shop.contract.yaml
        path: /definitions/literal/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: "[(?:^$|](?:a)\\d"
        nearest: "[(?:^$|](a)[0-9]"
        severity: error
        line: 65
      - file: shop.contract.yaml
        path: /definitions/signs/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: \$5\/\.\d
        nearest: "[$]5/\\.[0-9]"
        severity: error
        line: 73
      - file: shop.contract.yaml
        path: /definitions/signs-in-class/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: "[\\$\\/]\\d[a]\\$"
        nearest: "[$/][0-9][a][$]"
        severity: error
        line: 81
      - file: shop.contract.yaml
        path: /definitions/after-class/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: "[a](^b\\d$)"
        nearest: "[a](b[0-9])"
        severity: error
        line: 89
      - file: shop.contract.yaml
        path: /definitions/one-sign/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: $
        nearest: ""
        severity: error
        line: 97
      - file: shop.contract.yaml
        path: /definitions/middle/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: a$b|a^b\d
        nearest: a$b|a^b[0-9]
        severity: error
        line: 105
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
        line: 17
        severity: error
      - file: shop.contract.yaml
        path: /definitions/lazy/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which has no +?
        found: a+?
        line: 25
        severity: error
      - file: shop.contract.yaml
        path: /definitions/word-end/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which has no \b
        found: \d\bfoo
        line: 33
        severity: error
      - file: shop.contract.yaml
        path: /definitions/not-digit/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which has no \D
        found: "[\\D]"
        line: 41
        severity: error
      - file: shop.contract.yaml
        path: /definitions/open/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485) with at most 2000 steps
        found: \+?(
        line: 49
        severity: error
      - file: shop.contract.yaml
        path: /definitions/open-after-class/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485) with at most 2000 steps
        found: "[+?]("
        line: 57
        severity: error
      - file: shop.contract.yaml
        path: /definitions/open-group/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485) with at most 2000 steps
        found: \p{L}\n(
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
        nearest: the rule urn:urn-smith:core:rule:matches-pattern
        severity: error
        line: 15
      - file: shop.contract.yaml
        path: /definitions/name/maxLength
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a definition has no key maxLength
        nearest: the rule urn:urn-smith:core:rule:at-most-characters
        severity: error
        line: 22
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
              severity: error
            other-type:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - string
              check: urn:acme:shop:operation:other-type-check
              failure-message: Must keep the rule
              severity: error
            no-value:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:shop:operation:no-value-check
              failure-message: Must keep the rule
              severity: error
            on-order:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - object
              check: urn:acme:shop:operation:on-order-check
              failure-message: Must keep the rule
              severity: error
            on-output:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - output
              check: urn:acme:shop:operation:on-output-check
              failure-message: Must keep the rule
              severity: error
            on-operation:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - operation
              check: urn:acme:shop:operation:on-operation-check
              failure-message: Must keep the rule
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
        line: 16
        severity: error
      - file: shop.contract.yaml
        path: /definitions/code/rules/0/urn:acme:shop:rule:other-type
        rule: urn:urn-smith:contract-checking:rule:listed-place
        message: Must be a rule whose check gets value, with the types of this place
        found: urn:acme:shop:operation:other-type-check gets value as urn:acme:shop:definition:price
        line: 29
        severity: error
      - file: shop.contract.yaml
        path: /definitions/size/rules/0/urn:acme:shop:rule:no-value
        rule: urn:urn-smith:contract-checking:rule:listed-place
        message: Must be a rule whose check gets value, with the types of this place
        found: urn:acme:shop:operation:no-value-check gets a map with total
        line: 36
        severity: error
      - file: shop.contract.yaml
        path: /definitions/order/rules/1/urn:acme:shop:rule:on-order
        rule: urn:urn-smith:contract-checking:rule:listed-place
        message: Must be a rule whose check gets value, with the types of this place
        found: urn:acme:shop:operation:on-order-check gets a map with total
        line: 48
        severity: error
      - file: shop.contract.yaml
        path: /operations/pay/outputs/0/result/rules/0/urn:acme:shop:rule:on-output
        rule: urn:urn-smith:contract-checking:rule:listed-place
        message: Must be a rule whose check gets input and output, with the types of this place
        found: urn:acme:shop:operation:on-output-check gets a map with input
        severity: error
        line: 207
      - file: shop.contract.yaml
        path: /operations/close/rules/0/urn:acme:shop:rule:on-operation
        rule: urn:urn-smith:contract-checking:rule:listed-place
        message: Must be a rule whose check gets input, with the types of this place
        found: urn:acme:shop:operation:on-operation-check gets decimal
        severity: error
        line: 221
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
        found: nothing
        line: 5
        severity: error
      - file: shop.contract.yaml
        path: /definitions/code/intent
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must not be empty, because intent needs a value
        found: nothing
        line: 23
        severity: error
      - file: shop.contract.yaml
        path: /definitions/order/properties/description
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the name of a type, or a definition with its type arguments
        found: nothing
        line: 34
        severity: error
      - file: shop.contract.yaml
        path: /rules/kept/failure-message
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a string
        found: nothing
        line: 46
        severity: error
      - file: shop.contract.yaml
        path: /operations/kept-check/description
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a string
        found: "5"
        severity: error
        line: 50
      """

  Scenario: A union whose variants are the URN of one part
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            order:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: union
              variants: urn:acme:shop:definition:paid
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/order/variants
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map from the name of each variant to an object definition
        found: urn:acme:shop:definition:paid
        severity: error
        line: 16
      """

  Scenario: An input that is the word Object
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            order-id:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations:
            pay:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: Object
              outputs:
                - paid:
                    value: urn:acme:shop:definition:order-id
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/pay/input
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be a type that exists
        found: Object
        nearest: a definition with the type object
        severity: error
        line: 22
      """

  Scenario: A decimal parameter with the value true
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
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
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: true
              type: decimal
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/price/rules/0/urn:urn-smith:core:rule:at-least-bound/bound
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a decimal for the parameter bound
        found: "true"
        severity: error
        line: 16
      """

  Scenario: The second of two parameters has a wrong name
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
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
              type-parameters: none
              rules:
                - urn:acme:shop:rule:between:
                    low: 1
                    top: 2
              type: decimal
            between-input:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              type: object
              properties:
                value: decimal
                low: decimal
                high: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - low
                      - high
          rules:
            between:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:shop:operation:between-check
              failure-message: Must not be {value}
              severity: error
          operations:
            between-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:between-input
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
        path: /definitions/price/rules/0/urn:acme:shop:rule:between/top
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must not give top, because the rule takes only low and high
        found: top
        severity: error
        line: 17
      - file: shop.contract.yaml
        path: /rules/between/failure-message
        rule: urn:urn-smith:contract-checking:rule:message-parameters
        message: Must not name {value}, because the rule takes only low and high
        found: Must not be {value}
        severity: error
        line: 41
      """
