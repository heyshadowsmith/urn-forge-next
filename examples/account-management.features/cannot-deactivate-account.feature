Feature: cannot-deactivate-account
  True when the account is already deactivated
  Tells a caller why deactivate-account refuses an account

  Scenario: A suspended account
    When I run "urn:acme:account-management:operation:cannot-deactivate-account" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: suspended
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 0
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An account that is deactivated already
    When I run "urn:acme:account-management:operation:cannot-deactivate-account" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: deactivated
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 0
      """
    Then the output is "result":
      """
      true
      """
