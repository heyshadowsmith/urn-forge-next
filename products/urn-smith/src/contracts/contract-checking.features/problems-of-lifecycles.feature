Feature: problems-of-lifecycles
  The problems that check finds in a small contract with one lifecycle, and the lifecycles that have none.

  Scenario: A lifecycle that keeps each rule
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A state property whose type has no choices, and one property that fits
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: name
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/state-property
        rule: urn:urn-smith:contract-checking:rule:state-property-with-choices
        message: Must be a required property of urn:acme:lab:definition:door whose type has the rule one-of-choices
        fix: Write door-status in place of name
        severity: error
        line: 74
        found: name
      """

  Scenario: A state property that does not exist, and two properties that fit
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
                last-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
                      - last-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: state
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/state-property
        rule: urn:urn-smith:contract-checking:rule:state-property-with-choices
        message: Must be a required property of urn:acme:lab:definition:door whose type has the rule one-of-choices
        fix: Write one of the allowed properties in place of state
        severity: error
        line: 76
        allowed: door-status, last-status
        found: state
      """

  Scenario: A state property that is not required, and no property that fits
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/state-property
        rule: urn:urn-smith:contract-checking:rule:state-property-with-choices
        message: Must be a required property of urn:acme:lab:definition:door whose type has the rule one-of-choices
        fix: Give door a required property whose type has the rule one-of-choices, and write its name here
        severity: error
        line: 73
        found: door-status
      """

  Scenario: An initial state near no choice
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - ready
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/initial/0
        rule: urn:urn-smith:contract-checking:rule:known-state
        message: Must be one of the choices of door-status
        fix: Write one of the allowed states in place of ready
        severity: error
        line: 76
        allowed: closed, open, removed
        found: ready
      """

  Scenario: A final state that is near a choice
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - remove
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/final/0
        rule: urn:urn-smith:contract-checking:rule:known-state
        message: Must be one of the choices of door-status
        fix: Write removed in place of remove
        severity: error
        line: 78
        allowed: closed, open, removed
        found: remove
      """

  Scenario: A from state and a to state that are near a choice
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - opened
                    to:
                      - close
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/1/urn:acme:lab:operation:close-door/from/0
        rule: urn:urn-smith:contract-checking:rule:known-state
        message: Must be one of the choices of door-status
        fix: Write one of the allowed states in place of opened
        severity: error
        line: 87
        allowed: closed, open, removed
        found: opened
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/1/urn:acme:lab:operation:close-door/to/0
        rule: urn:urn-smith:contract-checking:rule:known-state
        message: Must be one of the choices of door-status
        fix: Write closed in place of close
        severity: error
        line: 89
        allowed: closed, open, removed
        found: close
      """

  Scenario: Two choices that no transition leads to
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
                      - locked
                      - lost
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions
        rule: urn:urn-smith:contract-checking:rule:reachable-state
        message: Must have transitions that lead from an initial state to locked and lost
        fix: Add locked and lost to the to list of a transition, or to initial
        severity: error
        line: 81
        found: no way to locked and lost
      """

  Scenario: A transition that leaves a final state from the second place of its list
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                      - removed
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/2/urn:acme:lab:operation:remove-door/from/2
        rule: urn:urn-smith:contract-checking:rule:no-transition-from-final
        message: Must not be removed, because final lists it
        fix: Remove removed from this list, or from final
        severity: error
        line: 94
        found: removed
      """

  Scenario: Two states with no way to the final state
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
                      - locked
                      - lost
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
                      - locked
                      - lost
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/final
        rule: urn:urn-smith:contract-checking:rule:path-to-final-state
        message: Must have transitions that lead from locked and lost to a final state
        fix: Add a transition from locked and lost, or add locked and lost to final
        severity: error
        line: 79
        found: no way out of locked and lost
      """

  Scenario: A state that leads only to itself and no final state
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final: none
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - removed
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/final
        rule: urn:urn-smith:contract-checking:rule:path-to-final-state
        message: Must have a transition that leaves removed, because final is none
        fix: Add a transition from removed, or add removed to final
        severity: error
        line: 77
        found: no way out of removed
      """

  Scenario: No final state, and a transition that leaves each state
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final: none
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                      - removed
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An operation that does not take the subject
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: string
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/0/urn:acme:lab:operation:open-door
        rule: urn:urn-smith:contract-checking:rule:subject-in-and-out
        message: Must take urn:acme:lab:definition:door as its input, or in one required property of its input
        fix: Write urn:acme:lab:definition:door as the input of open-door, or remove this transition
        severity: error
        line: 80
        found: urn:acme:lab:operation:open-door
      """

  Scenario: An operation that does not take the subject and does not give it back
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: string
              outputs:
                - done:
                    value: string
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/0/urn:acme:lab:operation:open-door
        rule: urn:urn-smith:contract-checking:rule:subject-in-and-out
        message: Must take urn:acme:lab:definition:door as its input, or in one required property of its input, and give urn:acme:lab:definition:door back as the value of an output
        fix: Write urn:acme:lab:definition:door as the input and as the value of an output of open-door, or remove this transition
        severity: error
        line: 80
        found: urn:acme:lab:operation:open-door
      """

  Scenario: An operation that takes the subject in one required property
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
            opening:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                door: urn:acme:lab:definition:door
                by: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - door
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:opening
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An operation that takes the subject in a property that is not required
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
            opening:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                door: urn:acme:lab:definition:door
                by: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - by
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:opening
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/0/urn:acme:lab:operation:open-door
        rule: urn:urn-smith:contract-checking:rule:subject-in-and-out
        message: Must take urn:acme:lab:definition:door as its input, or in one required property of its input
        fix: Write urn:acme:lab:definition:door as the input of open-door, or remove this transition
        severity: error
        line: 92
        found: urn:acme:lab:operation:open-door
      """

  Scenario: An operation that takes two subjects
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
            swap:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                first: urn:acme:lab:definition:door
                second: urn:acme:lab:definition:door
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - first
                      - second
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:swap
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/0/urn:acme:lab:operation:open-door
        rule: urn:urn-smith:contract-checking:rule:subject-in-and-out
        message: Must take urn:acme:lab:definition:door as its input, or in one required property of its input
        fix: Write urn:acme:lab:definition:door as the input of open-door, or remove this transition
        severity: error
        line: 93
        found: urn:acme:lab:operation:open-door
      """

  Scenario: An operation that takes the subject and gives a narrowed one back
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
            main-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:door
              type-parameters: none
              rules: none
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:main-door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An operation that gives the subject back from its last output only
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - refused:
                    value: string
                    rules: none
                    when: urn:acme:lab:operation:is-stuck
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: otherwise
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            is-stuck:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Two entries of one operation from the same state, in the second place
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - open
                    to:
                      - removed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/3/urn:acme:lab:operation:remove-door/from/1
        rule: urn:urn-smith:contract-checking:rule:one-entry-per-from-state
        message: Must not be open, because an earlier entry of remove-door has it
        fix: Remove open here, and write each state that it can lead to in the earlier entry
        severity: error
        line: 98
        found: open
      """

  Scenario: Two entries of one operation from different states
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - open
                    to:
                      - removed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                    to:
                      - removed
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An operation that changes the subject and is in no lifecycle
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions
        rule: urn:urn-smith:contract-checking:rule:operation-in-transitions
        message: Must have urn:acme:lab:operation:close-door, because it takes the subject and gives it back
        fix: Add close-door to transitions, with the states that it leads from and to
        severity: error
        line: 79
        example: |-
          - urn:acme:lab:operation:close-door:
              from:
                - <state>
              to:
                - <state>
      """

  Scenario: Two lifecycles of one definition that share its operations
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
            other-door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Two lifecycles of one definition and an operation that is in neither
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
            other-door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions
        rule: urn:urn-smith:contract-checking:rule:operation-in-transitions
        message: Must have urn:acme:lab:operation:close-door, because it takes the subject and gives it back
        fix: Add close-door to transitions, with the states that it leads from and to
        severity: error
        line: 79
        example: |-
          - urn:acme:lab:operation:close-door:
              from:
                - <state>
              to:
                - <state>
      """

  Scenario: A transition whose operation is a word near no operation
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:zigzag:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/0/urn:acme:lab:operation:zigzag
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of an operation of this contract
        fix: Write the URN of one of the allowed operations in place of urn:acme:lab:operation:zigzag
        severity: error
        line: 80
        found: urn:acme:lab:operation:zigzag
        allowed: urn:acme:lab:operation:open-door, urn:acme:lab:operation:close-door, urn:acme:lab:operation:remove-door
      """

  Scenario: A transition whose operation is near one that exists
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-dor:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/0/urn:acme:lab:operation:open-dor
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of an operation of this contract
        fix: Write urn:acme:lab:operation:open-door in place of urn:acme:lab:operation:open-dor
        severity: error
        line: 80
        found: urn:acme:lab:operation:open-dor
      """

  Scenario: A transition whose operation is a definition
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:definition:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/0/urn:acme:lab:definition:open-door
        rule: urn:urn-smith:contract-checking:rule:right-section
        message: Must be the URN of an operation of this contract
        fix: Write urn:acme:lab:operation:open-door in place of urn:acme:lab:definition:open-door
        severity: error
        line: 80
        found: urn:acme:lab:definition:open-door
      """

  Scenario: A transition whose operation is of the core contract
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:urn-smith:core:operation:timestamp-of:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/0/urn:urn-smith:core:operation:timestamp-of
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of an operation of this contract
        fix: Write the URN of one of the allowed operations in place of urn:urn-smith:core:operation:timestamp-of
        severity: error
        line: 80
        found: urn:urn-smith:core:operation:timestamp-of
        allowed: urn:acme:lab:operation:open-door, urn:acme:lab:operation:close-door, urn:acme:lab:operation:remove-door
      """

  Scenario: A lifecycle in a contract with no operations
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/0/urn:acme:lab:operation:open-door
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of an operation of this contract
        fix: Declare the operation under operations, and write its URN here
        severity: error
        line: 47
        found: urn:acme:lab:operation:open-door
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/1/urn:acme:lab:operation:close-door
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of an operation of this contract
        fix: Declare the operation under operations, and write its URN here
        severity: error
        line: 52
        found: urn:acme:lab:operation:close-door
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/2/urn:acme:lab:operation:remove-door
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of an operation of this contract
        fix: Declare the operation under operations, and write its URN here
        severity: error
        line: 57
        found: urn:acme:lab:operation:remove-door
      """

  Scenario: A subject near a definition that exists
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:dor
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/subject
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of a definition that exists
        fix: Write urn:acme:lab:definition:door in place of urn:acme:lab:definition:dor
        severity: error
        line: 73
        found: urn:acme:lab:definition:dor
      """

  Scenario: A subject near no definition
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:zigzag
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/subject
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of a definition that exists
        fix: Write the URN of one of the allowed definitions in place of urn:acme:lab:definition:zigzag
        severity: error
        line: 73
        found: urn:acme:lab:definition:zigzag
        allowed: urn:acme:lab:definition:door-status, urn:acme:lab:definition:door
      """

  Scenario: A subject that is a kind
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: object
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/subject
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be the URN of a definition that exists
        fix: Write the URN of one of the allowed definitions in place of object
        severity: error
        line: 73
        found: object
        allowed: urn:acme:lab:definition:door-status, urn:acme:lab:definition:door
      """

  Scenario: A subject that is a text
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door-status
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/subject
        rule: urn:urn-smith:contract-checking:rule:state-property-with-choices
        message: Must be an object definition with no type parameters, because the state is one of its properties
        fix: Write the URN of the object definition that has the property door-status
        severity: error
        line: 73
        found: urn:acme:lab:definition:door-status
      """

  Scenario: A subject of a contract that is not in uses
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:house:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/subject
        rule: urn:urn-smith:contract-checking:rule:listed-contract
        message: Must list urn:acme:house in uses with its version
        fix: Add urn:acme:house with its version to uses
        severity: error
        line: 73
        found: urn:acme:house:definition:door
      """

  Scenario: A lifecycle and a state type with a wrong choice
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - gone
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /definitions/door-status/rules/0/urn:urn-smith:core:rule:one-of-choices/choices
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: "Must keep the rules of its type: Must not have an item two times"
        fix: Remove one removed from choices
        severity: error
        line: 17
        found: removed, two times
      """

  Scenario: A lifecycle and an operation with an unknown key
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              colour: red
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /operations/open-door/colour
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because an operation has no key colour
        fix: Remove colour
        severity: error
        line: 41
        allowed: description, intent, type-parameters, input, outputs, rules, deprecated
      """

  Scenario: A missing operation in a contract that uses a contract with no named part
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:acme:house: 1.0.0
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions
        rule: urn:urn-smith:contract-checking:rule:operation-in-transitions
        message: Must have urn:acme:lab:operation:close-door, because it takes the subject and gives it back
        fix: Add close-door to transitions, with the states that it leads from and to
        severity: error
        line: 80
        example: |-
          - urn:acme:lab:operation:close-door:
              from:
                - <state>
              to:
                - <state>
      """

  Scenario: A lifecycle with the key moves
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              moves:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/moves
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a lifecycle has no key moves
        fix: Rename moves to transitions
        severity: error
        line: 79
      """

  Scenario: A lifecycle with a key that is near none
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              zigzag: red
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/zigzag
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a lifecycle has no key zigzag
        fix: Remove zigzag
        severity: error
        line: 73
        allowed: description, intent, subject, state-property, initial, final, transitions
      """

  Scenario: A lifecycle with no subject
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/subject
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have subject, because a lifecycle needs it
        fix: Add subject, as the example does
        severity: error
        line: 70
        example: "subject: urn:acme:shop:definition:order"
      """

  Scenario: A transition with the key before
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    before:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/0/urn:acme:lab:operation:open-door/before
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a transition has no key before
        fix: Rename before to from
        severity: error
        line: 81
      """

  Scenario: A transition with no next states
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/0/urn:acme:lab:operation:open-door/to
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have to, because a transition needs it
        fix: Add to, as the example does
        severity: error
        line: 80
        example: |-
          to:
            - paid
      """

  Scenario: A lifecycle with no transition
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions: none
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a list of transitions, each with a dash and the URN of its operation
        fix: Write it in the form of the example
        severity: error
        line: 79
        found: none
        example: |-
          transitions:
            - urn:acme:shop:operation:pay:
                from:
                  - open
                to:
                  - paid
      """

  Scenario: Lifecycles as a word
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles: open
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be none, or a map from the name of each lifecycle to its fields
        fix: Write it in the form of the example
        severity: error
        line: 69
        found: open
        example: |-
          lifecycles:
            order:
              description: The states of an order
              intent: Shows each way that an order can change
              subject: urn:acme:shop:definition:order
              state-property: status
              initial:
                - open
              final:
                - paid
              transitions:
                - urn:acme:shop:operation:pay:
                    from:
                      - open
                    to:
                      - paid
      """

  Scenario: A state type that has another rule before its choices
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-characters:
                    count: 1
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Two states that lead only to each other
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
                      - locked
                      - lost
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - locked
                    to:
                      - lost
                - urn:acme:lab:operation:remove-door:
                    from:
                      - lost
                    to:
                      - locked
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions
        rule: urn:urn-smith:contract-checking:rule:reachable-state
        message: Must have transitions that lead from an initial state to locked and lost
        fix: Add locked and lost to the to list of a transition, or to initial
        severity: error
        line: 81
        found: no way to locked and lost
      """

  Scenario: A state property with one choice
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: name
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/state-property
        rule: urn:urn-smith:contract-checking:rule:state-property-with-choices
        message: Must be a required property of urn:acme:lab:definition:door whose type has the rule one-of-choices
        fix: Write door-status in place of name
        severity: error
        line: 72
        found: name
      """

  Scenario: An operation that only the lifecycle of another definition lists
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
            window:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                state: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - state
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            window:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:window
              state-property: state
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/window/transitions/0/urn:acme:lab:operation:open-door
        rule: urn:urn-smith:contract-checking:rule:subject-in-and-out
        message: Must take urn:acme:lab:definition:window as its input, or in one required property of its input, and give urn:acme:lab:definition:window back as the value of an output
        fix: Write urn:acme:lab:definition:window as the input and as the value of an output of open-door, or remove this transition
        severity: error
        line: 91
        found: urn:acme:lab:operation:open-door
      - file: lab.contract.yaml
        path: /lifecycles/window/transitions/1/urn:acme:lab:operation:close-door
        rule: urn:urn-smith:contract-checking:rule:subject-in-and-out
        message: Must take urn:acme:lab:definition:window as its input, or in one required property of its input, and give urn:acme:lab:definition:window back as the value of an output
        fix: Write urn:acme:lab:definition:window as the input and as the value of an output of close-door, or remove this transition
        severity: error
        line: 96
        found: urn:acme:lab:operation:close-door
      - file: lab.contract.yaml
        path: /lifecycles/window/transitions/2/urn:acme:lab:operation:remove-door
        rule: urn:urn-smith:contract-checking:rule:subject-in-and-out
        message: Must take urn:acme:lab:definition:window as its input, or in one required property of its input, and give urn:acme:lab:definition:window back as the value of an output
        fix: Write urn:acme:lab:definition:window as the input and as the value of an output of remove-door, or remove this transition
        severity: error
        line: 101
        found: urn:acme:lab:operation:remove-door
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions
        rule: urn:urn-smith:contract-checking:rule:operation-in-transitions
        message: Must have urn:acme:lab:operation:close-door, because it takes the subject and gives it back
        fix: Add close-door to transitions, with the states that it leads from and to
        severity: error
        line: 116
        example: |-
          - urn:acme:lab:operation:close-door:
              from:
                - <state>
              to:
                - <state>
      """

  Scenario: A subject that is a definition with type parameters
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:urn-smith:core:definition:list-of
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/subject
        rule: urn:urn-smith:contract-checking:rule:state-property-with-choices
        message: Must be an object definition with no type parameters, because the state is one of its properties
        fix: Write the URN of the object definition that has the property door-status
        severity: error
        line: 73
        found: urn:urn-smith:core:definition:list-of
      """

  Scenario: A subject of a contract whose file is not given
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:acme:house: 1.0.0
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:house:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /uses/urn:acme:house
        rule: urn:urn-smith:contract-checking:rule:loaded-contract
        message: Must give the file of urn:acme:house with the contract
        fix: Add the file house.contract.yaml, which holds urn:acme:house, to the paths of the command
        severity: error
        line: 8
      """

  Scenario: A subject that its contract marks deprecated
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:acme:house: 1.0.0
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:house:definition:door
              outputs:
                - done:
                    value: urn:acme:house:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:house:definition:door
              outputs:
                - done:
                    value: urn:acme:house:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:house:definition:door
              outputs:
                - done:
                    value: urn:acme:house:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:house:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
        house.contract.yaml: |-
          contract:
            namespace: acme
            domain: house
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              deprecated: true
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:house:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:house:definition:door
              outputs:
                - done:
                    value: urn:acme:house:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:house:definition:door
              outputs:
                - done:
                    value: urn:acme:house:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:house:definition:door
              outputs:
                - done:
                    value: urn:acme:house:definition:door
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /operations/open-door/input
        rule: urn:urn-smith:contract-checking:rule:deprecated-part
        message: Must not name urn:acme:house:definition:door, which its contract marks deprecated
        fix: Write the part that replaces urn:acme:house:definition:door, which the description of the parts tells
        severity: warning
        line: 41
        found: urn:acme:house:definition:door
        allowed: urn:acme:house:definition:door-status
      - file: lab.contract.yaml
        path: /operations/open-door/outputs/0/done/value
        rule: urn:urn-smith:contract-checking:rule:deprecated-part
        message: Must not name urn:acme:house:definition:door, which its contract marks deprecated
        fix: Write the part that replaces urn:acme:house:definition:door, which the description of the parts tells
        severity: warning
        line: 44
        found: urn:acme:house:definition:door
        allowed: urn:acme:house:definition:door-status
      - file: lab.contract.yaml
        path: /operations/close-door/input
        rule: urn:urn-smith:contract-checking:rule:deprecated-part
        message: Must not name urn:acme:house:definition:door, which its contract marks deprecated
        fix: Write the part that replaces urn:acme:house:definition:door, which the description of the parts tells
        severity: warning
        line: 52
        found: urn:acme:house:definition:door
        allowed: urn:acme:house:definition:door-status
      - file: lab.contract.yaml
        path: /operations/close-door/outputs/0/done/value
        rule: urn:urn-smith:contract-checking:rule:deprecated-part
        message: Must not name urn:acme:house:definition:door, which its contract marks deprecated
        fix: Write the part that replaces urn:acme:house:definition:door, which the description of the parts tells
        severity: warning
        line: 55
        found: urn:acme:house:definition:door
        allowed: urn:acme:house:definition:door-status
      - file: lab.contract.yaml
        path: /operations/remove-door/input
        rule: urn:urn-smith:contract-checking:rule:deprecated-part
        message: Must not name urn:acme:house:definition:door, which its contract marks deprecated
        fix: Write the part that replaces urn:acme:house:definition:door, which the description of the parts tells
        severity: warning
        line: 63
        found: urn:acme:house:definition:door
        allowed: urn:acme:house:definition:door-status
      - file: lab.contract.yaml
        path: /operations/remove-door/outputs/0/done/value
        rule: urn:urn-smith:contract-checking:rule:deprecated-part
        message: Must not name urn:acme:house:definition:door, which its contract marks deprecated
        fix: Write the part that replaces urn:acme:house:definition:door, which the description of the parts tells
        severity: warning
        line: 66
        found: urn:acme:house:definition:door
        allowed: urn:acme:house:definition:door-status
      - file: lab.contract.yaml
        path: /lifecycles/door/subject
        rule: urn:urn-smith:contract-checking:rule:deprecated-part
        message: Must not name urn:acme:house:definition:door, which its contract marks deprecated
        fix: Write the part that replaces urn:acme:house:definition:door, which the description of the parts tells
        severity: warning
        line: 74
        found: urn:acme:house:definition:door
        allowed: urn:acme:house:definition:door-status
      """

  Scenario: A transition with the wrong operation in a lifecycle that has no other transition
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: string
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/0/urn:acme:lab:operation:open-door
        rule: urn:urn-smith:contract-checking:rule:subject-in-and-out
        message: Must take urn:acme:lab:definition:door as its input, or in one required property of its input
        fix: Write urn:acme:lab:definition:door as the input of open-door, or remove this transition
        severity: error
        line: 80
        found: urn:acme:lab:operation:open-door
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions
        rule: urn:urn-smith:contract-checking:rule:reachable-state
        message: Must have transitions that lead from an initial state to removed
        fix: Add removed to the to list of a transition, or to initial
        severity: error
        line: 79
        found: no way to removed
      - file: lab.contract.yaml
        path: /lifecycles/door/final
        rule: urn:urn-smith:contract-checking:rule:path-to-final-state
        message: Must have transitions that lead from closed and open to a final state
        fix: Add a transition from closed and open, or add closed and open to final
        severity: error
        line: 77
        found: no way out of closed and open
      """

  Scenario: A subject that is an object with type parameters
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
            window:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                inside: t
                state: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - state
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:window
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/subject
        rule: urn:urn-smith:contract-checking:rule:state-property-with-choices
        message: Must be an object definition with no type parameters, because the state is one of its properties
        fix: Write the URN of the object definition that has the property door-status
        severity: error
        line: 86
        found: urn:acme:lab:definition:window
      """

  Scenario: Two entries of the first operation from the same state
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/1/urn:acme:lab:operation:open-door/from/0
        rule: urn:urn-smith:contract-checking:rule:one-entry-per-from-state
        message: Must not be closed, because an earlier entry of open-door has it
        fix: Remove closed here, and write each state that it can lead to in the earlier entry
        severity: error
        line: 87
        found: closed
      """

  Scenario: No lifecycles
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles: none
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A lifecycle as a word
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door: open
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map of the fields of a lifecycle
        fix: Write it in the form of the example
        severity: error
        line: 70
        found: open
        example: |-
          door:
            description: The states of an order
            intent: Shows each way that an order can change
            subject: urn:acme:shop:definition:order
            state-property: status
            initial:
              - open
            final:
              - paid
            transitions:
              - urn:acme:shop:operation:pay:
                  from:
                    - open
                  to:
                    - paid
      """

  Scenario: A transition as a map in place of a list
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                open: closed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a list of transitions, each with a dash and the URN of its operation
        fix: Write it in the form of the example
        severity: error
        line: 79
        found: a map with open
        example: |-
          transitions:
            - urn:acme:shop:operation:pay:
                from:
                  - open
                to:
                  - paid
      """

  Scenario: A transition as a word
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - open
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/0
        rule: urn:urn-smith:core:rule:value-fits-type
        message: "Must be one transition: the URN of an operation, with a map of from and to"
        fix: Write it in the form of the example
        severity: error
        line: 80
        found: open
        example: |-
          transitions:
            - urn:acme:shop:operation:pay:
                from:
                  - open
                to:
                  - paid
      """

  Scenario: A transition whose fields are a word
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door: open
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/0/urn:acme:lab:operation:open-door
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map of from and to
        fix: Write it in the form of the example
        severity: error
        line: 80
        found: open
        example: |-
          transitions:
            - urn:acme:shop:operation:pay:
                from:
                  - open
                to:
                  - paid
      """

  Scenario: Next states as a word
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to: open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/0/urn:acme:lab:operation:open-door/to
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a list of states, each with a dash
        fix: Write it in the form of the example
        severity: error
        line: 83
        found: open
        example: |-
          to:
            - paid
      """

  Scenario: From states as a word
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from: closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/transitions/0/urn:acme:lab:operation:open-door/from
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a list of states, each with a dash
        fix: Write it in the form of the example
        severity: error
        line: 81
        found: closed
        example: |-
          from:
            - open
      """

  Scenario: Initial states as a word
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial: closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/initial
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a list of states, each with a dash
        fix: Write it in the form of the example
        severity: error
        line: 75
        found: closed
        example: |-
          initial:
            - open
      """

  Scenario: Final states as a word
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final: removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/final
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be none, or a list of states, each with a dash
        fix: Write it in the form of the example
        severity: error
        line: 77
        found: removed
        example: |-
          final:
            - paid
      """

  Scenario: A state two times in the initial states
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        lab.contract.yaml: |-
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      - file: lab.contract.yaml
        path: /lifecycles/door/initial/1
        rule: urn:urn-smith:core:rule:distinct-items
        message: "Must not have an item two times: this item is also at index 0"
        fix: Remove one closed from the list
        severity: error
        line: 77
        found: closed
      """
