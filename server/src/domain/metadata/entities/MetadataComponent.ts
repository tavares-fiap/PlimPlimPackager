import { RequiredFieldError } from "../../shared/errors/DomainError.js";

export type MetadataComponentProps = {
  readonly id: string;
  readonly fullName: string;
  readonly type: string;
  readonly lastModifiedByName: string;
  readonly lastModifiedDate: Date;
  readonly createdByName: string;
  readonly createdDate: Date;
};

export class MetadataComponent {
  constructor(private props: MetadataComponentProps) {
    if (
      !props.id ||
      !props.fullName ||
      !props.type ||
      !props.lastModifiedByName ||
      !props.lastModifiedDate ||
      !props.createdByName ||
      !props.createdDate
    ) {
      throw new RequiredFieldError(
        "id, fullName, type, lastModifiedByName, lastModifiedDate, createdByNamecreatedDate",
      );
    }
  }

  get id() {
    return this.props.id;
  }

  get fullName() {
    return this.props.fullName;
  }

  get type() {
    return this.props.type;
  }

  get lastModifiedByName() {
    return this.props.lastModifiedByName;
  }

  get lastModifiedDate() {
    return this.props.lastModifiedDate;
  }

  get createdByName() {
    return this.props.createdByName;
  }

  get createdDate() {
    return this.props.createdDate;
  }
}
