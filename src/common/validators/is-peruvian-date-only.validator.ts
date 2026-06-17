import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  registerDecorator,
  ValidationOptions,
} from 'class-validator';
import { isValidPeruvianDateOnly } from '../helpers/date-utils';

@ValidatorConstraint({ name: 'isPeruvianDateOnly', async: false })
export class IsPeruvianDateOnlyConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (value instanceof Date) return !isNaN(value.getTime());
    return isValidPeruvianDateOnly(value);
  }

  defaultMessage(): string {
    return 'Debe tener formato DD-MM-YYYY';
  }
}

export function IsPeruvianDateOnly(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string): void {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsPeruvianDateOnlyConstraint,
    });
  };
}
