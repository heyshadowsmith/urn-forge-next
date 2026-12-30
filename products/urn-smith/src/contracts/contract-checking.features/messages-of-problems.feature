Feature: problems-of-set
  The problems that check finds in the mistakes of fixtures/messages, each with what it found and where.

  Scenario: Type typo, type number, type text, type array word, part plural, part short, part section, part other typo, rule max length, rule wrong section, form choices map, form required text
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: The customers of the shop
            intent: Gives each customer one record
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer-id:
              description: The number of a customer
              intent: Names one customer in each system
              type: string
              type-parameters: none
              rules: none
            customer:
              description: A customer with a number and a name
              intent: Holds what the shop knows of a customer
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: urn:acme:people:definition:customer-id
                name: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
                      - name
            old-name:
              description: The name of a customer in the old system. Use customer in its place
              intent: Reads records of the old system
              deprecated: true
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a small shop
            intent: Lets each program price an order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            status:
              description: The step of an order
              intent: Moves the order through its steps
              type: strng
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      open: Open
                      paid: Paid
                      sent: Sent
            price:
              description: An amount in dollars
              intent: Holds each amount of the shop
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 10000
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            sku:
              description: The code of an item in the shop
              intent: Names one item
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}[0-9]{4}"
            note:
              description: A text that the customer writes
              intent: Tells the shop what the customer wants
              type: text
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:max-length:
                    count: 200
            order-line:
              description: One item with its price and quantity
              intent: Holds what the customer pays for one item
              type: object
              type-parameters: none
              properties:
                item: urn:acme:shop:definition:sku
                price: urn:acme:shop:definition:prices
                quantity: number
                note: urn:acme:shop:definition:note
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
                      - price
                      - quantity
            order-lines:
              description: The lines of an order
              intent: Keeps the lines in the order that the customer picked them
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:order-line
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
            stock:
              description: How many of each item the shop has, by its code
              intent: Tells the shop what it can sell
              type: map
              type-parameters: none
              keys: urn:acme:shop:definition:sku
              values: decimal
              rules: none
            card-payment:
              description: A payment with a card
              intent: Holds the last digits of the card
              type: object
              type-parameters: none
              properties:
                ending: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            cash-payment:
              description: A payment with cash
              intent: Holds the amount that the customer gave
              type: object
              type-parameters: none
              properties:
                given: urn:acme:shop:definition:price
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            payment:
              description: How the customer paid
              intent: Holds what each way to pay needs
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-payment
                cash: urn:acme:shop:definition:cash-payment
              rules: none
            order:
              description: An order of a customer
              intent: Holds what the shop must send
              type: object
              type-parameters: none
              identifier: number
              properties:
                number: string
                customer: urn:acme:people:definition:customer-ident
                lines: order-lines
                status: urn:acme:shop:rule:status
                payment: urn:acme:shop:definition:payment
                tags: array
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - customer
                      - lines
                      - status
                - urn:acme:shop:definition:paid-with-payment: none
            order-check-input:
              description: An order to check against a rule
              intent: Types the input of the check of the order rule
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: value
          rules:
            paid-with-payment:
              description: An order that is paid has a payment
              intent: Keeps an order with no payment from being paid
              applies-to:
                - object
              check: urn:acme:shop:operation:paid-with-payment-check
              failure-message: An order that is paid must have a payment
              severity: error
          operations:
            paid-with-payment-check:
              description: True when the order is open or has a payment
              intent: Checks the rule paid-with-payment
              type-parameters: none
              input: urn:acme:shop:definition:order-check-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            total:
              description: The sum of the price times the quantity of each line
              intent: Gives each program the same total
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
            send:
              description: Sends an order that is paid
              intent: Keeps an order that is not paid in the shop
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:shop:operation:cannot-send
                - done:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            cannot-send:
              description: True when the order is not paid
              intent: Tells a caller why send refuses an order
              type-parameters: none
              input: urn:acme:shop:definition:order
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
        path: /definitions/status/type
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        found: strng
        nearest: string
        severity: error
        line: 14
      - file: shop.contract.yaml
        path: /definitions/note/type
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        found: text
        nearest: string
        severity: error
        line: 45
      - file: shop.contract.yaml
        path: /definitions/note/rules/0/urn:urn-smith:core:rule:max-length
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of a rule that exists
        found: urn:urn-smith:core:rule:max-length
        nearest: urn:urn-smith:core:rule:at-most-characters
        severity: error
        line: 48
      - file: shop.contract.yaml
        path: /definitions/order-line/properties/price
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        found: urn:acme:shop:definition:prices
        nearest: urn:acme:shop:definition:price
        severity: error
        line: 57
      - file: shop.contract.yaml
        path: /definitions/order-line/properties/quantity
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        found: number
        nearest: decimal
        severity: error
        line: 58
      - file: shop.contract.yaml
        path: /definitions/order/properties/customer
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        severity: error
        line: 120
        found: urn:acme:people:definition:customer-ident
        allowed: string, decimal, boolean, urn:acme:shop:definition:status, urn:acme:shop:definition:price, urn:acme:shop:definition:sku, urn:acme:shop:definition:note, urn:acme:shop:definition:order-line, urn:acme:shop:definition:order-lines, urn:acme:shop:definition:stock, urn:acme:shop:definition:card-payment, urn:acme:shop:definition:cash-payment, urn:acme:shop:definition:payment, urn:acme:shop:definition:order-check-input
      - file: shop.contract.yaml
        path: /definitions/order/properties/lines
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        found: order-lines
        nearest: urn:acme:shop:definition:order-lines
        severity: error
        line: 121
      - file: shop.contract.yaml
        path: /definitions/order/properties/status
        rule: urn:urn-smith:contract-checking:rule:right-section
        message: Must be a type that exists
        found: urn:acme:shop:rule:status
        nearest: urn:acme:shop:definition:status
        severity: error
        line: 122
      - file: shop.contract.yaml
        path: /definitions/order/properties/tags
        rule: urn:urn-smith:contract-checking:rule:type-with-structure
        message: Must not be array alone, because only a definition says what is in it
        found: array
        severity: error
        line: 124
      - file: shop.contract.yaml
        path: /definitions/order/rules/1/urn:acme:shop:definition:paid-with-payment
        rule: urn:urn-smith:contract-checking:rule:right-section
        message: Must be the URN of a rule that exists
        found: urn:acme:shop:definition:paid-with-payment
        nearest: urn:acme:shop:rule:paid-with-payment
        severity: error
        line: 132
      - file: shop.contract.yaml
        path: /definitions/status/rules/0/urn:urn-smith:core:rule:one-of-choices/choices
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a list for the parameter choices
        severity: error
        line: 18
        found: a map with open, paid and sent
      - file: shop.contract.yaml
        path: /definitions/order-check-input/rules/0/urn:urn-smith:core:rule:required-properties/properties
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a list for the parameter properties
        severity: error
        line: 142
        found: value
      """

  Scenario: Type integer, type enum, rule typo, form choices text, form type args, variant string, variant kind, identifier optional, required typo, guard not boolean, check not operation, rule arg name
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: The customers of the shop
            intent: Gives each customer one record
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer-id:
              description: The number of a customer
              intent: Names one customer in each system
              type: string
              type-parameters: none
              rules: none
            customer:
              description: A customer with a number and a name
              intent: Holds what the shop knows of a customer
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: urn:acme:people:definition:customer-id
                name: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
                      - name
            old-name:
              description: The name of a customer in the old system. Use customer in its place
              intent: Reads records of the old system
              deprecated: true
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a small shop
            intent: Lets each program price an order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            status:
              description: The step of an order
              intent: Moves the order through its steps
              type: enum
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices: open, paid, sent
            price:
              description: An amount in dollars
              intent: Holds each amount of the shop
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 10000
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    count: 2
            sku:
              description: The code of an item in the shop
              intent: Names one item
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}[0-9]{4}"
            note:
              description: A text that the customer writes
              intent: Tells the shop what the customer wants
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-chars:
                    count: 200
            order-line:
              description: One item with its price and quantity
              intent: Holds what the customer pays for one item
              type: object
              type-parameters: none
              properties:
                item: urn:acme:shop:definition:sku
                price: urn:acme:shop:definition:price
                quantity: integer
                note: urn:acme:shop:definition:note
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
                      - price
                      - quantity~
            order-lines:
              description: The lines of an order
              intent: Keeps the lines in the order that the customer picked them
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:order-line
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
            stock:
              description: How many of each item the shop has, by its code
              intent: Tells the shop what it can sell
              type: map
              type-parameters: none
              keys: urn:acme:shop:definition:sku
              values: decimal
              rules: none
            card-payment:
              description: A payment with a card
              intent: Holds the last digits of the card
              type: object
              type-parameters: none
              properties:
                kind: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            cash-payment:
              description: A payment with cash
              intent: Holds the amount that the customer gave
              type: object
              type-parameters: none
              properties:
                given: urn:acme:shop:definition:price
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            payment:
              description: How the customer paid
              intent: Holds what each way to pay needs
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-payment
                cash: string
              rules: none
            order:
              description: An order of a customer
              intent: Holds what the shop must send
              type: object
              type-parameters: none
              identifier: status
              properties:
                number: string
                customer: urn:acme:people:definition:customer-id
                lines: urn:acme:shop:definition:order-lines
                status: urn:acme:shop:definition:status
                payment: urn:acme:shop:definition:payment
                tags:
                  urn:urn-smith:core:definition:list-of:
                    type: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - customer
                      - lines
                - urn:acme:shop:rule:paid-with-payment: none
            order-check-input:
              description: An order to check against a rule
              intent: Types the input of the check of the order rule
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            paid-with-payment:
              description: An order that is paid has a payment
              intent: Keeps an order with no payment from being paid
              applies-to:
                - object
              check: urn:acme:shop:operation:total
              failure-message: An order that is paid must have a payment
              severity: error
          operations:
            paid-with-payment-check:
              description: True when the order is open or has a payment
              intent: Checks the rule paid-with-payment
              type-parameters: none
              input: urn:acme:shop:definition:order-check-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            total:
              description: The sum of the price times the quantity of each line
              intent: Gives each program the same total
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
            send:
              description: Sends an order that is paid
              intent: Keeps an order that is not paid in the shop
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:shop:operation:total
                - done:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            cannot-send:
              description: True when the order is not paid
              intent: Tells a caller why send refuses an order
              type-parameters: none
              input: urn:acme:shop:definition:order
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
        path: /definitions/status/type
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        found: enum
        nearest: string
        severity: error
        line: 14
      - file: shop.contract.yaml
        path: /definitions/note/rules/0/urn:urn-smith:core:rule:at-most-chars
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of a rule that exists
        severity: error
        line: 45
        found: urn:urn-smith:core:rule:at-most-chars
        allowed: urn:urn-smith:core:rule:one-of-choices, urn:urn-smith:core:rule:at-least-characters, urn:urn-smith:core:rule:at-most-characters, urn:urn-smith:core:rule:matches-pattern, urn:urn-smith:core:rule:standard-format
      - file: shop.contract.yaml
        path: /definitions/order-line/properties/quantity
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        found: integer
        nearest: decimal
        severity: error
        line: 55
      - file: shop.contract.yaml
        path: /definitions/order/properties/tags/urn:urn-smith:core:definition:list-of
        rule: urn:urn-smith:contract-checking:rule:type-arguments-match
        message: Must give a type for t and not give type, because urn:urn-smith:core:definition:list-of takes only t
        severity: error
        line: 122
      - file: shop.contract.yaml
        path: /definitions/status/rules/0/urn:urn-smith:core:rule:one-of-choices/choices
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a list for the parameter choices
        severity: error
        line: 18
        found: open, paid, sent
      - file: shop.contract.yaml
        path: /definitions/price/rules/2/urn:urn-smith:core:rule:at-most-fraction-digits/count
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must not give count, because the rule takes only digits
        found: count
        severity: error
        line: 30
      - file: shop.contract.yaml
        path: /definitions/order-line/rules/0/urn:urn-smith:core:rule:required-properties/properties/2
        rule: urn:urn-smith:contract-checking:rule:known-property
        message: Must be a property of the object
        allowed: item, price, quantity, note
        nearest: quantity
        found: quantity~
        severity: error
        line: 62
      - file: shop.contract.yaml
        path: /rules/paid-with-payment/check
        rule: urn:urn-smith:contract-checking:rule:rule-check-gives-boolean
        message: Must name an operation whose only output is a boolean
        nearest: urn:acme:shop:operation:paid-with-payment-check
        found: urn:acme:shop:operation:total
        severity: error
        line: 148
      - file: shop.contract.yaml
        path: /definitions/payment/variants/card
        rule: urn:urn-smith:contract-checking:rule:tagged-variants
        message: Must be an object with no property kind, because the union writes the name of the variant there
        severity: error
        line: 106
        found: urn:acme:shop:definition:card-payment
      - file: shop.contract.yaml
        path: /definitions/payment/variants/cash
        rule: urn:urn-smith:contract-checking:rule:tagged-variants
        message: Must be an object definition, and the type of this is string
        found: string
        nearest: urn:acme:shop:definition:cash-payment
        severity: error
        line: 107
      - file: shop.contract.yaml
        path: /definitions/order/identifier
        rule: urn:urn-smith:contract-checking:rule:identifier-property
        message: Must name a required property of the object that is a string or a decimal
        severity: error
        line: 114
        found: status
        allowed: number, customer
      - file: shop.contract.yaml
        path: /operations/send/outputs/0/refused/when
        rule: urn:urn-smith:contract-checking:rule:condition-fits-operation
        message: Must name an operation that takes the same input and gives one boolean
        nearest: urn:acme:shop:operation:cannot-send
        found: urn:acme:shop:operation:total
        severity: error
        line: 183
      """

  Scenario: Type list, type list inline, part domain typo, rule short, key typo, key synonym, key type params, key required, key output, name constructor, miss intent, miss rules
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: The customers of the shop
            intent: Gives each customer one record
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer-id:
              description: The number of a customer
              intent: Names one customer in each system
              type: string
              type-parameters: none
              rules: none
            customer:
              description: A customer with a number and a name
              intent: Holds what the shop knows of a customer
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: urn:acme:people:definition:customer-id
                name: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
                      - name
            old-name:
              description: The name of a customer in the old system. Use customer in its place
              intent: Reads records of the old system
              deprecated: true
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a small shop
            intent: Lets each program price an order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            status:
              description: The step of an order
              intent: Moves the order through its steps
              type: string
              type-parameters: none
              rules:
                - one-of-choices:
                    choices:
                      - open
                      - paid
                      - sent
            price:
              description: An amount in dollars
              intnet: Holds each amount of the shop
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 10000
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            sku:
              description: The code of an item in the shop
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}[0-9]{4}"
            note:
              description: A text that the customer writes
              intent: Tells the shop what the customer wants
              type: string
              typeParameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 200
            order-line:
              description: One item with its price and quantity
              intent: Holds what the customer pays for one item
              type: object
              type-parameters: none
              properties:
                item: urn:acme:shop:definition:sku
                price: urn:acme:shop:definition:price
                quantity: decimal
                constructor: urn:acme:shop:definition:note
              required:
                - item
                - price
                - quantity
              rules: none
            order-lines:
              description: The lines of an order
              intent: Keeps the lines in the order that the customer picked them
              type: list
              type-parameters: none
              items: urn:acme:shop:definition:order-line
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
            stock:
              description: How many of each item the shop has, by its code
              intent: Tells the shop what it can sell
              type: map
              type-parameters: none
              keys: urn:acme:shop:definition:sku
              values: decimal
              rules: none
            card-payment:
              description: A payment with a card
              intent: Holds the last digits of the card
              type: object
              type-parameters: none
              properties:
                ending: string
              rules: none
            cash-payment:
              description: A payment with cash
              intent: Holds the amount that the customer gave
              type: object
              type-parameters: none
              properties:
                given: urn:acme:shop:definition:price
            payment:
              description: How the customer paid
              intent: Holds what each way to pay needs
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-payment
                cash: urn:acme:shop:definition:cash-payment
              rules: none
            order:
              description: An order of a customer
              intent: Holds what the shop must send
              type: object
              type-parameters: none
              identifier: number
              properties:
                number: string
                customer: urn:acme:people:definition:customer-id
                lines: urn:acme:shop:definition:order-lines
                status: urn:acme:shop~:definition:status
                payment: urn:acme:shop:definition:payment
                tags:
                  list-of: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - customer
                      - lines
                      - status
                - urn:acme:shop:rule:paid-with-payment: none
            order-check-input:
              description: An order to check against a rule
              intent: Types the input of the check of the order rule
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            paid-with-payment:
              description: An order that is paid has a payment
              intent: Keeps an order with no payment from being paid
              applies-to:
                - object
              check: urn:acme:shop:operation:paid-with-payment-check
              failure-message: An order that is paid must have a payment
              solution: Add the payment to the order
              severity: error
          operations:
            paid-with-payment-check:
              description: True when the order is open or has a payment
              intent: Checks the rule paid-with-payment
              type-parameters: none
              input: urn:acme:shop:definition:order-check-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            total:
              description: The sum of the price times the quantity of each line
              intent: Gives each program the same total
              type-parameters: none
              input: urn:acme:shop:definition:order
              output:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
            send:
              description: Sends an order that is paid
              intent: Keeps an order that is not paid in the shop
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:shop:operation:cannot-send
                - done:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            cannot-send:
              description: True when the order is not paid
              intent: Tells a caller why send refuses an order
              type-parameters: none
              input: urn:acme:shop:definition:order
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
        path: /definitions/status/rules/0/one-of-choices
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be the URN of a rule that exists
        found: one-of-choices
        nearest: urn:urn-smith:core:rule:one-of-choices
        severity: error
        line: 17
      - file: shop.contract.yaml
        path: /definitions/price/intnet
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a definition has no key intnet
        nearest: intent
        severity: error
        line: 24
      - file: shop.contract.yaml
        path: /definitions/sku/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because a definition needs it
        severity: error
        line: 34
      - file: shop.contract.yaml
        path: /definitions/note/typeParameters
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a definition has no key typeParameters
        nearest: type-parameters
        severity: error
        line: 45
      - file: shop.contract.yaml
        path: /definitions/order-line/properties/constructor
        rule: urn:urn-smith:contract-checking:rule:free-key
        message: 'Key "constructor": Must not hold constructor, prototype or __proto__'
        severity: error
        line: 58
      - file: shop.contract.yaml
        path: /definitions/order-line/required
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because the rule required-properties names the required properties
        severity: error
        line: 59
      - file: shop.contract.yaml
        path: /definitions/order-lines
        rule: urn:urn-smith:contract-checking:rule:structure-of-an-array
        message: Must have the type array, because it has items
        severity: error
        line: 64
        found: 'type: list'
      - file: shop.contract.yaml
        path: /definitions/cash-payment/rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a definition needs it
        severity: error
        line: 89
      - file: shop.contract.yaml
        path: /definitions/order/properties/status
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be a type that exists
        found: urn:acme:shop~:definition:status
        nearest: urn:acme:shop:definition:status
        severity: error
        line: 115
      - file: shop.contract.yaml
        path: /definitions/order/properties/tags/list-of
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the URN of a definition with its type arguments
        found: list-of
        nearest: urn:urn-smith:core:definition:list-of
        severity: error
        line: 118
      - file: shop.contract.yaml
        path: /rules/paid-with-payment/solution
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a rule has no key solution
        allowed: description, intent, applies-to, check, failure-message, severity, deprecated
        severity: error
        line: 146
      - file: shop.contract.yaml
        path: /operations/total/output
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because an operation has no key output
        nearest: outputs
        severity: error
        line: 165
      """

  Scenario: Part typo, key extra example, name camel property, miss type params, miss when, miss properties, miss keys, miss variants, miss check, miss version, form rules map, form rule bare
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: The customers of the shop
            intent: Gives each customer one record
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer-id:
              description: The number of a customer
              intent: Names one customer in each system
              type: string
              type-parameters: none
              rules: none
            customer:
              description: A customer with a number and a name
              intent: Holds what the shop knows of a customer
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: urn:acme:people:definition:customer-id
                name: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
                      - name
            old-name:
              description: The name of a customer in the old system. Use customer in its place
              intent: Reads records of the old system
              deprecated: true
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            description: The orders of a small shop
            intent: Lets each program price an order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            status:
              description: The step of an order
              intent: Moves the order through its steps
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
                      - sent
            price:
              description: An amount in dollars
              intent: Holds each amount of the shop
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 10000
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            sku:
              description: The code of an item in the shop
              intent: Names one item
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}[0-9]{4}"
            note:
              description: A text that the customer writes
              intent: Tells the shop what the customer wants
              example: gift wrap
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 200
            order-line:
              description: One item with its price and quantity
              intent: Holds what the customer pays for one item
              type: object
              type-parameters: none
              properties:
                item: urn:acme:shop:definition:sku
                price: urn:acme:shop:definition:price
                unitQuantity: decimal
                note: urn:acme:shop:definition:note
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
                      - price
                      - unitQuantity
            order-lines:
              description: The lines of an order
              intent: Keeps the lines in the order that the customer picked them
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:order-line~
              rules:
                urn:urn-smith:core:rule:at-least-items:
                  count: 1
            stock:
              description: How many of each item the shop has, by its code
              intent: Tells the shop what it can sell
              type: map
              type-parameters: none
              values: decimal
              rules: none
            card-payment:
              description: A payment with a card
              intent: Holds the last digits of the card
              type: object
              type-parameters: none
              rules: none
            cash-payment:
              description: A payment with cash
              intent: Holds the amount that the customer gave
              type: object
              type-parameters: none
              properties:
                given: urn:acme:shop:definition:price
              rules: none
            payment:
              description: How the customer paid
              intent: Holds what each way to pay needs
              type: union
              type-parameters: none
              rules: none
            order:
              description: An order of a customer
              intent: Holds what the shop must send
              type: object
              type-parameters: none
              identifier: number
              properties:
                number: string
                customer: urn:acme:people:definition:customer-id
                lines: urn:acme:shop:definition:order-lines
                status: urn:acme:shop:definition:status
                payment: urn:acme:shop:definition:payment
                tags:
                  urn:urn-smith:core:definition:list-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - customer
                      - lines
                      - status
                - urn:acme:shop:rule:paid-with-payment
            order-check-input:
              description: An order to check against a rule
              intent: Types the input of the check of the order rule
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            paid-with-payment:
              description: An order that is paid has a payment
              intent: Keeps an order with no payment from being paid
              applies-to:
                - object
              failure-message: An order that is paid must have a payment
              severity: error
          operations:
            paid-with-payment-check:
              description: True when the order is open or has a payment
              intent: Checks the rule paid-with-payment
              type-parameters: none
              input: urn:acme:shop:definition:order-check-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            total:
              description: The sum of the price times the quantity of each line
              intent: Gives each program the same total
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
              rules: none
            send:
              description: Sends an order that is paid
              intent: Keeps an order that is not paid in the shop
              input: urn:acme:shop:definition:order
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:shop:operation:cannot-send
                - done:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            cannot-send:
              description: True when the order is not paid
              intent: Tells a caller why send refuses an order
              type-parameters: none
              input: urn:acme:shop:definition:order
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
        path: /contract/version
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have version, because the header of a contract needs it
        severity: error
        line: 1
      - file: shop.contract.yaml
        path: /definitions/note/example
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a definition has no key example
        severity: error
        line: 44
        allowed: description, intent, type, type-parameters, properties, items, keys, values, variants, identifier, identifies, deprecated, rules
      - file: shop.contract.yaml
        path: /definitions/order-line/properties/unitQuantity
        rule: urn:urn-smith:core:rule:matches-pattern
        message: 'Key "unitQuantity": Must be lowercase words joined by hyphens, such as unit-quantity'
        severity: error
        line: 58
      - file: shop.contract.yaml
        path: /definitions/order-lines/items
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be a type that exists
        severity: error
        line: 71
        found: urn:acme:shop:definition:order-line~
        allowed: string, decimal, boolean, urn:acme:shop:definition:status, urn:acme:shop:definition:price, urn:acme:shop:definition:sku, urn:acme:shop:definition:note, urn:acme:shop:definition:order-line, urn:acme:shop:definition:stock, urn:acme:shop:definition:card-payment, urn:acme:shop:definition:cash-payment, urn:acme:shop:definition:payment, urn:acme:shop:definition:order, urn:acme:shop:definition:order-check-input
      - file: shop.contract.yaml
        path: /definitions/order-lines/rules
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be none, or a list of rule uses, each with a dash
        severity: error
        line: 72
        found: a map with urn:urn-smith:core:rule:at-least-items
      - file: shop.contract.yaml
        path: /definitions/stock
        rule: urn:urn-smith:contract-checking:rule:structure-of-a-map
        message: Must have keys, because its type is map
        severity: error
        line: 75
      - file: shop.contract.yaml
        path: /definitions/card-payment
        rule: urn:urn-smith:contract-checking:rule:structure-of-an-object
        message: Must have properties, because its type is object
        severity: error
        line: 82
      - file: shop.contract.yaml
        path: /definitions/payment
        rule: urn:urn-smith:contract-checking:rule:structure-of-a-union
        message: Must have variants, because its type is union
        severity: error
        line: 96
      - file: shop.contract.yaml
        path: /definitions/order/rules/1
        rule: urn:urn-smith:core:rule:value-fits-type
        message: 'Must be one rule use: the URN of a rule with a colon, then its arguments or none'
        severity: error
        line: 124
        found: urn:acme:shop:rule:paid-with-payment
      - file: shop.contract.yaml
        path: /rules/paid-with-payment/check
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have check, because a rule needs it
        severity: error
        line: 137
      - file: shop.contract.yaml
        path: /operations/total/outputs/0/result/when
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have when, because an output needs it
        severity: error
        line: 162
      - file: shop.contract.yaml
        path: /operations/send/type-parameters
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type-parameters, because an operation needs it
        severity: error
        line: 166
      """

  Scenario: Key optional, name snake, miss operations, form properties list, form type arg text, form type params all, form nested object, form uses list, one variant, rule arg missing, type map of kind, key prototype
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: The customers of the shop
            intent: Gives each customer one record
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer-id:
              description: The number of a customer
              intent: Names one customer in each system
              type: string
              type-parameters: none
              rules: none
            customer:
              description: A customer with a number and a name
              intent: Holds what the shop knows of a customer
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: urn:acme:people:definition:customer-id
                name: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
                      - name
            old-name:
              description: The name of a customer in the old system. Use customer in its place
              intent: Reads records of the old system
              deprecated: true
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a small shop
            intent: Lets each program price an order in the same way
          uses:
            - urn:urn-smith:core
            - urn:acme:people
          definitions:
            status:
              description: The step of an order
              intent: Moves the order through its steps
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
                      - sent
            price:
              description: An amount in dollars
              intent: Holds each amount of the shop
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound: none
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 10000
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            sku:
              description: The code of an item in the shop
              intent: Names one item
              type:
                string: none
              type-parameters:
                prototype: any
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}[0-9]{4}"
            note:
              description: A text that the customer writes
              intent: Tells the shop what the customer wants
              optional: true
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 200
            order-line:
              description: One item with its price and quantity
              intent: Holds what the customer pays for one item
              type: object
              type-parameters: none
              properties:
                item: urn:acme:shop:definition:sku
                price: urn:acme:shop:definition:price
                quantity: decimal
                note: urn:acme:shop:definition:note
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
                      - price
                      - quantity
            order_lines:
              description: The lines of an order
              intent: Keeps the lines in the order that the customer picked them
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:order-line
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
            stock:
              description: How many of each item the shop has, by its code
              intent: Tells the shop what it can sell
              type: map
              type-parameters:
                t: all
              keys: urn:acme:shop:definition:sku
              values: t
              rules: none
            card-payment:
              description: A payment with a card
              intent: Holds the last digits of the card
              type: object
              type-parameters: none
              properties:
                - ending: string
              rules: none
            cash-payment:
              description: A payment with cash
              intent: Holds the amount that the customer gave
              type: object
              type-parameters: none
              properties:
                given:
                  type: decimal
              rules: none
            payment:
              description: How the customer paid
              intent: Holds what each way to pay needs
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-payment
              rules: none
            order:
              description: An order of a customer
              intent: Holds what the shop must send
              type: object
              type-parameters: none
              identifier: number
              properties:
                number: string
                customer: urn:acme:people:definition:customer-id
                lines: urn:acme:shop:definition:order_lines
                status: urn:acme:shop:definition:status
                payment: urn:acme:shop:definition:payment
                tags:
                  urn:urn-smith:core:definition:list-of: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - customer
                      - lines
                      - status
            order-check-input:
              description: An order to check against a rule
              intent: Types the input of the check of the order rule
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be none, or a map from the URN of each contract to its version
        severity: error
        line: 7
        found: a list
      - file: shop.contract.yaml
        path: /definitions/price/rules
        rule: urn:urn-smith:contract-checking:rule:bounds-in-order
        message: Must give a number to at-least-bound
        severity: error
        line: 27
        found: at-least-bound none, at-most-bound 10000, at-most-fraction-digits 2
      - file: shop.contract.yaml
        path: /definitions/sku/type/string
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be one type, and not a map with other names
        severity: error
        line: 37
        found: a map with string
      - file: shop.contract.yaml
        path: /definitions/sku/type-parameters/prototype
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must not use the key constructor, prototype or __proto__
        severity: error
        line: 39
      - file: shop.contract.yaml
        path: /definitions/note/optional
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a property is optional until the rule required-properties names it
        severity: error
        line: 46
      - file: shop.contract.yaml
        path: /definitions/order_lines
        rule: urn:urn-smith:core:rule:matches-pattern
        message: 'Key "order_lines": Must be lowercase words joined by hyphens, such as order-lines'
        severity: error
        line: 68
      - file: shop.contract.yaml
        path: /definitions/stock/type-parameters/t
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be any, or a list of kinds
        severity: error
        line: 82
        found: all
      - file: shop.contract.yaml
        path: /definitions/card-payment/properties
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map from the name of each property to its type
        severity: error
        line: 91
        found: a list
      - file: shop.contract.yaml
        path: /definitions/cash-payment/properties/given/type
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be one type, and not a map with other names
        severity: error
        line: 101
        found: a map with type
      - file: shop.contract.yaml
        path: /definitions/payment/variants
        rule: urn:urn-smith:core:rule:at-least-entries
        message: Must have 2 or more variants
        severity: error
        line: 108
        found: only card
      - file: shop.contract.yaml
        path: /definitions/order/properties/lines
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must end with lowercase words joined by hyphens, such as order-lines
        severity: error
        line: 120
        found: urn:acme:shop:definition:order_lines
      - file: shop.contract.yaml
        path: /definitions/order/properties/tags/urn:urn-smith:core:definition:list-of
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map that gives each type parameter its type
        severity: error
        line: 124
        found: string
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        severity: error
        line: 1
      """

  Scenario: Name reserved, miss items, form outputs map, form applies text, form input properties, extra items, guard two always, check expression, severity, bounds swapped, body
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: The customers of the shop
            intent: Gives each customer one record
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer-id:
              description: The number of a customer
              intent: Names one customer in each system
              type: string
              type-parameters: none
              rules: none
            customer:
              description: A customer with a number and a name
              intent: Holds what the shop knows of a customer
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: urn:acme:people:definition:customer-id
                name: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
                      - name
            old-name:
              description: The name of a customer in the old system. Use customer in its place
              intent: Reads records of the old system
              deprecated: true
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a small shop
            intent: Lets each program price an order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            status:
              description: The step of an order
              intent: Moves the order through its steps
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
                      - sent
            price:
              description: An amount in dollars
              intent: Holds each amount of the shop
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 10000
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 0
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            sku:
              description: The code of an item in the shop
              intent: Names one item
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}[0-9]{4}"
            string:
              description: A text that the customer writes
              intent: Tells the shop what the customer wants
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 200
            order-line:
              description: One item with its price and quantity
              intent: Holds what the customer pays for one item
              type: object
              type-parameters: none
              properties:
                item: urn:acme:shop:definition:sku
                price: urn:acme:shop:definition:price
                quantity: decimal
                note: urn:acme:shop:definition:string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
                      - price
                      - quantity
            order-lines:
              description: The lines of an order
              intent: Keeps the lines in the order that the customer picked them
              type: array
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
            stock:
              description: How many of each item the shop has, by its code
              intent: Tells the shop what it can sell
              items: decimal
              type: map
              type-parameters: none
              keys: urn:acme:shop:definition:sku
              values: decimal
              rules: none
            card-payment:
              description: A payment with a card
              intent: Holds the last digits of the card
              type: object
              type-parameters: none
              properties:
                ending: string
              rules: none
            cash-payment:
              description: A payment with cash
              intent: Holds the amount that the customer gave
              type: object
              type-parameters: none
              properties:
                given: urn:acme:shop:definition:price
              rules: none
            payment:
              description: How the customer paid
              intent: Holds what each way to pay needs
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-payment
                cash: urn:acme:shop:definition:cash-payment
              rules: none
            order:
              description: An order of a customer
              intent: Holds what the shop must send
              type: object
              type-parameters: none
              identifier: number
              properties:
                number: string
                customer: urn:acme:people:definition:customer-id
                lines: urn:acme:shop:definition:order-lines
                status: urn:acme:shop:definition:status
                payment: urn:acme:shop:definition:payment
                tags:
                  urn:urn-smith:core:definition:list-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - customer
                      - lines
                      - status
                - urn:acme:shop:rule:paid-with-payment: none
            order-check-input:
              description: An order to check against a rule
              intent: Types the input of the check of the order rule
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            paid-with-payment:
              description: An order that is paid has a payment
              intent: Keeps an order with no payment from being paid
              applies-to: object
              check: value.status = paid
              failure-message: An order that is paid must have a payment
              severity: critical
          operations:
            paid-with-payment-check:
              description: True when the order is open or has a payment
              intent: Checks the rule paid-with-payment
              type-parameters: none
              input: urn:acme:shop:definition:order-check-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            total:
              description: The sum of the price times the quantity of each line
              intent: Gives each program the same total
              type-parameters: none
              input:
                order: urn:acme:shop:definition:order
              body: sum(lines.price * lines.quantity)
              outputs:
                result:
                  value: decimal
                  rules: none
                  when: always
              rules: none
            send:
              description: Sends an order that is paid
              intent: Keeps an order that is not paid in the shop
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: always
                - done:
                    value: none
                    rules: none
                    when: always
              rules: none
            cannot-send:
              description: True when the order is not paid
              intent: Tells a caller why send refuses an order
              type-parameters: none
              input: urn:acme:shop:definition:order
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
        path: /definitions/price/rules
        rule: urn:urn-smith:contract-checking:rule:bounds-in-order
        message: Must have each lower bound at most its upper bound, and below it when either is exclusive
        severity: error
        line: 27
        found: at-least-bound 10000, at-most-bound 0, at-most-fraction-digits 2
      - file: shop.contract.yaml
        path: /definitions/string
        rule: urn:urn-smith:contract-checking:rule:not-reserved
        message: 'Key "string": Must not be a kind or one of none, always, otherwise and any'
        severity: error
        line: 42
      - file: shop.contract.yaml
        path: /definitions/order-lines
        rule: urn:urn-smith:contract-checking:rule:structure-of-an-array
        message: Must have items, because its type is array
        severity: error
        line: 66
      - file: shop.contract.yaml
        path: /definitions/stock
        rule: urn:urn-smith:contract-checking:rule:structure-of-an-array
        message: Must not have items, because its type is map
        severity: error
        line: 74
        found: 'type: map'
      - file: shop.contract.yaml
        path: /rules/paid-with-payment/applies-to
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a list of the kinds that the rule applies to
        severity: error
        line: 146
        found: object
      - file: shop.contract.yaml
        path: /rules/paid-with-payment/check
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be the URN of an operation that exists
        found: value.status = paid
        nearest: urn:acme:shop:operation:paid-with-payment-check
        severity: error
        line: 147
      - file: shop.contract.yaml
        path: /rules/paid-with-payment/severity
        rule: urn:urn-smith:core:rule:one-of-choices
        message: Must be one of the allowed values
        found: critical
        allowed: error, warning
        nearest: error
        severity: error
        line: 149
      - file: shop.contract.yaml
        path: /operations/total/input/order
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be one type, and not a map with other names
        found: a map with order
        severity: error
        line: 167
      - file: shop.contract.yaml
        path: /operations/total/outputs
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a list of outputs, each with a dash and its name
        found: a map with result
        severity: error
        line: 169
      - file: shop.contract.yaml
        path: /operations/total/body
        rule: urn:urn-smith:core:rule:known-key
        message: Must not have a body, because a contract holds no implementation
        severity: error
        line: 168
      - file: shop.contract.yaml
        path: /operations/send/outputs
        rule: urn:urn-smith:contract-checking:rule:guards-in-order
        message: Must have an operation as the guard of each output but the last, and otherwise as the guard of the last
        found: refused when always, done when always
        severity: error
        line: 180
      """

  Scenario: Form rule no args, guard boolean, guard expression, severity warn, two lower, definition text, applies to all, kind twice
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: The customers of the shop
            intent: Gives each customer one record
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer-id:
              description: The number of a customer
              intent: Names one customer in each system
              type: string
              type-parameters: none
              rules: none
            customer:
              description: A customer with a number and a name
              intent: Holds what the shop knows of a customer
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: urn:acme:people:definition:customer-id
                name: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
                      - name
            old-name:
              description: The name of a customer in the old system. Use customer in its place
              intent: Reads records of the old system
              deprecated: true
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a small shop
            intent: Lets each program price an order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            status:
              description: The step of an order
              intent: Moves the order through its steps
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
                      - sent
            price:
              description: An amount in dollars
              intent: Holds each amount of the shop
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:more-than-bound:
                    bound: 1
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 10000
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            sku:
              description: The code of an item in the shop
              intent: Names one item
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}[0-9]{4}"
            note: string
            order-line:
              description: One item with its price and quantity
              intent: Holds what the customer pays for one item
              type: object
              type-parameters: none
              properties:
                item: urn:acme:shop:definition:sku
                price: urn:acme:shop:definition:price
                quantity: decimal
                note: urn:acme:shop:definition:note
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
                      - price
                      - quantity
            order-lines:
              description: The lines of an order
              intent: Keeps the lines in the order that the customer picked them
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:order-line
              rules:
                - urn:urn-smith:core:rule:at-least-items: 1
            stock:
              description: How many of each item the shop has, by its code
              intent: Tells the shop what it can sell
              type: map
              type-parameters:
                t:
                  - string
                  - string
              keys: urn:acme:shop:definition:sku
              values: decimal
              rules: none
            card-payment:
              description: A payment with a card
              intent: Holds the last digits of the card
              type: object
              type-parameters: none
              properties:
                ending: string
              rules: none
            cash-payment:
              description: A payment with cash
              intent: Holds the amount that the customer gave
              type: object
              type-parameters: none
              properties:
                given: urn:acme:shop:definition:price
              rules: none
            payment:
              description: How the customer paid
              intent: Holds what each way to pay needs
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-payment
                cash: urn:acme:shop:definition:cash-payment
              rules: none
            order:
              description: An order of a customer
              intent: Holds what the shop must send
              type: object
              type-parameters: none
              identifier: number
              properties:
                number: string
                customer: urn:acme:people:definition:customer-id
                lines: urn:acme:shop:definition:order-lines
                status: urn:acme:shop:definition:status
                payment: urn:acme:shop:definition:payment
                tags:
                  urn:urn-smith:core:definition:list-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - customer
                      - lines
                      - status
                - urn:acme:shop:rule:paid-with-payment: none
            order-check-input:
              description: An order to check against a rule
              intent: Types the input of the check of the order rule
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            paid-with-payment:
              description: An order that is paid has a payment
              intent: Keeps an order with no payment from being paid
              applies-to: all
              check: urn:acme:shop:operation:paid-with-payment-check
              failure-message: An order that is paid must have a payment
              severity: warn
          operations:
            paid-with-payment-check:
              description: True when the order is open or has a payment
              intent: Checks the rule paid-with-payment
              type-parameters: none
              input: urn:acme:shop:definition:order-check-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            total:
              description: The sum of the price times the quantity of each line
              intent: Gives each program the same total
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: true
              rules: none
            send:
              description: Sends an order that is paid
              intent: Keeps an order that is not paid in the shop
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: status != paid
                - done:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            cannot-send:
              description: True when the order is not paid
              intent: Tells a caller why send refuses an order
              type-parameters: none
              input: urn:acme:shop:definition:order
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
        path: /definitions/price/rules
        rule: urn:urn-smith:contract-checking:rule:one-bound-per-side
        message: Must have at most one lower and one upper bound for each measure
        severity: error
        line: 27
        found: at-least-bound 0, more-than-bound 1, at-most-bound 10000, at-most-fraction-digits 2
      - file: shop.contract.yaml
        path: /definitions/note
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map of the fields of a definition
        severity: error
        line: 44
        found: string
      - file: shop.contract.yaml
        path: /definitions/order-lines/rules/0/urn:urn-smith:core:rule:at-least-items
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be none, or a map from the name of each parameter of the rule to its value
        severity: error
        line: 68
        found: '1'
      - file: shop.contract.yaml
        path: /definitions/stock/type-parameters/t/1
        rule: urn:urn-smith:core:rule:distinct-items
        message: 'Must not have an item two times: this item is also at index 0'
        severity: error
        line: 76
        found: string
      - file: shop.contract.yaml
        path: /rules/paid-with-payment/applies-to
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a list of the kinds that the rule applies to
        severity: error
        line: 143
        found: all
      - file: shop.contract.yaml
        path: /rules/paid-with-payment/severity
        rule: urn:urn-smith:core:rule:one-of-choices
        message: Must be one of the allowed values
        found: warn
        allowed: error, warning
        nearest: warning
        severity: error
        line: 146
      - file: shop.contract.yaml
        path: /operations/total/outputs/0/result/when
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be always, otherwise or the URN of an operation
        found: "true"
        severity: error
        line: 168
      - file: shop.contract.yaml
        path: /operations/send/outputs/0/refused/when
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be always, otherwise or the URN of an operation that exists
        found: status != paid
        allowed: always, otherwise, urn:acme:shop:operation:total, urn:acme:shop:operation:cannot-send
        severity: error
        line: 179
      """

  Scenario: Form type no args, identifier missing, guard other input, message param, rule wrong kind, choices refused, pattern digit, cycle type, map keys decimal, deprecated, items none
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: The customers of the shop
            intent: Gives each customer one record
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer-id:
              description: The number of a customer
              intent: Names one customer in each system
              type: string
              type-parameters: none
              rules: none
            customer:
              description: A customer with a number and a name
              intent: Holds what the shop knows of a customer
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: urn:acme:people:definition:customer-id
                name: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
                      - name
            old-name:
              description: The name of a customer in the old system. Use customer in its place
              intent: Reads records of the old system
              deprecated: true
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a small shop
            intent: Lets each program price an order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            status:
              description: The step of an order
              intent: Moves the order through its steps
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
                      - sent
                - urn:urn-smith:core:rule:at-least-characters:
                    count: 10
            price:
              description: An amount in dollars
              intent: Holds each amount of the shop
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 10000
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            sku:
              description: The code of an item in the shop
              intent: Names one item
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "^[A-Z]{3}\\d{4}$"
            note:
              description: A text that the customer writes
              intent: Tells the shop what the customer wants
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 200
            order-line:
              description: One item with its price and quantity
              intent: Holds what the customer pays for one item
              type: object
              type-parameters: none
              properties:
                item: urn:acme:shop:definition:sku
                price: urn:acme:shop:definition:price
                quantity: decimal
                parent: urn:acme:shop:definition:order-line
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
                      - price
                      - quantity
                      - parent
            order-lines:
              description: The lines of an order
              intent: Keeps the lines in the order that the customer picked them
              type: array
              type-parameters: none
              items: none
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
            stock:
              description: How many of each item the shop has, by its code
              intent: Tells the shop what it can sell
              type: map
              type-parameters: none
              keys: decimal
              values: decimal
              rules: none
            card-payment:
              description: A payment with a card
              intent: Holds the last digits of the card
              type: object
              type-parameters: none
              properties:
                ending: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            cash-payment:
              description: A payment with cash
              intent: Holds the amount that the customer gave
              type: object
              type-parameters: none
              properties:
                given: urn:acme:shop:definition:price
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            payment:
              description: How the customer paid
              intent: Holds what each way to pay needs
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-payment
                cash: urn:acme:shop:definition:cash-payment
              rules: none
            order:
              description: An order of a customer
              intent: Holds what the shop must send
              type: object
              type-parameters: none
              identifier: id
              properties:
                number: string
                customer: urn:acme:people:definition:old-name
                lines: urn:acme:shop:definition:order-lines
                status: urn:acme:shop:definition:status
                payment: urn:acme:shop:definition:payment
                tags:
                  urn:urn-smith:core:definition:list-of
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - customer
                      - lines
                      - status
                - urn:acme:shop:rule:paid-with-payment: none
            order-check-input:
              description: An order to check against a rule
              intent: Types the input of the check of the order rule
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            paid-with-payment:
              description: An order that is paid has a payment
              intent: Keeps an order with no payment from being paid
              applies-to:
                - object
              check: urn:acme:shop:operation:paid-with-payment-check
              failure-message: An order that is {status} must have a payment
              severity: error
          operations:
            paid-with-payment-check:
              description: True when the order is open or has a payment
              intent: Checks the rule paid-with-payment
              type-parameters: none
              input: urn:acme:shop:definition:order-check-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            total:
              description: The sum of the price times the quantity of each line
              intent: Gives each program the same total
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
            send:
              description: Sends an order that is paid
              intent: Keeps an order that is not paid in the shop
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:shop:operation:paid-with-payment-check
                - done:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            cannot-send:
              description: True when the order is not paid
              intent: Tells a caller why send refuses an order
              type-parameters: none
              input: urn:acme:shop:definition:order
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
        path: /definitions/order-lines/items
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type, and none is not one
        severity: error
        line: 74
        found: none
      - file: shop.contract.yaml
        path: /definitions/order/properties/tags
        rule: urn:urn-smith:contract-checking:rule:type-arguments-match
        message: Must give a type for t, because urn:urn-smith:core:definition:list-of takes t
        severity: error
        line: 127
        found: urn:urn-smith:core:definition:list-of
      - file: shop.contract.yaml
        path: /definitions/sku/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        found: ^[A-Z]{3}\d{4}$
        nearest: "[A-Z]{3}[0-9]{4}"
        severity: error
        line: 43
      - file: shop.contract.yaml
        path: /definitions/note/rules/0/urn:urn-smith:core:rule:at-most-bound
        rule: urn:urn-smith:contract-checking:rule:listed-place
        message: Must be a rule for string, and this rule is for decimal
        found: urn:urn-smith:core:rule:at-most-bound
        nearest: urn:urn-smith:core:rule:at-most-characters
        severity: error
        line: 50
      - file: shop.contract.yaml
        path: /definitions/order-line
        rule: urn:urn-smith:contract-checking:rule:finite-definition
        message: 'Must have a finite value: a list, a map, an optional property or another variant must end each chain back to it'
        severity: error
        line: 52
        found: order-line must have parent, which leads back to order-line
      - file: shop.contract.yaml
        path: /definitions/status/rules
        rule: urn:urn-smith:contract-checking:rule:satisfiable-definition
        message: Must have a value, but each choice of one-of-choices breaks another rule
        severity: error
        line: 16
      - file: shop.contract.yaml
        path: /rules/paid-with-payment/failure-message
        rule: urn:urn-smith:contract-checking:rule:message-parameters
        message: Must not name {status}, because the rule takes no parameters
        severity: error
        line: 155
        found: An order that is {status} must have a payment
      - file: shop.contract.yaml
        path: /definitions/stock/keys
        rule: urn:urn-smith:contract-checking:rule:string-keys
        message: Must be string, or a definition that narrows string
        severity: error
        line: 83
        found: decimal
      - file: shop.contract.yaml
        path: /definitions/order/identifier
        rule: urn:urn-smith:contract-checking:rule:identifier-property
        message: Must name a required property of the object that is a string or a decimal
        severity: error
        line: 120
        allowed: number, customer, status
        found: id
      - file: shop.contract.yaml
        path: /operations/send/outputs/0/refused/when
        rule: urn:urn-smith:contract-checking:rule:condition-fits-operation
        message: Must name an operation that takes the same input and gives one boolean
        nearest: urn:acme:shop:operation:cannot-send
        found: urn:acme:shop:operation:paid-with-payment-check
        severity: error
        line: 189
      - file: shop.contract.yaml
        path: /definitions/order/properties/customer
        rule: urn:urn-smith:contract-checking:rule:deprecated-part
        message: Must not name urn:acme:people:definition:old-name, which its contract marks deprecated
        severity: warning
        line: 123
        found: urn:acme:people:definition:old-name
        allowed: urn:acme:people:definition:customer-id, urn:acme:people:definition:customer
      """

  Scenario: Form flow, form empty map, number exp, type empty
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: The customers of the shop
            intent: Gives each customer one record
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer-id:
              description: The number of a customer
              intent: Names one customer in each system
              type: string
              type-parameters: none
              rules: none
            customer:
              description: A customer with a number and a name
              intent: Holds what the shop knows of a customer
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: urn:acme:people:definition:customer-id
                name: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
                      - name
            old-name:
              description: The name of a customer in the old system. Use customer in its place
              intent: Reads records of the old system
              deprecated: true
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a small shop
            intent: Lets each program price an order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            status:
              description: The step of an order
              intent: Moves the order through its steps
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices: [open, paid, sent]
            price:
              description: An amount in dollars
              intent: Holds each amount of the shop
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 1e4
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            sku:
              description: The code of an item in the shop
              intent: Names one item
              type: {}
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}[0-9]{4}"
            note:
              description: A text that the customer writes
              intent: Tells the shop what the customer wants
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 200
            order-line:
              description: One item with its price and quantity
              intent: Holds what the customer pays for one item
              type: object
              type-parameters: none
              properties:
                item: urn:acme:shop:definition:sku
                price: urn:acme:shop:definition:price
                quantity: decimal
                note: urn:acme:shop:definition:note
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
                      - price
                      - quantity
            order-lines:
              description: The lines of an order
              intent: Keeps the lines in the order that the customer picked them
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:order-line
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
            stock:
              description: How many of each item the shop has, by its code
              intent: Tells the shop what it can sell
              type: map
              type-parameters: none
              keys: urn:acme:shop:definition:sku
              values: decimal
              rules: none
            card-payment:
              description: A payment with a card
              intent: Holds the last digits of the card
              type: object
              type-parameters: none
              properties:
                ending: string
              rules: none
            cash-payment:
              description: A payment with cash
              intent: Holds the amount that the customer gave
              type: object
              type-parameters: none
              properties:
                given: urn:acme:shop:definition:price
              rules: []
            payment:
              description: How the customer paid
              intent: Holds what each way to pay needs
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-payment
                cash: urn:acme:shop:definition:cash-payment
              rules: none
            order:
              description: An order of a customer
              intent: Holds what the shop must send
              type: object
              type-parameters: none
              identifier: number
              properties:
                number: string
                customer: urn:acme:people:definition:customer-id
                lines: urn:acme:shop:definition:order-lines
                status: urn:acme:shop:definition:status
                payment: urn:acme:shop:definition:payment
                tags:
                  urn:urn-smith:core:definition:list-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - customer
                      - lines
                      - status
                - urn:acme:shop:rule:paid-with-payment: none
            order-check-input:
              description: An order to check against a rule
              intent: Types the input of the check of the order rule
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            paid-with-payment:
              description: An order that is paid has a payment
              intent: Keeps an order with no payment from being paid
              applies-to:
                - object
              check: urn:acme:shop:operation:paid-with-payment-check
              failure-message: An order that is paid must have a payment
              severity: error
          operations:
            paid-with-payment-check:
              description: True when the order is open or has a payment
              intent: Checks the rule paid-with-payment
              type-parameters: none
              input: urn:acme:shop:definition:order-check-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            total:
              description: The sum of the price times the quantity of each line
              intent: Gives each program the same total
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
            send:
              description: Sends an order that is paid
              intent: Keeps an order that is not paid in the shop
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:shop:operation:cannot-send
                - done:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            cannot-send:
              description: True when the order is not paid
              intent: Tells a caller why send refuses an order
              type-parameters: none
              input: urn:acme:shop:definition:order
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
        path: /definitions/status/rules/0/urn:urn-smith:core:rule:one-of-choices/choices
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must be written in block style, one entry on each line
        severity: error
        line: 18
      - file: shop.contract.yaml
        path: /definitions/sku/type
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must not be empty, because type needs a value
        severity: error
        line: 34
        found: '{}'
      - file: shop.contract.yaml
        path: /definitions/cash-payment/rules
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must be none when it is empty
        severity: error
        line: 95
        found: '[]'
      - file: shop.contract.yaml
        path: /definitions/price/rules/1/urn:urn-smith:core:rule:at-most-bound/bound
        rule: urn:urn-smith:contract-checking:rule:plain-decimal
        message: Must be digits with an optional minus and fraction, in the shortest form, with at most 100000 digits
        severity: error
        line: 28
        found: '1e4'
      """

  Scenario: Guard one otherwise, number form, domain file, rule use word
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: The customers of the shop
            intent: Gives each customer one record
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer-id:
              description: The number of a customer
              intent: Names one customer in each system
              type: string
              type-parameters: none
              rules: none
            customer:
              description: A customer with a number and a name
              intent: Holds what the shop knows of a customer
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: urn:acme:people:definition:customer-id
                name: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
                      - name
            old-name:
              description: The name of a customer in the old system. Use customer in its place
              intent: Reads records of the old system
              deprecated: true
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shopping
            version: 1.0.0
            description: The orders of a small shop
            intent: Lets each program price an order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            status:
              description: The step of an order
              intent: Moves the order through its steps
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
                      - sent
            price:
              description: An amount in dollars
              intent: Holds each amount of the shop
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 10,000
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            sku:
              description: The code of an item in the shop
              intent: Names one item
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}[0-9]{4}"
            note:
              description: A text that the customer writes
              intent: Tells the shop what the customer wants
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 200
            order-line:
              description: One item with its price and quantity
              intent: Holds what the customer pays for one item
              type: object
              type-parameters: none
              properties:
                item: urn:acme:shop:definition:sku
                price: urn:acme:shop:definition:price
                quantity: decimal
                note: urn:acme:shop:definition:note
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
                      - price
                      - quantity
            order-lines:
              description: The lines of an order
              intent: Keeps the lines in the order that the customer picked them
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:order-line
              rules:
                - filled
            stock:
              description: How many of each item the shop has, by its code
              intent: Tells the shop what it can sell
              type: map
              type-parameters: none
              keys: urn:acme:shop:definition:sku
              values: decimal
              rules: none
            card-payment:
              description: A payment with a card
              intent: Holds the last digits of the card
              type: object
              type-parameters: none
              properties:
                ending: string
              rules: none
            cash-payment:
              description: A payment with cash
              intent: Holds the amount that the customer gave
              type: object
              type-parameters: none
              properties:
                given: urn:acme:shop:definition:price
              rules: none
            payment:
              description: How the customer paid
              intent: Holds what each way to pay needs
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-payment
                cash: urn:acme:shop:definition:cash-payment
              rules: none
            order:
              description: An order of a customer
              intent: Holds what the shop must send
              type: object
              type-parameters: none
              identifier: number
              properties:
                number: string
                customer: urn:acme:people:definition:customer-id
                lines: urn:acme:shop:definition:order-lines
                status: urn:acme:shop:definition:status
                payment: urn:acme:shop:definition:payment
                tags:
                  urn:urn-smith:core:definition:list-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - customer
                      - lines
                      - status
                - urn:acme:shop:rule:paid-with-payment: none
            order-check-input:
              description: An order to check against a rule
              intent: Types the input of the check of the order rule
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            paid-with-payment:
              description: An order that is paid has a payment
              intent: Keeps an order with no payment from being paid
              applies-to:
                - object
              check: urn:acme:shop:operation:paid-with-payment-check
              failure-message: An order that is paid must have a payment
              severity: error
          operations:
            paid-with-payment-check:
              description: True when the order is open or has a payment
              intent: Checks the rule paid-with-payment
              type-parameters: none
              input: urn:acme:shop:definition:order-check-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            total:
              description: The sum of the price times the quantity of each line
              intent: Gives each program the same total
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: otherwise
              rules: none
            send:
              description: Sends an order that is paid
              intent: Keeps an order that is not paid in the shop
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:shop:operation:cannot-send
                - done:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            cannot-send:
              description: True when the order is not paid
              intent: Tells a caller why send refuses an order
              type-parameters: none
              input: urn:acme:shop:definition:order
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
        path: /definitions/price/rules
        rule: urn:urn-smith:contract-checking:rule:bounds-in-order
        message: Must give a number to at-most-bound
        severity: error
        line: 27
        found: at-least-bound 0, at-most-bound 10,000, at-most-fraction-digits 2
      - file: shop.contract.yaml
        path: /definitions/order-lines/rules/0
        rule: urn:urn-smith:core:rule:value-fits-type
        message: 'Must be one rule use: the URN of a rule with a colon, then its arguments or none'
        severity: error
        line: 73
        found: filled
      - file: shop.contract.yaml
        path: /operations/total/outputs
        rule: urn:urn-smith:contract-checking:rule:guards-in-order
        message: Must have the guard always, because it is the only output
        found: result when otherwise
        severity: error
        line: 167
      - file: shop.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:contract-checking:rule:domain-matches-file
        message: Must be shop, the name of the file
        severity: error
        line: 3
        found: shopping
      """

  Scenario: Rule arg text, choice twice, uses missing, property named check
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: The customers of the shop
            intent: Gives each customer one record
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer-id:
              description: The number of a customer
              intent: Names one customer in each system
              type: string
              type-parameters: none
              rules: none
            customer:
              description: A customer with a number and a name
              intent: Holds what the shop knows of a customer
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: urn:acme:people:definition:customer-id
                name: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
                      - name
            old-name:
              description: The name of a customer in the old system. Use customer in its place
              intent: Reads records of the old system
              deprecated: true
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a small shop
            intent: Lets each program price an order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            status:
              description: The step of an order
              intent: Moves the order through its steps
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
                      - paid
            price:
              description: An amount in dollars
              intent: Holds each amount of the shop
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 10000
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            sku:
              description: The code of an item in the shop
              intent: Names one item
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}[0-9]{4}"
            note:
              description: A text that the customer writes
              intent: Tells the shop what the customer wants
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: many
            order-line:
              description: One item with its price and quantity
              intent: Holds what the customer pays for one item
              type: object
              type-parameters: none
              properties:
                item: urn:acme:shop:definition:sku
                price: urn:acme:shop:definition:price
                quantity: decimal
                check: urn:acme:shop:definition:notes
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
                      - price
                      - quantity
            order-lines:
              description: The lines of an order
              intent: Keeps the lines in the order that the customer picked them
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:order-line
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
            stock:
              description: How many of each item the shop has, by its code
              intent: Tells the shop what it can sell
              type: map
              type-parameters: none
              keys: urn:acme:shop:definition:sku
              values: decimal
              rules: none
            card-payment:
              description: A payment with a card
              intent: Holds the last digits of the card
              type: object
              type-parameters: none
              properties:
                ending: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            cash-payment:
              description: A payment with cash
              intent: Holds the amount that the customer gave
              type: object
              type-parameters: none
              properties:
                given: urn:acme:shop:definition:price
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            payment:
              description: How the customer paid
              intent: Holds what each way to pay needs
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-payment
                cash: urn:acme:shop:definition:cash-payment
              rules: none
            order:
              description: An order of a customer
              intent: Holds what the shop must send
              type: object
              type-parameters: none
              identifier: number
              properties:
                number: string
                customer: urn:acme:people:definition:customer-id
                lines: urn:acme:shop:definition:order-lines
                status: urn:acme:shop:definition:status
                payment: urn:acme:shop:definition:payment
                tags:
                  urn:urn-smith:core:definition:list-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - customer
                      - lines
                      - status
                - urn:acme:shop:rule:paid-with-payment: none
            order-check-input:
              description: An order to check against a rule
              intent: Types the input of the check of the order rule
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            paid-with-payment:
              description: An order that is paid has a payment
              intent: Keeps an order with no payment from being paid
              applies-to:
                - object
              check: urn:acme:shop:operation:paid-with-payment-check
              failure-message: An order that is paid must have a payment
              severity: error
          operations:
            paid-with-payment-check:
              description: True when the order is open or has a payment
              intent: Checks the rule paid-with-payment
              type-parameters: none
              input: urn:acme:shop:definition:order-check-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            total:
              description: The sum of the price times the quantity of each line
              intent: Gives each program the same total
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
            send:
              description: Sends an order that is paid
              intent: Keeps an order that is not paid in the shop
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:shop:operation:cannot-send
                - done:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            cannot-send:
              description: True when the order is not paid
              intent: Tells a caller why send refuses an order
              type-parameters: none
              input: urn:acme:shop:definition:order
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
        path: /definitions/order-line/properties/check
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        found: urn:acme:shop:definition:notes
        nearest: urn:acme:shop:definition:note
        severity: error
        line: 58
      - file: shop.contract.yaml
        path: /definitions/order/properties/customer
        rule: urn:urn-smith:contract-checking:rule:listed-contract
        message: Must list urn:acme:people in uses with its version, 2.1.0
        found: urn:acme:people:definition:customer-id
        severity: error
        line: 119
      - file: shop.contract.yaml
        path: /definitions/status/rules/0/urn:urn-smith:core:rule:one-of-choices/choices
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: 'Must keep the rules of its type: Must not have an item two times'
        severity: error
        line: 17
        found: paid, two times
      - file: shop.contract.yaml
        path: /definitions/note/rules/0/urn:urn-smith:core:rule:at-most-characters/count
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a decimal for the parameter count
        found: '"many"'
        severity: error
        line: 48
      """

  Scenario: Uses extra, uses core missing
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: The customers of the shop
            intent: Gives each customer one record
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer-id:
              description: The number of a customer
              intent: Names one customer in each system
              type: string
              type-parameters: none
              rules: none
            customer:
              description: A customer with a number and a name
              intent: Holds what the shop knows of a customer
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: urn:acme:people:definition:customer-id
                name: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
                      - name
            old-name:
              description: The name of a customer in the old system. Use customer in its place
              intent: Reads records of the old system
              deprecated: true
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a small shop
            intent: Lets each program price an order in the same way
          uses:
            urn:acme:billing: 1.0.0
            urn:acme:people: 2.1.0
          definitions:
            status:
              description: The step of an order
              intent: Moves the order through its steps
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
                      - sent
            price:
              description: An amount in dollars
              intent: Holds each amount of the shop
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 10000
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            sku:
              description: The code of an item in the shop
              intent: Names one item
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}[0-9]{4}"
            note:
              description: A text that the customer writes
              intent: Tells the shop what the customer wants
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 200
            order-line:
              description: One item with its price and quantity
              intent: Holds what the customer pays for one item
              type: object
              type-parameters: none
              properties:
                item: urn:acme:shop:definition:sku
                price: urn:acme:shop:definition:price
                quantity: decimal
                note: urn:acme:shop:definition:note
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
                      - price
                      - quantity
            order-lines:
              description: The lines of an order
              intent: Keeps the lines in the order that the customer picked them
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:order-line
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
            stock:
              description: How many of each item the shop has, by its code
              intent: Tells the shop what it can sell
              type: map
              type-parameters: none
              keys: urn:acme:shop:definition:sku
              values: decimal
              rules: none
            card-payment:
              description: A payment with a card
              intent: Holds the last digits of the card
              type: object
              type-parameters: none
              properties:
                ending: string
              rules: none
            cash-payment:
              description: A payment with cash
              intent: Holds the amount that the customer gave
              type: object
              type-parameters: none
              properties:
                given: urn:acme:shop:definition:price
              rules: none
            payment:
              description: How the customer paid
              intent: Holds what each way to pay needs
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-payment
                cash: urn:acme:shop:definition:cash-payment
              rules: none
            order:
              description: An order of a customer
              intent: Holds what the shop must send
              type: object
              type-parameters: none
              identifier: number
              properties:
                number: string
                customer: urn:acme:people:definition:customer-id
                lines: urn:acme:shop:definition:order-lines
                status: urn:acme:shop:definition:status
                payment: urn:acme:shop:definition:payment
                tags:
                  urn:urn-smith:core:definition:list-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - customer
                      - lines
                      - status
                - urn:acme:shop:rule:paid-with-payment: none
            order-check-input:
              description: An order to check against a rule
              intent: Types the input of the check of the order rule
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            paid-with-payment:
              description: An order that is paid has a payment
              intent: Keeps an order with no payment from being paid
              applies-to:
                - object
              check: urn:acme:shop:operation:paid-with-payment-check
              failure-message: An order that is paid must have a payment
              severity: error
          operations:
            paid-with-payment-check:
              description: True when the order is open or has a payment
              intent: Checks the rule paid-with-payment
              type-parameters: none
              input: urn:acme:shop:definition:order-check-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            total:
              description: The sum of the price times the quantity of each line
              intent: Gives each program the same total
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
            send:
              description: Sends an order that is paid
              intent: Keeps an order that is not paid in the shop
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:shop:operation:cannot-send
                - done:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            cannot-send:
              description: True when the order is not paid
              intent: Tells a caller why send refuses an order
              type-parameters: none
              input: urn:acme:shop:definition:order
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
        path: /uses/urn:acme:billing
        rule: urn:urn-smith:contract-checking:rule:named-contract
        message: Must be another contract whose parts this contract names
        severity: error
        line: 8
        found: urn:acme:billing
      - file: shop.contract.yaml
        path: /definitions/status/rules/0/urn:urn-smith:core:rule:one-of-choices
        rule: urn:urn-smith:contract-checking:rule:listed-contract
        message: Must list urn:urn-smith:core in uses with its version, 0.1.0
        found: urn:urn-smith:core:rule:one-of-choices
        severity: error
        line: 17
      - file: shop.contract.yaml
        path: /definitions/card-payment
        rule: urn:urn-smith:contract-checking:rule:stated-required-properties
        message: Must say which properties are required, because a property is optional until required-properties names it
        severity: warning
        line: 83
      - file: shop.contract.yaml
        path: /definitions/cash-payment
        rule: urn:urn-smith:contract-checking:rule:stated-required-properties
        message: Must say which properties are required, because a property is optional until required-properties names it
        severity: warning
        line: 91
      """

  Scenario: Uses version, choice number
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: The customers of the shop
            intent: Gives each customer one record
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer-id:
              description: The number of a customer
              intent: Names one customer in each system
              type: string
              type-parameters: none
              rules: none
            customer:
              description: A customer with a number and a name
              intent: Holds what the shop knows of a customer
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: urn:acme:people:definition:customer-id
                name: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
                      - name
            old-name:
              description: The name of a customer in the old system. Use customer in its place
              intent: Reads records of the old system
              deprecated: true
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a small shop
            intent: Lets each program price an order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.0.0
          definitions:
            status:
              description: The step of an order
              intent: Moves the order through its steps
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - 2
                      - sent
            price:
              description: An amount in dollars
              intent: Holds each amount of the shop
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 10000
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            sku:
              description: The code of an item in the shop
              intent: Names one item
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}[0-9]{4}"
            note:
              description: A text that the customer writes
              intent: Tells the shop what the customer wants
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 200
            order-line:
              description: One item with its price and quantity
              intent: Holds what the customer pays for one item
              type: object
              type-parameters: none
              properties:
                item: urn:acme:shop:definition:sku
                price: urn:acme:shop:definition:price
                quantity: decimal
                note: urn:acme:shop:definition:note
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
                      - price
                      - quantity
            order-lines:
              description: The lines of an order
              intent: Keeps the lines in the order that the customer picked them
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:order-line
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
            stock:
              description: How many of each item the shop has, by its code
              intent: Tells the shop what it can sell
              type: map
              type-parameters: none
              keys: urn:acme:shop:definition:sku
              values: decimal
              rules: none
            card-payment:
              description: A payment with a card
              intent: Holds the last digits of the card
              type: object
              type-parameters: none
              properties:
                ending: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            cash-payment:
              description: A payment with cash
              intent: Holds the amount that the customer gave
              type: object
              type-parameters: none
              properties:
                given: urn:acme:shop:definition:price
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            payment:
              description: How the customer paid
              intent: Holds what each way to pay needs
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-payment
                cash: urn:acme:shop:definition:cash-payment
              rules: none
            order:
              description: An order of a customer
              intent: Holds what the shop must send
              type: object
              type-parameters: none
              identifier: number
              properties:
                number: string
                customer: urn:acme:people:definition:customer-id
                lines: urn:acme:shop:definition:order-lines
                status: urn:acme:shop:definition:status
                payment: urn:acme:shop:definition:payment
                tags:
                  urn:urn-smith:core:definition:list-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - customer
                      - lines
                      - status
                - urn:acme:shop:rule:paid-with-payment: none
            order-check-input:
              description: An order to check against a rule
              intent: Types the input of the check of the order rule
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            paid-with-payment:
              description: An order that is paid has a payment
              intent: Keeps an order with no payment from being paid
              applies-to:
                - object
              check: urn:acme:shop:operation:paid-with-payment-check
              failure-message: An order that is paid must have a payment
              severity: error
          operations:
            paid-with-payment-check:
              description: True when the order is open or has a payment
              intent: Checks the rule paid-with-payment
              type-parameters: none
              input: urn:acme:shop:definition:order-check-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            total:
              description: The sum of the price times the quantity of each line
              intent: Gives each program the same total
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
            send:
              description: Sends an order that is paid
              intent: Keeps an order that is not paid in the shop
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:shop:operation:cannot-send
                - done:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            cannot-send:
              description: True when the order is not paid
              intent: Tells a caller why send refuses an order
              type-parameters: none
              input: urn:acme:shop:definition:order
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
        path: /uses/urn:acme:people
        rule: urn:urn-smith:contract-checking:rule:pinned-version
        message: Must pin the version of urn:acme:people that is given, 2.1.0
        found: 2.0.0
        severity: error
        line: 9
      - file: shop.contract.yaml
        path: /definitions/status/rules/0/urn:urn-smith:core:rule:one-of-choices/choices/1
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a string for the parameter choices
        severity: error
        line: 20
        found: '2'
      """

  Scenario: Yaml colon
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: The customers of the shop
            intent: Gives each customer one record
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer-id:
              description: The number of a customer
              intent: Names one customer in each system
              type: string
              type-parameters: none
              rules: none
            customer:
              description: A customer with a number and a name
              intent: Holds what the shop knows of a customer
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: urn:acme:people:definition:customer-id
                name: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
                      - name
            old-name:
              description: The name of a customer in the old system. Use customer in its place
              intent: Reads records of the old system
              deprecated: true
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a small shop
            intent: Lets each program price an order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            status:
              description: The step of an order
              intent: Moves the order through its steps
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
                      - sent
            price:
              description: An amount in dollars
              intent: Holds each amount of the shop
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 10000
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            sku:
              description: The code: three letters and four digits
              intent: Names one item
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}[0-9]{4}"
            note:
              description: A text that the customer writes
              intent: Tells the shop what the customer wants
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 200
            order-line:
              description: One item with its price and quantity
              intent: Holds what the customer pays for one item
              type: object
              type-parameters: none
              properties:
                item: urn:acme:shop:definition:sku
                price: urn:acme:shop:definition:price
                quantity: decimal
                note: urn:acme:shop:definition:note
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
                      - price
                      - quantity
            order-lines:
              description: The lines of an order
              intent: Keeps the lines in the order that the customer picked them
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:order-line
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
            stock:
              description: How many of each item the shop has, by its code
              intent: Tells the shop what it can sell
              type: map
              type-parameters: none
              keys: urn:acme:shop:definition:sku
              values: decimal
              rules: none
            card-payment:
              description: A payment with a card
              intent: Holds the last digits of the card
              type: object
              type-parameters: none
              properties:
                ending: string
              rules: none
            cash-payment:
              description: A payment with cash
              intent: Holds the amount that the customer gave
              type: object
              type-parameters: none
              properties:
                given: urn:acme:shop:definition:price
              rules: none
            payment:
              description: How the customer paid
              intent: Holds what each way to pay needs
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-payment
                cash: urn:acme:shop:definition:cash-payment
              rules: none
            order:
              description: An order of a customer
              intent: Holds what the shop must send
              type: object
              type-parameters: none
              identifier: number
              properties:
                number: string
                customer: urn:acme:people:definition:customer-id
                lines: urn:acme:shop:definition:order-lines
                status: urn:acme:shop:definition:status
                payment: urn:acme:shop:definition:payment
                tags:
                  urn:urn-smith:core:definition:list-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - customer
                      - lines
                      - status
                - urn:acme:shop:rule:paid-with-payment: none
            order-check-input:
              description: An order to check against a rule
              intent: Types the input of the check of the order rule
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            paid-with-payment:
              description: An order that is paid has a payment
              intent: Keeps an order with no payment from being paid
              applies-to:
                - object
              check: urn:acme:shop:operation:paid-with-payment-check
              failure-message: An order that is paid must have a payment
              severity: error
          operations:
            paid-with-payment-check:
              description: True when the order is open or has a payment
              intent: Checks the rule paid-with-payment
              type-parameters: none
              input: urn:acme:shop:definition:order-check-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            total:
              description: The sum of the price times the quantity of each line
              intent: Gives each program the same total
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
            send:
              description: Sends an order that is paid
              intent: Keeps an order that is not paid in the shop
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:shop:operation:cannot-send
                - done:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            cannot-send:
              description: True when the order is not paid
              intent: Tells a caller why send refuses an order
              type-parameters: none
              input: urn:acme:shop:definition:order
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
        path: ''
        rule: urn:urn-smith:contract-checking:rule:valid-yaml
        message: Must have quotes around the text, because YAML gives a sign in it another meaning
        severity: error
        line: 35
        found: 'description: The code: three letters and four digits'
      """

  Scenario: Yaml tab
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: The customers of the shop
            intent: Gives each customer one record
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer-id:
              description: The number of a customer
              intent: Names one customer in each system
              type: string
              type-parameters: none
              rules: none
            customer:
              description: A customer with a number and a name
              intent: Holds what the shop knows of a customer
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: urn:acme:people:definition:customer-id
                name: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
                      - name
            old-name:
              description: The name of a customer in the old system. Use customer in its place
              intent: Reads records of the old system
              deprecated: true
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a small shop
            intent: Lets each program price an order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            status:
              description: The step of an order
              intent: Moves the order through its steps
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
                      - sent
            price:
              description: An amount in dollars
              intent: Holds each amount of the shop
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 10000
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            sku:
              description: The code of an item in the shop
          	intent: Names one item
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}[0-9]{4}"
            note:
              description: A text that the customer writes
              intent: Tells the shop what the customer wants
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 200
            order-line:
              description: One item with its price and quantity
              intent: Holds what the customer pays for one item
              type: object
              type-parameters: none
              properties:
                item: urn:acme:shop:definition:sku
                price: urn:acme:shop:definition:price
                quantity: decimal
                note: urn:acme:shop:definition:note
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
                      - price
                      - quantity
            order-lines:
              description: The lines of an order
              intent: Keeps the lines in the order that the customer picked them
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:order-line
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
            stock:
              description: How many of each item the shop has, by its code
              intent: Tells the shop what it can sell
              type: map
              type-parameters: none
              keys: urn:acme:shop:definition:sku
              values: decimal
              rules: none
            card-payment:
              description: A payment with a card
              intent: Holds the last digits of the card
              type: object
              type-parameters: none
              properties:
                ending: string
              rules: none
            cash-payment:
              description: A payment with cash
              intent: Holds the amount that the customer gave
              type: object
              type-parameters: none
              properties:
                given: urn:acme:shop:definition:price
              rules: none
            payment:
              description: How the customer paid
              intent: Holds what each way to pay needs
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-payment
                cash: urn:acme:shop:definition:cash-payment
              rules: none
            order:
              description: An order of a customer
              intent: Holds what the shop must send
              type: object
              type-parameters: none
              identifier: number
              properties:
                number: string
                customer: urn:acme:people:definition:customer-id
                lines: urn:acme:shop:definition:order-lines
                status: urn:acme:shop:definition:status
                payment: urn:acme:shop:definition:payment
                tags:
                  urn:urn-smith:core:definition:list-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - customer
                      - lines
                      - status
                - urn:acme:shop:rule:paid-with-payment: none
            order-check-input:
              description: An order to check against a rule
              intent: Types the input of the check of the order rule
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            paid-with-payment:
              description: An order that is paid has a payment
              intent: Keeps an order with no payment from being paid
              applies-to:
                - object
              check: urn:acme:shop:operation:paid-with-payment-check
              failure-message: An order that is paid must have a payment
              severity: error
          operations:
            paid-with-payment-check:
              description: True when the order is open or has a payment
              intent: Checks the rule paid-with-payment
              type-parameters: none
              input: urn:acme:shop:definition:order-check-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            total:
              description: The sum of the price times the quantity of each line
              intent: Gives each program the same total
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
            send:
              description: Sends an order that is paid
              intent: Keeps an order that is not paid in the shop
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:shop:operation:cannot-send
                - done:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            cannot-send:
              description: True when the order is not paid
              intent: Tells a caller why send refuses an order
              type-parameters: none
              input: urn:acme:shop:definition:order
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
        path: ''
        rule: urn:urn-smith:contract-checking:rule:valid-yaml
        message: Must be indented with spaces, and not with a tab
        severity: error
        line: 36
        found: 'intent: Names one item'
      """

  Scenario: Yaml indent
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: The customers of the shop
            intent: Gives each customer one record
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer-id:
              description: The number of a customer
              intent: Names one customer in each system
              type: string
              type-parameters: none
              rules: none
            customer:
              description: A customer with a number and a name
              intent: Holds what the shop knows of a customer
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: urn:acme:people:definition:customer-id
                name: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
                      - name
            old-name:
              description: The name of a customer in the old system. Use customer in its place
              intent: Reads records of the old system
              deprecated: true
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a small shop
            intent: Lets each program price an order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            status:
              description: The step of an order
              intent: Moves the order through its steps
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
                      - sent
            price:
              description: An amount in dollars
              intent: Holds each amount of the shop
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 10000
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            sku:
              description: The code of an item in the shop
              intent: Names one item
             type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}[0-9]{4}"
            note:
              description: A text that the customer writes
              intent: Tells the shop what the customer wants
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 200
            order-line:
              description: One item with its price and quantity
              intent: Holds what the customer pays for one item
              type: object
              type-parameters: none
              properties:
                item: urn:acme:shop:definition:sku
                price: urn:acme:shop:definition:price
                quantity: decimal
                note: urn:acme:shop:definition:note
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
                      - price
                      - quantity
            order-lines:
              description: The lines of an order
              intent: Keeps the lines in the order that the customer picked them
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:order-line
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
            stock:
              description: How many of each item the shop has, by its code
              intent: Tells the shop what it can sell
              type: map
              type-parameters: none
              keys: urn:acme:shop:definition:sku
              values: decimal
              rules: none
            card-payment:
              description: A payment with a card
              intent: Holds the last digits of the card
              type: object
              type-parameters: none
              properties:
                ending: string
              rules: none
            cash-payment:
              description: A payment with cash
              intent: Holds the amount that the customer gave
              type: object
              type-parameters: none
              properties:
                given: urn:acme:shop:definition:price
              rules: none
            payment:
              description: How the customer paid
              intent: Holds what each way to pay needs
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-payment
                cash: urn:acme:shop:definition:cash-payment
              rules: none
            order:
              description: An order of a customer
              intent: Holds what the shop must send
              type: object
              type-parameters: none
              identifier: number
              properties:
                number: string
                customer: urn:acme:people:definition:customer-id
                lines: urn:acme:shop:definition:order-lines
                status: urn:acme:shop:definition:status
                payment: urn:acme:shop:definition:payment
                tags:
                  urn:urn-smith:core:definition:list-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - customer
                      - lines
                      - status
                - urn:acme:shop:rule:paid-with-payment: none
            order-check-input:
              description: An order to check against a rule
              intent: Types the input of the check of the order rule
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            paid-with-payment:
              description: An order that is paid has a payment
              intent: Keeps an order with no payment from being paid
              applies-to:
                - object
              check: urn:acme:shop:operation:paid-with-payment-check
              failure-message: An order that is paid must have a payment
              severity: error
          operations:
            paid-with-payment-check:
              description: True when the order is open or has a payment
              intent: Checks the rule paid-with-payment
              type-parameters: none
              input: urn:acme:shop:definition:order-check-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            total:
              description: The sum of the price times the quantity of each line
              intent: Gives each program the same total
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
            send:
              description: Sends an order that is paid
              intent: Keeps an order that is not paid in the shop
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:shop:operation:cannot-send
                - done:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            cannot-send:
              description: True when the order is not paid
              intent: Tells a caller why send refuses an order
              type-parameters: none
              input: urn:acme:shop:definition:order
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
        path: ''
        rule: urn:urn-smith:contract-checking:rule:valid-yaml
        message: Must start at the same column as the other entries of its map or list
        severity: error
        line: 37
        found: 'type: string'
      """

  Scenario: Two in rule, guard names itself, argument nothing
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: The customers of the shop
            intent: Gives each customer one record
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer-id:
              description: The number of a customer
              intent: Names one customer in each system
              type: string
              type-parameters: none
              rules: none
            customer:
              description: A customer with a number and a name
              intent: Holds what the shop knows of a customer
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: urn:acme:people:definition:customer-id
                name: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
                      - name
            old-name:
              description: The name of a customer in the old system. Use customer in its place
              intent: Reads records of the old system
              deprecated: true
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a small shop
            intent: Lets each program price an order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            status:
              description: The step of an order
              intent: Moves the order through its steps
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
                      - sent
            price:
              description: An amount in dollars
              intent: Holds each amount of the shop
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                  urn:urn-smith:core:rule:at-most-bound:
                    bound: 10000
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits:
            sku:
              description: The code of an item in the shop
              intent: Names one item
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}[0-9]{4}"
            note:
              description: A text that the customer writes
              intent: Tells the shop what the customer wants
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 200
            order-line:
              description: One item with its price and quantity
              intent: Holds what the customer pays for one item
              type: object
              type-parameters: none
              properties:
                item: urn:acme:shop:definition:sku
                price: urn:acme:shop:definition:price
                quantity: decimal
                note: urn:acme:shop:definition:note
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
                      - price
                      - quantity
            order-lines:
              description: The lines of an order
              intent: Keeps the lines in the order that the customer picked them
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:order-line
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
            stock:
              description: How many of each item the shop has, by its code
              intent: Tells the shop what it can sell
              type: map
              type-parameters: none
              keys: urn:acme:shop:definition:sku
              values: decimal
              rules: none
            card-payment:
              description: A payment with a card
              intent: Holds the last digits of the card
              type: object
              type-parameters: none
              properties:
                ending: string
              rules: none
            cash-payment:
              description: A payment with cash
              intent: Holds the amount that the customer gave
              type: object
              type-parameters: none
              properties:
                given: urn:acme:shop:definition:price
              rules: none
            payment:
              description: How the customer paid
              intent: Holds what each way to pay needs
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-payment
                cash: urn:acme:shop:definition:cash-payment
              rules: none
            order:
              description: An order of a customer
              intent: Holds what the shop must send
              type: object
              type-parameters: none
              identifier: number
              properties:
                number: string
                customer: urn:acme:people:definition:customer-id
                lines: urn:acme:shop:definition:order-lines
                status: urn:acme:shop:definition:status
                payment: urn:acme:shop:definition:payment
                tags:
                  urn:urn-smith:core:definition:list-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - customer
                      - lines
                      - status
                - urn:acme:shop:rule:paid-with-payment: none
            order-check-input:
              description: An order to check against a rule
              intent: Types the input of the check of the order rule
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            paid-with-payment:
              description: An order that is paid has a payment
              intent: Keeps an order with no payment from being paid
              applies-to:
                - object
              check: urn:acme:shop:operation:paid-with-payment-check
              failure-message: An order that is paid must have a payment
              severity: error
          operations:
            paid-with-payment-check:
              description: True when the order is open or has a payment
              intent: Checks the rule paid-with-payment
              type-parameters: none
              input: urn:acme:shop:definition:order-check-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            total:
              description: The sum of the price times the quantity of each line
              intent: Gives each program the same total
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
            send:
              description: Sends an order that is paid
              intent: Keeps an order that is not paid in the shop
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: send > 1
                - done:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            cannot-send:
              description: True when the order is not paid
              intent: Tells a caller why send refuses an order
              type-parameters: none
              input: urn:acme:shop:definition:order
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
        path: /definitions/price/rules/0
        rule: urn:urn-smith:contract-checking:rule:one-entry
        message: 'Must be one rule use: the URN of a rule with a colon, then its arguments or none'
        severity: error
        line: 28
        found: a map with urn:urn-smith:core:rule:at-least-bound and urn:urn-smith:core:rule:at-most-bound
      - file: shop.contract.yaml
        path: /definitions/price/rules/1/urn:urn-smith:core:rule:at-most-fraction-digits/digits
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a text, a number, a boolean, a list or a map
        severity: error
        line: 33
        found: nothing
      - file: shop.contract.yaml
        path: /operations/send/outputs/0/refused/when
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be always, otherwise or the URN of an operation that exists
        found: send > 1
        allowed: always, otherwise, urn:acme:shop:operation:total, urn:acme:shop:operation:cannot-send
        severity: error
        line: 183
      """

  Scenario: Guard with logic
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        people.contract.yaml: |
          contract:
            namespace: acme
            domain: people
            version: 2.1.0
            description: The customers of the shop
            intent: Gives each customer one record
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer-id:
              description: The number of a customer
              intent: Names one customer in each system
              type: string
              type-parameters: none
              rules: none
            customer:
              description: A customer with a number and a name
              intent: Holds what the shop knows of a customer
              type: object
              type-parameters: none
              identifier: id
              properties:
                id: urn:acme:people:definition:customer-id
                name: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - id
                      - name
            old-name:
              description: The name of a customer in the old system. Use customer in its place
              intent: Reads records of the old system
              deprecated: true
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a small shop
            intent: Lets each program price an order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
            urn:acme:people: 2.1.0
          definitions:
            status:
              description: The step of an order
              intent: Moves the order through its steps
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - open
                      - paid
                      - sent
            price:
              description: An amount in dollars
              intent: Holds each amount of the shop
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:at-most-bound:
                    bound: 10000
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            sku:
              description: The code of an item in the shop
              intent: Names one item
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:matches-pattern:
                    pattern: "[A-Z]{3}[0-9]{4}"
            note:
              description: A text that the customer writes
              intent: Tells the shop what the customer wants
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 200
            order-line:
              description: One item with its price and quantity
              intent: Holds what the customer pays for one item
              type: object
              type-parameters: none
              properties:
                item: urn:acme:shop:definition:sku
                price: urn:acme:shop:definition:price
                quantity: decimal
                note: urn:acme:shop:definition:note
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
                      - price
                      - quantity
            order-lines:
              description: The lines of an order
              intent: Keeps the lines in the order that the customer picked them
              type: array
              type-parameters: none
              items: urn:acme:shop:definition:order-line
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
            stock:
              description: How many of each item the shop has, by its code
              intent: Tells the shop what it can sell
              type: map
              type-parameters: none
              keys: urn:acme:shop:definition:sku
              values: decimal
              rules: none
            card-payment:
              description: A payment with a card
              intent: Holds the last digits of the card
              type: object
              type-parameters: none
              properties:
                ending: string
              rules: none
            cash-payment:
              description: A payment with cash
              intent: Holds the amount that the customer gave
              type: object
              type-parameters: none
              properties:
                given: urn:acme:shop:definition:price
              rules: none
            payment:
              description: How the customer paid
              intent: Holds what each way to pay needs
              type: union
              type-parameters: none
              variants:
                card: urn:acme:shop:definition:card-payment
                cash: urn:acme:shop:definition:cash-payment
              rules: none
            order:
              description: An order of a customer
              intent: Holds what the shop must send
              type: object
              type-parameters: none
              identifier: number
              properties:
                number: string
                customer: urn:acme:people:definition:customer-id
                lines: urn:acme:shop:definition:order-lines
                status: urn:acme:shop:definition:status
                payment: urn:acme:shop:definition:payment
                tags:
                  urn:urn-smith:core:definition:list-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - customer
                      - lines
                      - status
                - urn:acme:shop:rule:paid-with-payment: none
            order-check-input:
              description: An order to check against a rule
              intent: Types the input of the check of the order rule
              type: object
              type-parameters: none
              properties:
                value: urn:acme:shop:definition:order
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
          rules:
            paid-with-payment:
              description: An order that is paid has a payment
              intent: Keeps an order with no payment from being paid
              applies-to:
                - object
              check: urn:acme:shop:operation:paid-with-payment-check
              failure-message: An order that is paid must have a payment
              severity: error
          operations:
            paid-with-payment-check:
              description: True when the order is open or has a payment
              intent: Checks the rule paid-with-payment
              type-parameters: none
              input: urn:acme:shop:definition:order-check-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            total:
              description: The sum of the price times the quantity of each line
              intent: Gives each program the same total
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
            send:
              description: Sends an order that is paid
              intent: Keeps an order that is not paid in the shop
              type-parameters: none
              input: urn:acme:shop:definition:order
              outputs:
                - refused:
                    value: none
                    rules: none
                    when:
                      size: 1
                - done:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            cannot-send:
              description: True when the order is not paid
              intent: Tells a caller why send refuses an order
              type-parameters: none
              input: urn:acme:shop:definition:order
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
        path: /operations/send/outputs/0/refused/when
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be always, otherwise or the URN of an operation
        found: a map with size
        severity: error
        line: 183
      """
