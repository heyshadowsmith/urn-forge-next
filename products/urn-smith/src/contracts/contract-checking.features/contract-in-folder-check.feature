Feature: contract-in-folder-check
  True when the files of the folder hold a contract file.

  Scenario: A folder with no file breaks contract-in-folder
    When I run "urn:urn-smith:contract-checking:operation:contract-in-folder-check" with:
      """
      value: {}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A folder whose only file has another name breaks contract-in-folder
    When I run "urn:urn-smith:contract-checking:operation:contract-in-folder-check" with:
      """
      value:
        lab.yaml: |
          contract: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A folder with a contract file and another file keeps contract-in-folder
    When I run "urn:urn-smith:contract-checking:operation:contract-in-folder-check" with:
      """
      value:
        lab.yaml: |
          contract: none
        lab.contract.yaml: |
          contract: none
      """
    Then the output is "result":
      """
      true
      """
