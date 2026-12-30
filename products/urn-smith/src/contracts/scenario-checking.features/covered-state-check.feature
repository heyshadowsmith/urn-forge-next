Feature: covered-state-check
  Checks the rule covered-state.

  Scenario: A scenario for each state that an operation leads to has no problem
    When I run "urn:urn-smith:scenario-checking:operation:covered-state-check" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:remove-door
              input:
                - 'name: <string>'
                - 'status: <status>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                      to:
                        - removed
                    - from:
                        - open
                      to:
                        - closed
                        - removed
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/remove-door.feature:
            - 'Feature: remove-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:remove-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: removed'
            - '      """'
            - ''
            - '  Scenario: An open door'
            - '    When I run "urn:acme:doors:operation:remove-door" with:'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A state in a to list that no scenario gives breaks the rule
    When I run "urn:urn-smith:scenario-checking:operation:covered-state-check" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:remove-door
              input:
                - 'name: <string>'
                - 'status: <status>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                      to:
                        - removed
                    - from:
                        - open
                      to:
                        - closed
                        - removed
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/remove-door.feature:
            - 'Feature: remove-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:remove-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: removed'
            - '      """'
            - ''
            - '  Scenario: An open door'
            - '    When I run "urn:acme:doors:operation:remove-door" with:'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: removed'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A state that the operation leads from with no scenario is a problem of the other rule only
    When I run "urn:urn-smith:scenario-checking:operation:covered-state-check" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:remove-door
              input:
                - 'name: <string>'
                - 'status: <status>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                      to:
                        - removed
                    - from:
                        - open
                      to:
                        - closed
                        - removed
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/remove-door.feature:
            - 'Feature: remove-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:remove-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: removed'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A scenario for each initial state has no problem
    When I run "urn:urn-smith:scenario-checking:operation:covered-state-check" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:make-door
              input:
                - 'name: <string>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  initial:
                    - closed
                    - open
                  transitions: []
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/make-door.feature:
            - 'Feature: make-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:make-door" with:'
            - '      """'
            - '      name: front'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      """'
            - ''
            - '  Scenario: An open door'
            - '    When I run "urn:acme:doors:operation:make-door" with:'
            - '      """'
            - '      name: front'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An initial state that no scenario gives breaks the rule
    When I run "urn:urn-smith:scenario-checking:operation:covered-state-check" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:make-door
              input:
                - 'name: <string>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  initial:
                    - closed
                    - open
                    - removed
                  transitions: []
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/make-door.feature:
            - 'Feature: make-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:make-door" with:'
            - '      """'
            - '      name: front'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Two operations that make a value can give the initial states together
    When I run "urn:urn-smith:scenario-checking:operation:covered-state-check" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:make-door
              input:
                - 'name: <string>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  initial:
                    - closed
                    - open
                  transitions: []
            - urn: urn:acme:doors:operation:add-door
              input:
                - 'name: <string>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  initial:
                    - closed
                    - open
                  transitions: []
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/make-door.feature:
            - 'Feature: make-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:make-door" with:'
            - '      """'
            - '      name: front'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      """'
            - ''
          doors.features/add-door.feature:
            - 'Feature: add-door'
            - ''
            - '  Scenario: An open door'
            - '    When I run "urn:acme:doors:operation:add-door" with:'
            - '      """'
            - '      name: front'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A state that an operation leads to is not a start of a value
    When I run "urn:urn-smith:scenario-checking:operation:covered-state-check" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:make-door
              input:
                - 'name: <string>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  initial:
                    - closed
                    - open
                  transitions: []
            - urn: urn:acme:doors:operation:open-door
              input:
                - 'name: <string>'
                - 'status: <status>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                      to:
                        - open
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/make-door.feature:
            - 'Feature: make-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:make-door" with:'
            - '      """'
            - '      name: front'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      """'
            - ''
          doors.features/open-door.feature:
            - 'Feature: open-door'
            - ''
            - '  Scenario: An open door'
            - '    When I run "urn:acme:doors:operation:open-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An operation that makes a value and has no scenario is a problem of the other rule only
    When I run "urn:urn-smith:scenario-checking:operation:covered-state-check" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:make-door
              input:
                - 'name: <string>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  initial:
                    - closed
                    - open
                  transitions: []
            - urn: urn:acme:doors:operation:add-door
              input:
                - 'name: <string>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  initial:
                    - closed
                    - open
                  transitions: []
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/make-door.feature:
            - 'Feature: make-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:make-door" with:'
            - '      """'
            - '      name: front'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A value that can start in another operation with many of them has no problem
    When I run "urn:urn-smith:scenario-checking:operation:covered-state-check" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:make-door
              input:
                - 'name: <string>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  initial:
                    - closed
                    - open
                  elsewhere: true
                  transitions: []
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/make-door.feature:
            - 'Feature: make-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:make-door" with:'
            - '      """'
            - '      name: front'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Each lifecycle of an operation has its own states to give
    When I run "urn:urn-smith:scenario-checking:operation:covered-state-check" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:remove-door
              input:
                - 'name: <string>'
                - 'status: <status>'
                - 'lock: <lock>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                      to:
                        - open
                        - removed
                - lifecycle: urn:acme:doors:lifecycle:lock
                  output: result
                  property: lock
                  states:
                    - locked
                    - unlocked
                  transitions:
                    - from:
                        - locked
                      to:
                        - locked
                        - unlocked
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/remove-door.feature:
            - 'Feature: remove-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:remove-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: removed'
            - '      lock: locked'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Each lifecycle has its own initial states
    When I run "urn:urn-smith:scenario-checking:operation:covered-state-check" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:make-door
              input:
                - 'name: <string>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  initial:
                    - closed
                  transitions: []
                - lifecycle: urn:acme:doors:lifecycle:lock
                  output: result
                  property: lock
                  states:
                    - locked
                    - unlocked
                  initial:
                    - locked
                    - unlocked
                  transitions: []
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/make-door.feature:
            - 'Feature: make-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:make-door" with:'
            - '      """'
            - '      name: front'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Two outputs of one operation can give the initial states together
    When I run "urn:urn-smith:scenario-checking:operation:covered-state-check" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:make-door
              input:
                - 'name: <string>'
              outputs:
                - name: result
                  valued: true
                - name: spare
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  initial:
                    - closed
                    - open
                  transitions: []
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: spare
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  initial:
                    - closed
                    - open
                  transitions: []
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/make-door.feature:
            - 'Feature: make-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:make-door" with:'
            - '      """'
            - '      name: front'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      """'
            - ''
            - '  Scenario: An open spare door'
            - '    When I run "urn:acme:doors:operation:make-door" with:'
            - '      """'
            - '      name: front'
            - '      """'
            - '    Then the output is "spare":'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      true
      """
