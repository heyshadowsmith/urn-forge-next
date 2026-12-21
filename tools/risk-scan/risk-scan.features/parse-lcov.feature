Feature: parse-lcov
  The coverage of each file of an LCOV report, with paths relative to the root, and the most hits of each line
  Reads which lines the tests ran

  Scenario: One file under the root
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-lcov" with:
      """
      text: "SF:/repo/a.ts\nDA:1,1\nDA:2,0\nend_of_record\n"
      root: "/repo"
      """
    Then the output is "result":
      """
      - path: "a.ts"
        lines:
          - line: 1
            hits: 1
          - line: 2
            hits: 0
      """

  Scenario: A root with a slash at the end
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-lcov" with:
      """
      text: "SF:/repo/src/a.ts\nDA:3,2\nend_of_record\n"
      root: "/repo/"
      """
    Then the output is "result":
      """
      - path: "src/a.ts"
        lines:
          - line: 3
            hits: 2
      """

  Scenario: Backslashes, dots and a path outside the root
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-lcov" with:
      """
      text: "SF:C:\\other\\x.ts\nDA:1,1\nend_of_record\nSF:./b/../c.ts\nDA:1,0\nend_of_record\n"
      root: "/repo"
      """
    Then the output is "result":
      """
      - path: "C:/other/x.ts"
        lines:
          - line: 1
            hits: 1
      - path: "c.ts"
        lines:
          - line: 1
            hits: 0
      """

  Scenario: The most hits of a line seen twice, and files sorted
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-lcov" with:
      """
      text: "SF:/repo/z.ts\nDA:1,0\nend_of_record\nSF:/repo/a.ts\nDA:5,1\nend_of_record\nSF:/repo/z.ts\nDA:1,3\nDA:1,2\nend_of_record\n"
      root: "/repo"
      """
    Then the output is "result":
      """
      - path: "a.ts"
        lines:
          - line: 5
            hits: 1
      - path: "z.ts"
        lines:
          - line: 1
            hits: 3
      """

  Scenario: A DA line outside a record is no hit
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-lcov" with:
      """
      text: "DA:1,1\nSF:/repo/a.ts\nend_of_record\nDA:2,1\n"
      root: "/repo"
      """
    Then the output is "result":
      """
      - path: "a.ts"
        lines: []
      """

  Scenario: Spaces around lines and lines sorted by number
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-lcov" with:
      """
      text: "  SF:/repo/a.ts  \n DA:9,1 \nDA:2,4\nend_of_record\n"
      root: "/repo"
      """
    Then the output is "result":
      """
      - path: "a.ts"
        lines:
          - line: 2
            hits: 4
          - line: 9
            hits: 1
      """

  Scenario: Paths outside the root keep their slash or their dots
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-lcov" with:
      """
      text: "SF:/other/x.ts\nDA:1,1\nend_of_record\nSF:../up.ts\nDA:2,1\nend_of_record\nSF:a/../../../b.ts\nDA:3,0\nend_of_record\n"
      root: "/repo"
      """
    Then the output is "result":
      """
      - path: "../../b.ts"
        lines:
          - line: 3
            hits: 0
      - path: "../up.ts"
        lines:
          - line: 2
            hits: 1
      - path: "/other/x.ts"
        lines:
          - line: 1
            hits: 1
      """

  Scenario: Other lines of a record keep the file
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-lcov" with:
      """
      text: "TN:x\nSF:/repo/a.ts\nFN:1,f\nDA:1,1\nLH:1\nDA:2,1\nend_of_record\n"
      root: "/repo"
      """
    Then the output is "result":
      """
      - path: "a.ts"
        lines:
          - line: 1
            hits: 1
          - line: 2
            hits: 1
      """

  Scenario: Dots inside paths outside the root
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-lcov" with:
      """
      text: "SF:../x/../y.ts\nDA:1,1\nend_of_record\nSF:/../z.ts\nDA:1,1\nend_of_record\n"
      root: "/repo"
      """
    Then the output is "result":
      """
      - path: "../y.ts"
        lines:
          - line: 1
            hits: 1
      - path: "/z.ts"
        lines:
          - line: 1
            hits: 1
      """

  Scenario: An empty report
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-lcov" with:
      """
      text: ""
      root: "/repo"
      """
    Then the output is "result":
      """
      []
      """
