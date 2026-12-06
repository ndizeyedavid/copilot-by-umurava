declare module "swagger-autogen" {
  type SwaggerAutogen = (
    outputFile: string,
    endpointsFiles: string[],
    doc: Record<string, unknown>,
  ) => Promise<void>;

  const swaggerAutogen: () => SwaggerAutogen;

  export default swaggerAutogen;
}
