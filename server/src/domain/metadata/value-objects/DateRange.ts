import { FromGreaterThenToError } from "../../shared/errors/DomainError.js";

export class DateRange {
  private constructor(
    public readonly from: Date,
    public readonly to: Date,
  ) {
    this.isValid();
  }

  static create(from: Date, to: Date): DateRange {
    const dateRange = new DateRange(from, to);
    if (!dateRange.isValid()) {
      throw new FromGreaterThenToError();
    }
    return dateRange;
  }

  private isValid(): boolean {
    return this.to >= this.from;
  }

  contains(date: Date): boolean {
    return date >= this.from && date <= this.to;
  }

  diffInDays(): number {
    return (this.to.getTime() - this.from.getTime()) / (1000 * 3600 * 24);
  }
}

//   const diffInDays =
//       (this.to.getTime() - this.from.getTime()) / (1000 * 3600 * 24);
//     if (this.maxDays && diffInDays > this.maxDays) {
//       throw new Error(
//         `DateRange limit exceeded: maximum period allowed is ${this.maxDays} days.`,
//       );
//     }
