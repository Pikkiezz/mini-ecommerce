import { Elysia } from "elysia";
import * as productService from "../service/productService.js";
import { handleAsyncRoute } from "../../utils/routeHelpers.js";

// Middleware to check ID validation
export const checkIdMiddleware = () => (app: Elysia) => app
  .onBeforeHandle(({ params, set }: { params: any, set: any }) => {
    try {
      if (!params || !params.id) {
        set.status = 400;
        return { status: "fail", message: "ID parameter is required" };
      }
      productService.checkId({ params: { id: params.id } });
    } catch (error) {
      set.status = 400;
      return { status: "fail", message: "Invalid ID parameter" };
    }
  });


export let latestRequestTime= "";

export const simpleLogger = () => (app: Elysia) => app
  .onRequest(({ request, store }) => {
    const startTime = Date.now();
    latestRequestTime = new Date().toISOString(); 
    console.log(`${request.method} ${request.url} - Started at ${latestRequestTime}`);
    
    (store as  any).startTime = startTime;
  })
  .onAfterHandle(({ request, store }) => {
    const endTime = Date.now();
    const responseTime = endTime - (store as any).startTime;
    console.log(`Completed in ${responseTime}ms`);
  });

  //--------------------------------

export const productRoutes = new Elysia()
    .use(simpleLogger())

    .group("/", app => app
      .get("", handleAsyncRoute(() => productService.getAllProducts()))
      .post("", handleAsyncRoute(({ body }) => productService.addProduct({ body })))
    )

    .post("/search", handleAsyncRoute(({ body }) => productService.searchProductByName({ body })))

    
    .group("/:id", app => app
      .use(checkIdMiddleware())
      .get("", handleAsyncRoute(({ params }) => productService.getProductById({ params })))
      .patch("", handleAsyncRoute(({ body, params }) => productService.updateProductById({ params, body })))
      .delete("", handleAsyncRoute(({ params }) => productService.deleteProductById({ params })))
    );