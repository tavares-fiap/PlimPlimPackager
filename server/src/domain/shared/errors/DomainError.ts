export abstract class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class InvalidDateRangeError extends DomainError {
  constructor(maxDays: number) {
    super(`O período máximo permitido é de ${maxDays} dias.`);
  }
}

export class RequiredFieldError extends DomainError {
  constructor(field: string) {
    super(
      `Os campos "${field}" são obrigatórios para o componente de metadado.`,
    );
  }
}
