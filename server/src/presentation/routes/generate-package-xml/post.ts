import { GeneratePackageXmlControllerFactory } from "../../controller/generate-package-xml/generate-package-xml-controller.factory.js";

const post = (req: any, res: any) => {
  const controller = GeneratePackageXmlControllerFactory.create();
  return controller.execute(req, res);
};

export { post };
