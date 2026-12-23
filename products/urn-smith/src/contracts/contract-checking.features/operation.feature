Feature: operation
  An operation: its fields, its name, its outputs and its body.

  Scenario: An operation with no fields but deprecated is refused
    When I check a "urn:urn-smith:contract-checking:definition:operation" with:
      """
      deprecated: true
      """
    Then the value is refused by "urn:urn-smith:core:rule:required-properties"

  Scenario: An operation name is not reserved
    When I check a "urn:urn-smith:contract-checking:definition:operations" with:
      """
      otherwise:
        description: Pays an invoice
        intent: Settles what a customer owes
        type-parameters: none
        input: urn:acme:billing:definition:invoice
        outputs:
          - result:
              value: urn:acme:payments:definition:receipt
              rules: none
              when: always
        rules: none
        body: none
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:not-reserved"

  Scenario: An output with no rules is refused
    When I check a "urn:urn-smith:contract-checking:definition:output" with:
      """
      value: urn:acme:payments:definition:receipt
      when: always
      """
    Then the value is refused by "urn:urn-smith:core:rule:required-properties"

  Scenario: A guard word other than always or otherwise is refused
    When I check a "urn:urn-smith:contract-checking:definition:guard" with:
      """
      never
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A guard that holds logic is refused
    When I check a "urn:urn-smith:contract-checking:definition:guard" with:
      """
      urn:urn-smith:core:operation:less-than:
        left:
          path: input.amount
        right:
          path: input.owed
      """
    Then the value is refused by "urn:urn-smith:core:rule:value-fits-type"

  Scenario: One output with otherwise is refused
    When I check a "urn:urn-smith:contract-checking:definition:outputs" with:
      """
      - result:
          value: urn:acme:payments:definition:receipt
          rules: none
          when: otherwise
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:guards-in-order"

  Scenario: Two outputs with always are refused
    When I check a "urn:urn-smith:contract-checking:definition:outputs" with:
      """
      - refused:
          value: none
          rules: none
          when: urn:acme:billing:operation:is-refused
      - partial:
          value: urn:acme:payments:definition:receipt
          rules: none
          when: urn:acme:billing:operation:is-partial
      - paid:
          value: urn:acme:payments:definition:receipt
          rules:
            - urn:acme:payments:rule:has-id: none
          when: always
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:guards-in-order"

  Scenario: Always before otherwise is refused
    When I check a "urn:urn-smith:contract-checking:definition:outputs" with:
      """
      - paid:
          value: none
          rules: none
          when: always
      - refused:
          value: none
          rules: none
          when: otherwise
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:guards-in-order"

  Scenario: Otherwise before the last output is refused
    When I check a "urn:urn-smith:contract-checking:definition:outputs" with:
      """
      - paid:
          value: urn:acme:payments:definition:receipt
          rules:
            - urn:acme:payments:rule:has-id: none
          when: otherwise
      - partial:
          value: urn:acme:payments:definition:receipt
          rules: none
          when: urn:acme:billing:operation:is-partial
      - refused:
          value: none
          rules: none
          when: urn:acme:billing:operation:is-refused
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:guards-in-order"

  Scenario: A body with three outputs is refused
    When I check a "urn:urn-smith:contract-checking:definition:operation" with:
      """
      description: Pays an invoice
      intent: Settles what a customer owes
      type-parameters: none
      input: urn:acme:billing:definition:invoice
      outputs:
        - refused:
            value: none
            rules: none
            when: urn:acme:billing:operation:is-refused
        - partial:
            value: urn:acme:payments:definition:receipt
            rules: none
            when: urn:acme:billing:operation:is-partial
        - paid:
            value: urn:acme:payments:definition:receipt
            rules:
              - urn:acme:payments:rule:has-id: none
            when: otherwise
      rules: none
      body:
        path: input.amount
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:body-gives-result"

  Scenario: A body with an output named result and another is refused
    When I check a "urn:urn-smith:contract-checking:definition:operation" with:
      """
      description: Pays an invoice
      intent: Settles what a customer owes
      type-parameters: none
      input: urn:acme:billing:definition:invoice
      outputs:
        - result:
            value: decimal
            rules: none
            when: urn:acme:billing:operation:is-paid
        - refused:
            value: none
            rules: none
            when: otherwise
      rules: none
      body:
        path: input.amount
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:body-gives-result"

  Scenario: A body whose output is not named result is refused
    When I check a "urn:urn-smith:contract-checking:definition:operation" with:
      """
      description: Pays an invoice
      intent: Settles what a customer owes
      type-parameters: none
      input: urn:acme:billing:definition:invoice
      outputs:
        - receipt:
            value: urn:acme:payments:definition:receipt
            rules: none
            when: always
      rules: none
      body:
        path: input.amount
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:body-gives-result"

  Scenario: A body that is neither a tree nor none is refused
    When I check a "urn:urn-smith:contract-checking:definition:body-or-none" with:
      """
      nothing
      """
    Then the value is refused by "urn:urn-smith:core:rule:one-of-choices"

  Scenario: A body with two entries is refused
    When I check a "urn:urn-smith:contract-checking:definition:body" with:
      """
      add:
        left:
          decimal: 1
      negate:
        value:
          decimal: 1
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:one-entry"

  Scenario: A body key with a capital letter is refused
    When I check a "urn:urn-smith:contract-checking:definition:body" with:
      """
      Add: none
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A body of one entry passes
    When I run "urn:urn-smith:contract-checking:operation:one-entry-check" with:
      """
      value:
        negate:
          value:
            decimal: 1
      """
    Then the output is "result":
      """
      true
      """

  Scenario: One output with always passes
    When I run "urn:urn-smith:contract-checking:operation:guards-in-order-check" with:
      """
      value:
        - result:
            value: urn:acme:payments:definition:receipt
            rules: none
            when: always
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Outputs with guards and otherwise last pass
    When I run "urn:urn-smith:contract-checking:operation:guards-in-order-check" with:
      """
      value:
        - refused:
            value: none
            rules: none
            when: urn:acme:billing:operation:is-refused
        - partial:
            value: urn:acme:payments:definition:receipt
            rules: none
            when: urn:acme:billing:operation:is-partial
        - paid:
            value: urn:acme:payments:definition:receipt
            rules:
              - urn:acme:payments:rule:has-id: none
            when: otherwise
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A body with one output named result passes
    When I run "urn:urn-smith:contract-checking:operation:body-gives-result-check" with:
      """
      value:
        description: Pays an invoice
        intent: Settles what a customer owes
        type-parameters: none
        input: urn:acme:billing:definition:invoice
        outputs:
          - result:
              value: urn:acme:payments:definition:receipt
              rules: none
              when: always
        rules: none
        body:
          path: input.amount
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Several outputs with no body pass
    When I run "urn:urn-smith:contract-checking:operation:body-gives-result-check" with:
      """
      value:
        description: Pays an invoice
        intent: Settles what a customer owes
        type-parameters: none
        input: urn:acme:billing:definition:invoice
        outputs:
          - refused:
              value: none
              rules: none
              when: urn:acme:billing:operation:is-refused
          - partial:
              value: urn:acme:payments:definition:receipt
              rules: none
              when: urn:acme:billing:operation:is-partial
          - paid:
              value: urn:acme:payments:definition:receipt
              rules:
                - urn:acme:payments:rule:has-id: none
              when: otherwise
        rules: none
        body: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A node with a path and a decimal is refused
    When I check a "urn:urn-smith:contract-checking:definition:body" with:
      """
      path: input.total
      decimal: 1
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:one-entry"

  Scenario: A function at the root of a body is refused
    When I check a "urn:urn-smith:contract-checking:definition:body" with:
      """
      each:
        item: line
      gives:
        path: line
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:one-entry"

  Scenario: An operation name that holds prototype is refused
    When I check a "urn:urn-smith:contract-checking:definition:operation-name" with:
      """
      prototype-quote
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:free-key"
