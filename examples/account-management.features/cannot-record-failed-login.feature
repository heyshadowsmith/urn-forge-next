Feature: cannot-record-failed-login
  True when the account is not active
  Tells a caller why record-failed-login refuses an account

  Scenario: An active account
    When I run "urn:acme:account-management:operation:cannot-record-failed-login" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: active
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 3
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A suspended account
    When I run "urn:acme:account-management:operation:cannot-record-failed-login" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: suspended
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 5
      """
    Then the output is "result":
      """
      true
      """
