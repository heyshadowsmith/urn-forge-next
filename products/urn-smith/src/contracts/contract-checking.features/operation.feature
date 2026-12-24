Feature: operation
  An operation: its fields, its name and its outputs.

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
        type-parameters: {}
        input:
          kind: named
          name: urn:acme:billing:definition:invoice
        outputs:
          - result:
              value:
                kind: named
                name: urn:acme:payments:definition:receipt
              rules: []
              when: always
        rules: []
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:not-reserved"

  Scenario: An output with no rules is refused
    When I check a "urn:urn-smith:contract-checking:definition:output" with:
      """
      value:
        kind: named
        name: urn:acme:payments:definition:receipt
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
          value:
            kind: named
            name: urn:acme:payments:definition:receipt
          rules: []
          when: otherwise
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:guards-in-order"

  Scenario: Two outputs with always are refused
    When I check a "urn:urn-smith:contract-checking:definition:outputs" with:
      """
      - refused:
          value:
            kind: named
            name: none
          rules: []
          when: urn:acme:billing:operation:is-refused
      - partial:
          value:
            kind: named
            name: urn:acme:payments:definition:receipt
          rules: []
          when: urn:acme:billing:operation:is-partial
      - paid:
          value:
            kind: named
            name: urn:acme:payments:definition:receipt
          rules:
            - urn:acme:payments:rule:has-id: {}
          when: always
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:guards-in-order"

  Scenario: Always before otherwise is refused
    When I check a "urn:urn-smith:contract-checking:definition:outputs" with:
      """
      - paid:
          value:
            kind: named
            name: none
          rules: []
          when: always
      - refused:
          value:
            kind: named
            name: none
          rules: []
          when: otherwise
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:guards-in-order"

  Scenario: Otherwise before the last output is refused
    When I check a "urn:urn-smith:contract-checking:definition:outputs" with:
      """
      - paid:
          value:
            kind: named
            name: urn:acme:payments:definition:receipt
          rules:
            - urn:acme:payments:rule:has-id: {}
          when: otherwise
      - partial:
          value:
            kind: named
            name: urn:acme:payments:definition:receipt
          rules: []
          when: urn:acme:billing:operation:is-partial
      - refused:
          value:
            kind: named
            name: none
          rules: []
          when: urn:acme:billing:operation:is-refused
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:guards-in-order"

  Scenario: An operation with a body is refused
    When I check a "urn:urn-smith:contract-checking:definition:operation" with:
      """
      description: Pays an invoice
      intent: Settles what a customer owes
      type-parameters: {}
      input:
        kind: named
        name: urn:acme:billing:definition:invoice
      outputs:
        - refused:
            value:
              kind: named
              name: none
            rules: []
            when: urn:acme:billing:operation:is-refused
        - partial:
            value:
              kind: named
              name: urn:acme:payments:definition:receipt
            rules: []
            when: urn:acme:billing:operation:is-partial
        - paid:
            value:
              kind: named
              name: urn:acme:payments:definition:receipt
            rules:
              - urn:acme:payments:rule:has-id: {}
            when: otherwise
      rules: []
      body:
        path: input.amount
      """
    Then the value is refused by "urn:urn-smith:core:rule:known-key"

  Scenario: A type of one entry passes
    When I run "urn:urn-smith:contract-checking:operation:one-entry-check" with:
      """
      value:
        urn:acme:billing:definition:list-of:
          t: decimal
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
            value:
              kind: named
              name: urn:acme:payments:definition:receipt
            rules: []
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
            value:
              kind: named
              name: none
            rules: []
            when: urn:acme:billing:operation:is-refused
        - partial:
            value:
              kind: named
              name: urn:acme:payments:definition:receipt
            rules: []
            when: urn:acme:billing:operation:is-partial
        - paid:
            value:
              kind: named
              name: urn:acme:payments:definition:receipt
            rules:
              - urn:acme:payments:rule:has-id: {}
            when: otherwise
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An operation name that holds prototype is refused
    When I check a "urn:urn-smith:contract-checking:definition:operation-name" with:
      """
      prototype-quote
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:free-key"
