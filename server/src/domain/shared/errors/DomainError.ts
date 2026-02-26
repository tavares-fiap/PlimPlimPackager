export abstract class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class InvalidMaxDateRangeError extends DomainError {
  constructor(maxDays: number) {
    super(`O período máximo permitido é de ${maxDays} dias.`);
  }
}

export class FromGreaterThenToError extends DomainError {
  constructor() {
    super(`A data de início não pode ser maior que a data de término.`);
  }
}

export class RequiredFieldError extends DomainError {
  constructor(field: string) {
    super(
      `Os campos "${field}" são obrigatórios para o componente de metadado.`,
    );
  }
}
