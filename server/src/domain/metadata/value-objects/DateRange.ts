export class DateRange {
  private constructor(
    public readonly from: Date,
    public readonly to: Date,
  ) {
    this.validate();
  }

  static create(from: Date, to: Date): DateRange {
    return new DateRange(from, to);
  }

  private validate() {
    if (this.to < this.from) {
      throw new Error("fromDate cannot be greater than toDate.");
    }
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
