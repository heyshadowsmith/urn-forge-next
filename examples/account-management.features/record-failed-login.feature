Feature: record-failed-login
  Adds a failed login to an active account. Gives the account with failed-login-attempts 1 higher, and suspended when that makes 5
  Stops a brute-force attack on the fifth failed login, with no caller that has to count

  Scenario: The fourth failed login
    When I run "urn:acme:account-management:operation:record-failed-login" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: active
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 3
      """
    Then the output is "done":
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: active
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 4
      """

  Scenario: The fifth failed login
    When I run "urn:acme:account-management:operation:record-failed-login" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: active
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 4
      """
    Then the output is "done":
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: suspended
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 5
      """

  Scenario: A suspended account
    When I run "urn:acme:account-management:operation:record-failed-login" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: suspended
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 5
      """
    Then the output is "refused"
