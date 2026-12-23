import { describe, expect, it } from 'vitest';
import {
  validateEmail,
  validatePasswordSignup,
  validateWhileEditing,
} from '../../src/lib/auth-validation';

describe('validateWhileEditing', () => {
  it('stays quiet about a field nobody has filled in yet', () => {
    expect(validateWhileEditing('', validateEmail)).toBeNull();
    expect(validateWhileEditing('   ', validateEmail)).toBeNull();
    expect(validateWhileEditing('', validatePasswordSignup)).toBeNull();
  });

  it('still reports a value that is wrong', () => {
    expect(validateWhileEditing('sari@', validateEmail)).toEqual(validateEmail('sari@'));
    expect(validateWhileEditing('123', validatePasswordSignup)).toEqual(
      validatePasswordSignup('123')
    );
  });

  it('leaves the required check in place for submitting', () => {
    expect(validateEmail('')).not.toBeNull();
  });
});
