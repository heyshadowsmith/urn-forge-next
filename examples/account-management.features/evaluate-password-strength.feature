Feature: evaluate-password-strength
  Gives 4 points for each code point, and 10 for each class that the password holds, up to 100.

  Scenario: One lowercase letter
    When I run "urn:acme:account-management:operation:evaluate-password-strength" with:
      """
      a
      """
    Then the output is "result":
      """
      14
      """

  Scenario: One code point of each class
    When I run "urn:acme:account-management:operation:evaluate-password-strength" with:
      """
      Ab1!
      """
    Then the output is "result":
      """
      56
      """

  Scenario: A long password stops at 100
    When I run "urn:acme:account-management:operation:evaluate-password-strength" with:
      """
      aaaaaaaaaaaaaaaaaaaaaaaaa
      """
    Then the output is "result":
      """
      100
      """

  Scenario: One uppercase letter
    When I run "urn:acme:account-management:operation:evaluate-password-strength" with:
      """
      A
      """
    Then the output is "result":
      """
      14
      """
