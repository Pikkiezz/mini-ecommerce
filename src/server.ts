import { Elysia } from "elysia";
import dotenv from "dotenv";
import { productRoutes } from "./router/productRouter.js";
import * as errorsHandler from "../utils/errors.js";
import { userRoutes } from "./router/userRouters.js";

dotenv.config({path: '.env'});
const PORT = process.env.PORT || 3000;



const app = new Elysia()
  .mount("/api/v1/products", productRoutes)
  .mount("/api/v1/users", userRoutes)

  .all("*", ({ set, request }) => {
    set.status = 404;
    return {
      status: "fail",
      message: `Path ${new URL(request.url).pathname} Not Found in server`
    }
  })


  .listen(PORT);

console.log(`Server is running on port ${PORT}`);