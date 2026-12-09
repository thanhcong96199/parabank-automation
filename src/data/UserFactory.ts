import { faker } from '@faker-js/faker';

export type User = {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  ssn: string;
  phone: string;
  username: string;
  password: string;
  repeatPassword: string;
};

export function createUser(): User {
  const username =
    faker.internet.username().slice(0, 6) +
    Date.now().toString(36) +
    Math.random().toString(36).slice(2, 6);
  return {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    address: faker.location.streetAddress(),
    city: faker.location.city(),
    state: faker.location.state(),
    zipCode: faker.location.zipCode(),
    phone: faker.string.numeric(10),
    ssn: faker.string.numeric(9),
    username,
    password: 'test123',
    repeatPassword: 'test123',
  };
}
