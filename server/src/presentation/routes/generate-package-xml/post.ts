import { GeneratePackageXmlControllerFactory } from "../../controller/generate-package-xml/generate-package-xml-controller.factory";

const post = async (req: any, res: any) => {
  const controller = GeneratePackageXmlControllerFactory.create();
  await controller.execute(req, res);
};

export { post };
