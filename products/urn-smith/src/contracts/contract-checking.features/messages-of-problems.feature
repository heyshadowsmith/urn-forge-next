Feature: problems-of-set
  The problems that check finds in the mistakes of fixtures/messages, each with what it found, one exact fix and an example.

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
              fix: Add the payment to the order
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
        fix: Write string in place of strng
        severity: error
        line: 14
        found: strng
      - file: shop.contract.yaml
        path: /definitions/note/type
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write string in place of text
        severity: error
        line: 45
        found: text
      - file: shop.contract.yaml
        path: /definitions/note/rules/0/urn:urn-smith:core:rule:max-length
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of a rule that exists
        fix: Write urn:urn-smith:core:rule:at-most-characters in place of urn:urn-smith:core:rule:max-length
        severity: error
        line: 48
        found: urn:urn-smith:core:rule:max-length
      - file: shop.contract.yaml
        path: /definitions/order-line/properties/price
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write urn:acme:shop:definition:price in place of urn:acme:shop:definition:prices
        severity: error
        line: 57
        found: urn:acme:shop:definition:prices
      - file: shop.contract.yaml
        path: /definitions/order-line/properties/quantity
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write decimal in place of number
        severity: error
        line: 58
        found: number
      - file: shop.contract.yaml
        path: /definitions/order/properties/customer
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write one of the allowed types, or declare a definition and write its URN
        severity: error
        line: 120
        found: urn:acme:people:definition:customer-ident
        allowed: string, decimal, boolean, urn:acme:shop:definition:status, urn:acme:shop:definition:price, urn:acme:shop:definition:sku, urn:acme:shop:definition:note, urn:acme:shop:definition:order-line, urn:acme:shop:definition:order-lines, urn:acme:shop:definition:stock, urn:acme:shop:definition:card-payment, urn:acme:shop:definition:cash-payment, urn:acme:shop:definition:payment, urn:acme:shop:definition:order-check-input
      - file: shop.contract.yaml
        path: /definitions/order/properties/lines
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write urn:acme:shop:definition:order-lines in place of order-lines
        severity: error
        line: 121
        found: order-lines
      - file: shop.contract.yaml
        path: /definitions/order/properties/status
        rule: urn:urn-smith:contract-checking:rule:right-section
        message: Must be a type that exists
        fix: Write urn:acme:shop:definition:status in place of urn:acme:shop:rule:status
        severity: error
        line: 122
        found: urn:acme:shop:rule:status
      - file: shop.contract.yaml
        path: /definitions/order/properties/tags
        rule: urn:urn-smith:contract-checking:rule:type-with-structure
        message: Must not be array alone, because only a definition says what is in it
        fix: Write the list with the type of its items, as the example does
        severity: error
        line: 124
        found: array
        example: |-
          lines:
            urn:urn-smith:core:definition:list-of:
              t: string
      - file: shop.contract.yaml
        path: /definitions/order/rules/1/urn:acme:shop:definition:paid-with-payment
        rule: urn:urn-smith:contract-checking:rule:right-section
        message: Must be the URN of a rule that exists
        fix: Write urn:acme:shop:rule:paid-with-payment in place of urn:acme:shop:definition:paid-with-payment
        severity: error
        line: 132
        found: urn:acme:shop:definition:paid-with-payment
      - file: shop.contract.yaml
        path: /definitions/status/rules/0/urn:urn-smith:core:rule:one-of-choices/choices
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a list for the parameter choices
        fix: Write choices as a list, with a dash before each item
        severity: error
        line: 18
        found: a map with open, paid and sent
        example: |-
          rules:
            - urn:urn-smith:core:rule:one-of-choices:
                choices:
                  - open
                  - paid
                  - sent
      - file: shop.contract.yaml
        path: /definitions/order-check-input/rules/0/urn:urn-smith:core:rule:required-properties/properties
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a list for the parameter properties
        fix: Write properties as a list, with a dash before each item
        severity: error
        line: 142
        found: value
        example: |-
          rules:
            - urn:urn-smith:core:rule:required-properties:
                properties:
                  - value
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
              fix: Add the payment to the order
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
        fix: Write string in place of enum, and list the choices in the rule one-of-choices
        severity: error
        line: 14
        found: enum
        example: |-
          rules:
            - urn:urn-smith:core:rule:one-of-choices:
                choices:
                  - open
                  - paid
      - file: shop.contract.yaml
        path: /definitions/note/rules/0/urn:urn-smith:core:rule:at-most-chars
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of a rule that exists
        fix: Write one of the allowed URNs, or declare a rule under rules
        severity: error
        line: 45
        found: urn:urn-smith:core:rule:at-most-chars
        allowed: urn:urn-smith:core:rule:one-of-choices, urn:urn-smith:core:rule:at-least-characters, urn:urn-smith:core:rule:at-most-characters, urn:urn-smith:core:rule:matches-pattern, urn:urn-smith:core:rule:standard-format
      - file: shop.contract.yaml
        path: /definitions/order-line/properties/quantity
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: 'Declare a definition with type: decimal and the rule at-most-fraction-digits, and write its URN in place of integer'
        severity: error
        line: 55
        found: integer
        example: |-
          type: decimal
          rules:
            - urn:urn-smith:core:rule:at-most-fraction-digits:
                digits: 0
      - file: shop.contract.yaml
        path: /definitions/order/properties/tags/urn:urn-smith:core:definition:list-of
        rule: urn:urn-smith:contract-checking:rule:type-arguments-match
        message: Must give a type for t and not give type, because urn:urn-smith:core:definition:list-of takes only t
        fix: Rename type to t
        severity: error
        line: 122
        example: |-
          tags:
            urn:urn-smith:core:definition:list-of:
              t: string
      - file: shop.contract.yaml
        path: /definitions/status/rules/0/urn:urn-smith:core:rule:one-of-choices/choices
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a list for the parameter choices
        fix: Write choices as a list, with a dash before each item
        severity: error
        line: 18
        found: open, paid, sent
        example: |-
          rules:
            - urn:urn-smith:core:rule:one-of-choices:
                choices:
                  - open
                  - paid
                  - sent
      - file: shop.contract.yaml
        path: /definitions/price/rules/2/urn:urn-smith:core:rule:at-most-fraction-digits/count
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must not give count, because the rule takes only digits
        fix: Rename count to digits
        severity: error
        line: 30
        found: '2'
      - file: shop.contract.yaml
        path: /definitions/order-line/rules/0/urn:urn-smith:core:rule:required-properties/properties/2
        rule: urn:urn-smith:contract-checking:rule:known-property
        message: Must be a property of the object
        fix: Write quantity in place of quantity~
        severity: error
        line: 62
        found: quantity~
        allowed: item, price, quantity, note
      - file: shop.contract.yaml
        path: /rules/paid-with-payment/check
        rule: urn:urn-smith:contract-checking:rule:rule-check-gives-boolean
        message: Must name an operation whose only output is a boolean
        fix: Write urn:acme:shop:operation:paid-with-payment-check in place of urn:acme:shop:operation:total
        severity: error
        line: 148
        found: urn:acme:shop:operation:total
      - file: shop.contract.yaml
        path: /definitions/payment/variants/card
        rule: urn:urn-smith:contract-checking:rule:tagged-variants
        message: Must be an object with no property kind, because the union writes the name of the variant there
        fix: Rename the property kind of urn:acme:shop:definition:card-payment
        severity: error
        line: 106
        found: urn:acme:shop:definition:card-payment
      - file: shop.contract.yaml
        path: /definitions/payment/variants/cash
        rule: urn:urn-smith:contract-checking:rule:tagged-variants
        message: Must be an object definition, and the type of this is string
        fix: 'Write cash: urn:acme:shop:definition:cash-payment'
        severity: error
        line: 107
        found: string
      - file: shop.contract.yaml
        path: /definitions/order/identifier
        rule: urn:urn-smith:contract-checking:rule:identifier-property
        message: Must name a required property of the object that is a string or a decimal
        fix: Write number in place of status
        severity: error
        line: 114
        found: status
        allowed: number, customer
      - file: shop.contract.yaml
        path: /operations/send/outputs/0/refused/when
        rule: urn:urn-smith:contract-checking:rule:condition-fits-operation
        message: Must name an operation that takes the same input and gives one boolean
        fix: Write urn:acme:shop:operation:cannot-send in place of urn:acme:shop:operation:total
        severity: error
        line: 184
        found: urn:acme:shop:operation:total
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
        fix: Write urn:urn-smith:core:rule:one-of-choices in place of one-of-choices
        severity: error
        line: 17
        found: one-of-choices
      - file: shop.contract.yaml
        path: /definitions/price/intnet
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a definition has no key intnet
        fix: Rename intnet to intent
        severity: error
        line: 24
      - file: shop.contract.yaml
        path: /definitions/sku/intent
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have intent, because a definition needs it
        fix: Add intent, as the example does
        severity: error
        line: 34
        example: 'intent: Names one order in each program'
      - file: shop.contract.yaml
        path: /definitions/note/typeParameters
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a definition has no key typeParameters
        fix: Rename typeParameters to type-parameters
        severity: error
        line: 45
      - file: shop.contract.yaml
        path: /definitions/order-line/properties/constructor
        rule: urn:urn-smith:contract-checking:rule:free-key
        message: 'Key "constructor": Must not hold constructor, prototype or __proto__'
        fix: Write another name in place of constructor, such as builder
        severity: error
        line: 58
      - file: shop.contract.yaml
        path: /definitions/order-line/required
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a definition has no key required
        fix: Remove required, and name the properties in the rule required-properties under rules
        severity: error
        line: 59
        example: |-
          rules:
            - urn:urn-smith:core:rule:required-properties:
                properties:
                  - item
                  - price
                  - quantity
      - file: shop.contract.yaml
        path: /definitions/order-lines
        rule: urn:urn-smith:contract-checking:rule:structure-of-an-array
        message: Must have the type array, because it has items
        fix: 'Write type: array in place of type: list'
        severity: error
        line: 64
        found: 'type: list'
      - file: shop.contract.yaml
        path: /definitions/cash-payment/rules
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have rules, because a definition needs it
        fix: Add rules, as the example does
        severity: error
        line: 89
        example: 'rules: none'
      - file: shop.contract.yaml
        path: /definitions/order/properties/status
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be a type that exists
        fix: Write urn:acme:shop:definition:status in place of urn:acme:shop~:definition:status
        severity: error
        line: 115
        found: urn:acme:shop~:definition:status
      - file: shop.contract.yaml
        path: /definitions/order/properties/tags/list-of
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the URN of a definition with its type arguments
        fix: Write urn:urn-smith:core:definition:list-of in place of list-of, with each type parameter and its type
        severity: error
        line: 118
        found: list-of
        example: |-
          urn:urn-smith:core:definition:list-of:
            t: string
      - file: shop.contract.yaml
        path: /rules/paid-with-payment/solution
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a rule has no key solution
        fix: Rename solution to fix
        severity: error
        line: 146
      - file: shop.contract.yaml
        path: /operations/total/output
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because an operation has no key output
        fix: Rename output to outputs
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
              fix: Add the payment to the order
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
        fix: Add version, as the example does
        severity: error
        line: 1
        example: 'version: 1.0.0'
      - file: shop.contract.yaml
        path: /definitions/note/example
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a definition has no key example
        fix: Remove example
        severity: error
        line: 44
        allowed: description, intent, type, type-parameters, properties, items, keys, values, variants, identifier, identifies, deprecated, rules
      - file: shop.contract.yaml
        path: /definitions/order-line/properties/unitQuantity
        rule: urn:urn-smith:core:rule:matches-pattern
        message: 'Key "unitQuantity": Must be lowercase words joined by hyphens, such as unit-quantity'
        fix: Use unit-quantity; when unitQuantity is a key in JSON, change it to unit-quantity where your code reads the JSON
        severity: error
        line: 58
      - file: shop.contract.yaml
        path: /definitions/order-lines/items
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be a type that exists
        fix: Write one of the allowed types, or declare a definition and write its URN
        severity: error
        line: 71
        found: urn:acme:shop:definition:order-line~
        allowed: string, decimal, boolean, urn:acme:shop:definition:status, urn:acme:shop:definition:price, urn:acme:shop:definition:sku, urn:acme:shop:definition:note, urn:acme:shop:definition:order-line, urn:acme:shop:definition:stock, urn:acme:shop:definition:card-payment, urn:acme:shop:definition:cash-payment, urn:acme:shop:definition:payment, urn:acme:shop:definition:order, urn:acme:shop:definition:order-check-input
      - file: shop.contract.yaml
        path: /definitions/order-lines/rules
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be none, or a list of rule uses, each with a dash
        fix: Write it in the form of the example
        severity: error
        line: 72
        found: a map with urn:urn-smith:core:rule:at-least-items
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-characters:
                count: 200
      - file: shop.contract.yaml
        path: /definitions/stock
        rule: urn:urn-smith:contract-checking:rule:structure-of-a-map
        message: Must have keys, because its type is map
        fix: Add keys, as the example does
        severity: error
        line: 75
        example: 'keys: string'
      - file: shop.contract.yaml
        path: /definitions/card-payment
        rule: urn:urn-smith:contract-checking:rule:structure-of-an-object
        message: Must have properties, because its type is object
        fix: Add properties, as the example does
        severity: error
        line: 82
        example: |-
          properties:
            code: string
            total: decimal
      - file: shop.contract.yaml
        path: /definitions/payment
        rule: urn:urn-smith:contract-checking:rule:structure-of-a-union
        message: Must have variants, because its type is union
        fix: Add variants, as the example does
        severity: error
        line: 96
        example: |-
          variants:
            card: urn:acme:shop:definition:card-payment
            cash: urn:acme:shop:definition:cash-payment
      - file: shop.contract.yaml
        path: /definitions/order/rules/1
        rule: urn:urn-smith:core:rule:value-fits-type
        message: 'Must be one rule use: the URN of a rule with a colon, then its arguments or none'
        fix: Write a colon after the URN, then none
        severity: error
        line: 124
        found: urn:acme:shop:rule:paid-with-payment
        example: |-
          rules:
            - urn:acme:shop:rule:paid-with-payment: none
      - file: shop.contract.yaml
        path: /rules/paid-with-payment/check
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have check, because a rule needs it
        fix: Add check, as the example does
        severity: error
        line: 137
        example: 'check: urn:acme:shop:operation:paid-with-payment-check'
      - file: shop.contract.yaml
        path: /operations/total/outputs/0/result/when
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have when, because an output needs it
        fix: Add when, as the example does
        severity: error
        line: 163
        example: 'when: always'
      - file: shop.contract.yaml
        path: /operations/send/type-parameters
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have type-parameters, because an operation needs it
        fix: Add type-parameters, as the example does
        severity: error
        line: 167
        example: 'type-parameters: none'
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
        fix: Write it in the form of the example
        severity: error
        line: 7
        found: a list
        example: |-
          uses:
            urn:urn-smith:core: 0.1.0
      - file: shop.contract.yaml
        path: /definitions/price/rules
        rule: urn:urn-smith:contract-checking:rule:bounds-in-order
        message: Must give a number to at-least-bound
        fix: Write a number for bound
        severity: error
        line: 27
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-least-bound:
                bound: 10
        found: at-least-bound none, at-most-bound 10000, at-most-fraction-digits 2
      - file: shop.contract.yaml
        path: /definitions/sku/type/string
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be one type, and not a map with other names
        fix: 'Write type: string, on one line, in place of the map'
        severity: error
        line: 37
        found: a map with string
      - file: shop.contract.yaml
        path: /definitions/sku/type-parameters/prototype
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must not use the key constructor, prototype or __proto__
        fix: Write another key in place of prototype, such as builder
        severity: error
        line: 39
      - file: shop.contract.yaml
        path: /definitions/note/optional
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a definition has no key optional
        fix: Remove optional, because a property is optional until the rule required-properties names it
        severity: error
        line: 46
      - file: shop.contract.yaml
        path: /definitions/order_lines
        rule: urn:urn-smith:core:rule:matches-pattern
        message: 'Key "order_lines": Must be lowercase words joined by hyphens, such as order-lines'
        fix: Use order-lines
        severity: error
        line: 68
      - file: shop.contract.yaml
        path: /definitions/stock/type-parameters/t
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be any, or a list of kinds
        fix: Write it in the form of the example
        severity: error
        line: 82
        found: all
        example: |-
          type-parameters:
            t: any
      - file: shop.contract.yaml
        path: /definitions/card-payment/properties
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map from the name of each property to its type
        fix: Write each property as the example does, or use urn:urn-smith:core:definition:map-of for a value whose keys are not known
        severity: error
        line: 91
        found: a list
        example: |-
          properties:
            code: string
            total: decimal
      - file: shop.contract.yaml
        path: /definitions/cash-payment/properties/given/type
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be one type, and not a map with other names
        fix: 'Write given: decimal, on one line, in place of the map'
        severity: error
        line: 101
        found: a map with type
      - file: shop.contract.yaml
        path: /definitions/payment/variants
        rule: urn:urn-smith:core:rule:at-least-entries
        message: Must have 2 or more variants
        fix: Add another variant, or use the type of the variant in place of the union
        severity: error
        line: 108
        found: only card
        example: |-
          variants:
            card: urn:acme:shop:definition:card-payment
            cash: urn:acme:shop:definition:cash-payment
      - file: shop.contract.yaml
        path: /definitions/order/properties/lines
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must end with lowercase words joined by hyphens, such as order-lines
        fix: Write urn:acme:shop:definition:order-lines in place of urn:acme:shop:definition:order_lines
        severity: error
        line: 120
        found: urn:acme:shop:definition:order_lines
      - file: shop.contract.yaml
        path: /definitions/order/properties/tags/urn:urn-smith:core:definition:list-of
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map that gives each type parameter its type
        fix: 'Write each type parameter with its type, such as t: string'
        severity: error
        line: 124
        found: string
        example: |-
          tags:
            urn:urn-smith:core:definition:list-of:
              t: string
      - file: shop.contract.yaml
        path: /operations
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have operations, because a contract file needs it
        fix: Add operations, as the example does
        severity: error
        line: 1
        example: 'operations: none'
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
              fix: Add the payment to the order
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
        fix: Lower the lower bound or raise the upper bound
        severity: error
        line: 27
        found: at-least-bound 10000, at-most-bound 0, at-most-fraction-digits 2
      - file: shop.contract.yaml
        path: /definitions/string
        rule: urn:urn-smith:contract-checking:rule:not-reserved
        message: 'Key "string": Must not be a kind or one of none, always, otherwise and any'
        fix: Write another name in place of string, such as builder
        severity: error
        line: 42
      - file: shop.contract.yaml
        path: /definitions/order-lines
        rule: urn:urn-smith:contract-checking:rule:structure-of-an-array
        message: Must have items, because its type is array
        fix: Add items, as the example does
        severity: error
        line: 66
        example: 'items: urn:acme:shop:definition:order-line'
      - file: shop.contract.yaml
        path: /definitions/stock
        rule: urn:urn-smith:contract-checking:rule:structure-of-an-array
        message: Must not have items, because its type is map
        fix: Remove items
        severity: error
        line: 74
        found: 'type: map'
      - file: shop.contract.yaml
        path: /rules/paid-with-payment/applies-to
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a list of the kinds that the rule applies to
        fix: Write it in the form of the example
        severity: error
        line: 146
        found: object
        example: |-
          applies-to:
            - object
      - file: shop.contract.yaml
        path: /rules/paid-with-payment/check
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be the URN of an operation that exists
        fix: Write urn:acme:shop:operation:paid-with-payment-check in place of value.status = paid
        severity: error
        line: 147
        found: value.status = paid
      - file: shop.contract.yaml
        path: /rules/paid-with-payment/severity
        rule: urn:urn-smith:core:rule:one-of-choices
        message: Must be one of the allowed values
        fix: Write error in place of critical
        severity: error
        line: 150
        found: critical
        allowed: error, warning
      - file: shop.contract.yaml
        path: /operations/total/input/order
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be one type, and not a map with other names
        fix: 'Write input: urn:acme:shop:definition:order, on one line, in place of the map'
        severity: error
        line: 168
        found: a map with order
      - file: shop.contract.yaml
        path: /operations/total/outputs
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a list of outputs, each with a dash and its name
        fix: Write it in the form of the example
        severity: error
        line: 170
        found: a map with result
        example: |-
          outputs:
            - result:
                value: decimal
                rules: none
                when: always
      - file: shop.contract.yaml
        path: /operations/total/body
        rule: urn:urn-smith:core:rule:known-key
        message: Must not have a body, because a contract holds no implementation
        fix: Remove body, and write the logic of the operation in the implementation
        severity: error
        line: 169
      - file: shop.contract.yaml
        path: /operations/send/outputs
        rule: urn:urn-smith:contract-checking:rule:guards-in-order
        message: Must have an operation as the guard of each output but the last, and otherwise as the guard of the last
        fix: 'Write the URN of an operation as the guard of refused, and write when: otherwise for done'
        severity: error
        line: 181
        found: refused when always, done when always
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
              fix: Add the payment to the order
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
        fix: Keep one bound on each side and remove the others
        severity: error
        line: 27
        found: at-least-bound 0, more-than-bound 1, at-most-bound 10000, at-most-fraction-digits 2
      - file: shop.contract.yaml
        path: /definitions/note
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map of the fields of a definition
        fix: Write it in the form of the example
        severity: error
        line: 44
        found: string
        example: |-
          note:
            description: The code of an order
            intent: Names one order
            type: string
            type-parameters: none
            rules: none
      - file: shop.contract.yaml
        path: /definitions/order-lines/rules/0/urn:urn-smith:core:rule:at-least-items
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be none, or a map from the name of each parameter of the rule to its value
        fix: Give a value for count
        severity: error
        line: 68
        found: '1'
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-least-items:
                count: 1
      - file: shop.contract.yaml
        path: /definitions/stock/type-parameters/t/1
        rule: urn:urn-smith:core:rule:distinct-items
        message: 'Must not have an item two times: this item is also at index 0'
        fix: Remove one string from the list
        severity: error
        line: 76
        found: string
      - file: shop.contract.yaml
        path: /rules/paid-with-payment/applies-to
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a list of the kinds that the rule applies to
        fix: Write it in the form of the example
        severity: error
        line: 143
        found: all
        example: |-
          applies-to:
            - object
      - file: shop.contract.yaml
        path: /rules/paid-with-payment/severity
        rule: urn:urn-smith:core:rule:one-of-choices
        message: Must be one of the allowed values
        fix: Write warning in place of warn
        severity: error
        line: 147
        found: warn
        allowed: error, warning
      - file: shop.contract.yaml
        path: /operations/total/outputs/0/result/when
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be always, otherwise or the URN of an operation
        fix: Write always in place of true
        severity: error
        line: 169
        found: 'true'
      - file: shop.contract.yaml
        path: /operations/send/outputs/0/refused/when
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be always, otherwise or the URN of an operation that exists
        fix: Write one of the allowed values
        severity: error
        line: 180
        found: status != paid
        allowed: always, otherwise, urn:acme:shop:operation:total, urn:acme:shop:operation:cannot-send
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
              fix: Add the payment to the order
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
        fix: Write the type of items, as the example does
        severity: error
        line: 74
        found: none
        example: 'items: string'
      - file: shop.contract.yaml
        path: /definitions/order/properties/tags
        rule: urn:urn-smith:contract-checking:rule:type-arguments-match
        message: Must give a type for t, because urn:urn-smith:core:definition:list-of takes t
        fix: Give a type for t
        severity: error
        line: 127
        found: urn:urn-smith:core:definition:list-of
        example: |-
          tags:
            urn:urn-smith:core:definition:list-of:
              t: string
      - file: shop.contract.yaml
        path: /definitions/sku/rules/0/urn:urn-smith:core:rule:matches-pattern/pattern
        rule: urn:urn-smith:contract-checking:rule:i-regexp-pattern
        message: Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \d or \w
        fix: Write "[A-Z]{3}[0-9]{4}"
        severity: error
        line: 43
        found: ^[A-Z]{3}\d{4}$
      - file: shop.contract.yaml
        path: /definitions/note/rules/0/urn:urn-smith:core:rule:at-most-bound
        rule: urn:urn-smith:contract-checking:rule:listed-place
        message: Must be a rule for string, and this rule is for decimal
        fix: Write urn:urn-smith:core:rule:at-most-characters in place of urn:urn-smith:core:rule:at-most-bound
        severity: error
        line: 50
        found: urn:urn-smith:core:rule:at-most-bound
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-characters:
                count: 200
      - file: shop.contract.yaml
        path: /definitions/order-line
        rule: urn:urn-smith:contract-checking:rule:finite-definition
        message: 'Must have a finite value: a list, a map, an optional property or another variant must end each chain back to it'
        fix: Remove parent from the properties of the rule required-properties, or give parent the type of a list
        severity: error
        line: 52
        found: order-line must have parent, which leads back to order-line
      - file: shop.contract.yaml
        path: /definitions/status/rules
        rule: urn:urn-smith:contract-checking:rule:satisfiable-definition
        message: Must have a value, but each choice of one-of-choices breaks another rule
        fix: Change or remove one of the rules that the message names, here or in the definition that this one narrows
        severity: error
        line: 16
      - file: shop.contract.yaml
        path: /rules/paid-with-payment/failure-message
        rule: urn:urn-smith:contract-checking:rule:message-parameters
        message: Must not name {status}, because the rule takes no parameters
        fix: Write words in place of {status}
        severity: error
        line: 155
        found: An order that is {status} must have a payment
      - file: shop.contract.yaml
        path: /definitions/stock/keys
        rule: urn:urn-smith:contract-checking:rule:string-keys
        message: Must be string, or a definition that narrows string
        fix: Write string in place of decimal, and write each key as a text
        severity: error
        line: 83
        found: decimal
      - file: shop.contract.yaml
        path: /definitions/order/identifier
        rule: urn:urn-smith:contract-checking:rule:identifier-property
        message: Must name a required property of the object that is a string or a decimal
        fix: Write number in place of id
        severity: error
        line: 120
        allowed: number, customer, status
        found: id
      - file: shop.contract.yaml
        path: /operations/send/outputs/0/refused/when
        rule: urn:urn-smith:contract-checking:rule:condition-fits-operation
        message: Must name an operation that takes the same input and gives one boolean
        fix: Write urn:acme:shop:operation:cannot-send in place of urn:acme:shop:operation:paid-with-payment-check
        severity: error
        line: 190
        found: urn:acme:shop:operation:paid-with-payment-check
      - file: shop.contract.yaml
        path: /definitions/order/properties/customer
        rule: urn:urn-smith:contract-checking:rule:deprecated-part
        message: Must not name urn:acme:people:definition:old-name, which its contract marks deprecated
        fix: Write the part that replaces urn:acme:people:definition:old-name, which the description of the parts tells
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
              fix: Add the payment to the order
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
        fix: Write each entry on its own line, as the example does
        severity: error
        line: 18
        example: |-
          choices:
            - open
            - paid
            - sent
      - file: shop.contract.yaml
        path: /definitions/sku/type
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must not be empty, because type needs a value
        fix: Write a value for type, as the example does
        severity: error
        line: 34
        found: '{}'
        example: 'type: string'
      - file: shop.contract.yaml
        path: /definitions/cash-payment/rules
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must be none when it is empty
        fix: 'Write rules: none'
        severity: error
        line: 95
        found: '[]'
      - file: shop.contract.yaml
        path: /definitions/price/rules/1/urn:urn-smith:core:rule:at-most-bound/bound
        rule: urn:urn-smith:contract-checking:rule:plain-decimal
        message: Must be digits with an optional minus and fraction, in the shortest form, with at most 100000 digits
        fix: Write 10000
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
              fix: Add the payment to the order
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
        fix: Write 10000 for bound, with no quotes
        severity: error
        line: 27
        found: at-least-bound 0, at-most-bound 10,000, at-most-fraction-digits 2
      - file: shop.contract.yaml
        path: /definitions/order-lines/rules/0
        rule: urn:urn-smith:core:rule:value-fits-type
        message: 'Must be one rule use: the URN of a rule with a colon, then its arguments or none'
        fix: Write it in the form of the example
        severity: error
        line: 73
        found: filled
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-characters:
                count: 200
            - urn:urn-smith:core:rule:distinct-items: none
      - file: shop.contract.yaml
        path: /operations/total/outputs
        rule: urn:urn-smith:contract-checking:rule:guards-in-order
        message: Must have the guard always, because it is the only output
        fix: 'Write when: always for result'
        severity: error
        line: 168
        found: result when otherwise
      - file: shop.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:contract-checking:rule:domain-matches-file
        message: Must be shop, the name of the file
        fix: Write shop in place of shopping, or rename the file to shopping.contract.yaml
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
              fix: Add the payment to the order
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
        fix: Write urn:acme:shop:definition:note in place of urn:acme:shop:definition:notes
        severity: error
        line: 58
        found: urn:acme:shop:definition:notes
      - file: shop.contract.yaml
        path: /definitions/order/properties/customer
        rule: urn:urn-smith:contract-checking:rule:listed-contract
        message: Must list urn:acme:people in uses with its version
        fix: 'Add urn:acme:people: 2.1.0 to uses'
        severity: error
        line: 119
        found: urn:acme:people:definition:customer-id
        example: |-
          uses:
            urn:acme:people: 2.1.0
      - file: shop.contract.yaml
        path: /definitions/status/rules/0/urn:urn-smith:core:rule:one-of-choices/choices
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: 'Must keep the rules of its type: Must not have an item two times'
        fix: Remove one paid from choices
        severity: error
        line: 17
        found: paid, two times
      - file: shop.contract.yaml
        path: /definitions/note/rules/0/urn:urn-smith:core:rule:at-most-characters/count
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a decimal for the parameter count
        fix: Write a number for count
        severity: error
        line: 48
        found: many
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-characters:
                count: 10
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
              fix: Add the payment to the order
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
        fix: Remove urn:acme:billing from uses
        severity: error
        line: 8
        found: urn:acme:billing
      - file: shop.contract.yaml
        path: /definitions/status/rules/0/urn:urn-smith:core:rule:one-of-choices
        rule: urn:urn-smith:contract-checking:rule:listed-contract
        message: Must list urn:urn-smith:core in uses with its version
        fix: 'Add urn:urn-smith:core: 0.1.0 to uses'
        severity: error
        line: 17
        found: urn:urn-smith:core:rule:one-of-choices
        example: |-
          uses:
            urn:urn-smith:core: 0.1.0
      - file: shop.contract.yaml
        path: /definitions/card-payment
        rule: urn:urn-smith:contract-checking:rule:stated-required-properties
        message: Must say which properties are required, because a property is optional until required-properties names it
        fix: Add required-properties with each property that card-payment always has, or with none when each one can be missing
        severity: warning
        line: 83
        example: |-
          rules:
            - urn:urn-smith:core:rule:required-properties:
                properties:
                  - ending
      - file: shop.contract.yaml
        path: /definitions/cash-payment
        rule: urn:urn-smith:contract-checking:rule:stated-required-properties
        message: Must say which properties are required, because a property is optional until required-properties names it
        fix: Add required-properties with each property that cash-payment always has, or with none when each one can be missing
        severity: warning
        line: 91
        example: |-
          rules:
            - urn:urn-smith:core:rule:required-properties:
                properties:
                  - given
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
              fix: Add the payment to the order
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
        message: Must be the version of urn:acme:people that is given
        fix: Write 2.1.0 in place of 2.0.0
        severity: error
        line: 9
        found: 2.0.0
      - file: shop.contract.yaml
        path: /definitions/status/rules/0/urn:urn-smith:core:rule:one-of-choices/choices/1
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a string for the parameter choices
        fix: Write "2", with quotes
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
              fix: Add the payment to the order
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
        fix: 'Write description: "The code: three letters and four digits"'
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
              fix: Add the payment to the order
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
        fix: Write 4 spaces at the start of the line in place of the tab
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
              fix: Add the payment to the order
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
        fix: Write 4 spaces at the start of the line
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
              fix: Add the payment to the order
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
        fix: Write a dash before each rule
        severity: error
        line: 28
        found: a map with urn:urn-smith:core:rule:at-least-bound and urn:urn-smith:core:rule:at-most-bound
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-least-bound:
                bound: 0
            - urn:urn-smith:core:rule:at-most-bound:
                bound: 10000
      - file: shop.contract.yaml
        path: /definitions/price/rules/1/urn:urn-smith:core:rule:at-most-fraction-digits/digits
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a text, a number, a boolean, a list or a map
        fix: Write a text, a number, true, false, a list or a map
        severity: error
        line: 33
        found: nothing
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-fraction-digits:
                digits: 2
      - file: shop.contract.yaml
        path: /operations/send/outputs/0/refused/when
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be always, otherwise or the URN of an operation that exists
        fix: Write one of the allowed values
        severity: error
        line: 184
        found: send > 1
        allowed: always, otherwise, urn:acme:shop:operation:total, urn:acme:shop:operation:cannot-send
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
              fix: Add the payment to the order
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
        fix: Move the logic to an operation that takes the same input and gives one boolean, and write the URN of that operation here
        severity: error
        line: 184
        found: a map with size
        example: 'when: urn:acme:shop:operation:is-refused'
      """
