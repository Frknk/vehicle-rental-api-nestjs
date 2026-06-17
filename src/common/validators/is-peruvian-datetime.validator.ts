import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  registerDecorator,
  ValidationOptions,
} from 'class-validator';
import { isValidPeruvianDateTime } from '../helpers/date-utils';

@ValidatorConstraint({ name: 'isPeruvianDateTime', async: false })
export class IsPeruvianDateTimeConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (value instanceof Date) return !isNaN(value.getTime());
    return isValidPeruvianDateTime(value);
  }

  defaultMessage(): string {
    return 'Debe tener formato DD-MM-YYYY HH:MM:SS';
  }
}

export function IsPeruvianDateTime(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string): void {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsPeruvianDateTimeConstraint,
    });
  };
}
