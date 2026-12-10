export type ActivationRequest = {
  email: string;
  dateOfBirth: string; // MM/DD/YYYY
  code: string; // 6 digits
};

export class ActivationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ActivationError';
  }
}

export class InvalidCredentialsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidCredentialsError';
  }
}

/** Change password was refused: which field the message belongs under, and what it says. */
export class ChangePasswordError extends Error {
  constructor(
    message: string,
    readonly field: 'current' | 'password',
  ) {
    super(message);
    this.name = 'ChangePasswordError';
  }
}
