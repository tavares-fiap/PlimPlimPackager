import { RequiredFieldError } from "../../shared/errors/DomainError.js";
import { DateRange } from "../value-objects/DateRange.js";
import { MetadataComponent } from "./MetadataComponent.js";

export type MetadataScanFilters = {
  readonly userName?: string;
  readonly dateRange: DateRange;
};

export class MetadataScanFilter {
  constructor(private props: MetadataScanFilters) {
    if (!props.dateRange) {
      throw new RequiredFieldError("dateRange");
    }
  }

  get userName() {
    return this.props.userName;
  }

  get dateRange() {
    return this.props.dateRange;
  }

  matches(item: MetadataComponent): boolean {
    if (
      this.userName &&
      !item.lastModifiedByName
        .toLowerCase()
        .includes(this.userName.toLowerCase()) &&
      !item.createdByName.toLowerCase().includes(this.userName.toLowerCase())
    ) {
      return false;
    }

    // Usa a data mais recente para filtro. (Ex: Se Luiz criou objeto em 1850, mas Aleixo mexeu no objeto em 2020, esse objeto passa no filtro de data)
    const itemDate = item.lastModifiedDate ?? item.createdDate;
    if (!itemDate || Number.isNaN(itemDate.getTime())) return false;
    if (!this.dateRange.contains(itemDate)) return false;
    return true;
  }
}
