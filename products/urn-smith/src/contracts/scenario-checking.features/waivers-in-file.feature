Feature: waivers-in-file
  The waivers of a file, and the lines of the entries that do not have the correct form.

  Scenario: An empty file has no waivers
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: ''
      """
    Then the output is "result":
      """
      waivers: []
      malformed: []
      """

  Scenario: A file with only an empty text is malformed
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        ''
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 1
      """

  Scenario: An entry with nothing in it is malformed
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        -
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 1
      """

  Scenario: An entry that is a list is malformed
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - [half]
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 1
      """

  Scenario: A file with a comment before a list with no line of its own keeps the lines
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        # a
        # b
        - half
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 3
      """

  Scenario: A file with only comments has no waivers
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        # none yet
      """
    Then the output is "result":
      """
      waivers: []
      malformed: []
      """

  Scenario: A list with no entry has no waivers
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        []
      """
    Then the output is "result":
      """
      waivers: []
      malformed: []
      """

  Scenario: A waiver keeps its line and its text
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        # reviewed

        - function: half
          from: "0"
          to: "1"
          occurrence: 1
          reason: The half is whole
      """
    Then the output is "result":
      """
      waivers:
        - line: 3
          function: half
          from: '0'
          to: '1'
          occurrence: 1
          reason: The half is whole
      malformed: []
      """

  Scenario: A waiver can name a file, and text that looks like a value stays text
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - function: half
          file: rules.ts
          from: true
          to: ~
          occurrence: 1
          reason: The half is whole
      """
    Then the output is "result":
      """
      waivers:
        - line: 1
          function: half
          file: rules.ts
          from: 'true'
          to: '~'
          occurrence: 1
          reason: The half is whole
      malformed: []
      """

  Scenario: The spaces around a reason are not part of it
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - function: half
          from: "0"
          to: "1"
          occurrence: 1
          reason: '  The half is whole '
      """
    Then the output is "result":
      """
      waivers:
        - line: 1
          function: half
          from: '0'
          to: '1'
          occurrence: 1
          reason: The half is whole
      malformed: []
      """

  Scenario: The occurrence can have more digits
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - function: half
          from: "0"
          to: "1"
          occurrence: 12
          reason: The half is whole
      """
    Then the output is "result":
      """
      waivers:
        - line: 1
          function: half
          from: '0'
          to: '1'
          occurrence: 12
          reason: The half is whole
      malformed: []
      """

  Scenario: An entry with no function is malformed
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - from: "0"
          to: "1"
          occurrence: 1
          reason: The half is whole
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 1
      """

  Scenario: An entry with no from is malformed
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - function: half
          to: "1"
          occurrence: 1
          reason: The half is whole
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 1
      """

  Scenario: An entry with no to is malformed
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - function: half
          from: "0"
          occurrence: 1
          reason: The half is whole
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 1
      """

  Scenario: An entry with no occurrence is malformed
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - function: half
          from: "0"
          to: "1"
          reason: The half is whole
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 1
      """

  Scenario: An entry with no reason is malformed
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - function: half
          from: "0"
          to: "1"
          occurrence: 1
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 1
      """

  Scenario: An entry with another key is malformed
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - function: half
          from: "0"
          to: "1"
          occurrence: 1
          reason: The half is whole
          line: 3
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 1
      """

  Scenario: An entry with an empty value is malformed
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - function: half
          from: "0"
          to: "1"
          occurrence: 1
          reason: ' '
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 1
      """

  Scenario: An empty file key is malformed
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - function: half
          from: "0"
          to: "1"
          occurrence: 1
          reason: The half is whole
          file: ''
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 1
      """

  Scenario: An entry with a list as a value is malformed
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - function: half
          from: [a]
          to: "1"
          occurrence: 1
          reason: The half is whole
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 1
      """

  Scenario: An occurrence of 0 is malformed
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - function: half
          from: "0"
          to: "1"
          occurrence: 0
          reason: The half is whole
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 1
      """

  Scenario: An occurrence with a fraction is malformed
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - function: half
          from: "0"
          to: "1"
          occurrence: 1.5
          reason: The half is whole
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 1
      """

  Scenario: An occurrence with a word before it is malformed
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - function: half
          from: "0"
          to: "1"
          occurrence: no 1
          reason: The half is whole
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 1
      """

  Scenario: The correct entries around a malformed entry are read
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - function: half
          from: "0"
          to: "1"
          occurrence: 1
          reason: The half is whole
        - half
        - function: half
          from: "0"
          to: "1"
          occurrence: 1
          reason: The half is whole
      """
    Then the output is "result":
      """
      waivers:
        - line: 1
          function: half
          from: '0'
          to: '1'
          occurrence: 1
          reason: The half is whole
        - line: 7
          function: half
          from: '0'
          to: '1'
          occurrence: 1
          reason: The half is whole
      malformed:
        - 6
      """

  Scenario: A file that is no list is malformed
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        function: half
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 1
      """

  Scenario: A key two times gives the line of the second key
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - function: a
          function: b
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 2
      """

  Scenario: A key that is a list gives the line of its entry
    When I run "urn:urn-smith:scenario-checking:operation:waivers-in-file" with:
      """
      value: |
        - function: half
          from: "0"
          to: "1"
          occurrence: 1
          reason: The half is whole
        - ? [a, b]
          : c
      """
    Then the output is "result":
      """
      waivers: []
      malformed:
        - 6
      """
