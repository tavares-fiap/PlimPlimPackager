export interface MetadataItem {
  id: string;
  apiName: string;
  type: MetadataType;
  status: "Created" | "Changed";
  lastModifiedBy: string;
  createdBy: string;
  date: string;
  componentId: string;
}

export type MetadataType =
  | "ApexClass"
  | "CustomField"
  | "Flow"
  | "Layout"
  | "CustomObject";

export const METADATA_TYPE_OPTIONS: MetadataType[] = [
  "ApexClass",
  "CustomField",
  "Flow",
  "Layout",
  "CustomObject",
];

// export const mockMetadata: MetadataItem[] = [
//   {
//     id: "1",
//     apiName: "PricingCalculatorService",
//     type: "ApexClass",
//     status: "Changed",
//     lastModifiedBy: "carlos.silva",
//     date: "2026-02-17T14:32:00Z",
//     componentId: "01p5f000003XYZABC",
//   },
//   {
//     id: "2",
//     apiName: "Account.Pricing_Tier__c",
//     type: "CustomField",
//     status: "Created",
//     lastModifiedBy: "ana.costa",
//     date: "2026-02-16T09:15:00Z",
//     componentId: "00N5f000004DEFGHI",
//   },
//   {
//     id: "3",
//     apiName: "Discount_Approval_Flow",
//     type: "Flow",
//     status: "Changed",
//     lastModifiedBy: "carlos.silva",
//     date: "2026-02-15T18:45:00Z",
//     componentId: "301Hn000002JKLMNO",
//   },
//   {
//     id: "4",
//     apiName: "Opportunity-Pricing Layout",
//     type: "Layout",
//     status: "Changed",
//     lastModifiedBy: "maria.santos",
//     date: "2026-02-14T11:20:00Z",
//     componentId: "00h5f000001PQRSTU",
//   },
//   {
//     id: "5",
//     apiName: "Pricing_Rule__c",
//     type: "CustomObject",
//     status: "Created",
//     lastModifiedBy: "ana.costa",
//     date: "2026-02-13T16:00:00Z",
//     componentId: "01I5f000000VWXYZA",
//   },
//   {
//     id: "6",
//     apiName: "PricingBatchProcessor",
//     type: "ApexClass",
//     status: "Changed",
//     lastModifiedBy: "pedro.oliveira",
//     date: "2026-02-12T08:30:00Z",
//     componentId: "01p5f000003BCDEFG",
//   },
//   {
//     id: "7",
//     apiName: "Contract_Renewal_Flow",
//     type: "Flow",
//     status: "Created",
//     lastModifiedBy: "maria.santos",
//     date: "2026-02-11T13:50:00Z",
//     componentId: "301Hn000002HIJKLM",
//   },
//   {
//     id: "8",
//     apiName: "Product2.Base_Price__c",
//     type: "CustomField",
//     status: "Changed",
//     lastModifiedBy: "carlos.silva",
//     date: "2026-02-10T10:10:00Z",
//     componentId: "00N5f000004NOPQRS",
//   },
//   {
//     id: "9",
//     apiName: "PricingTestHelper",
//     type: "ApexClass",
//     status: "Created",
//     lastModifiedBy: "pedro.oliveira",
//     date: "2026-02-09T17:25:00Z",
//     componentId: "01p5f000003TUVWXY",
//   },
//   {
//     id: "10",
//     apiName: "Quote-Detail Layout",
//     type: "Layout",
//     status: "Changed",
//     lastModifiedBy: "ana.costa",
//     date: "2026-02-08T15:40:00Z",
//     componentId: "00h5f000001ZABCDE",
//   },
// ];
