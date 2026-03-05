import { IGeneratePackageXmlUsecase } from "../../../application/usecase/generate-package-xml/i-generate-package-xml-usecase";
import { IGeneratepackageXmlController } from "./i-generate-package-xml-controller";

export class GeneratePackageXmlController implements IGeneratepackageXmlController {
  constructor(private readonly usecase: IGeneratePackageXmlUsecase) {}

  execute(req: any, res: any): Promise<string> {
    const { items } = req.body || {};
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: "items must be a non-empty array" });
      throw new Error("Invalid input: items must be a non-empty array");
    }
    const test = [
      {
        type: "CustomObject",
        member: "MyObject__c_member",
        fullName: "MyObject__c_fullname",
        apiName: "MyObject__c_apiname",
      },
      {
        type: "ApexClass",
        member: "MyClass",
        fullName: "MyClass",
        apiName: "MyClass",
      },
    ];
    return this.usecase.execute(test);
  }
}
