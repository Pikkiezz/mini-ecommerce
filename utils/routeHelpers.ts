// Universal route helper function
export const handleAsyncRoute = (handler: (context?: any) => Promise<any>) => {
  return async ({ body, params, set }: { body?: any, params?: any, set: any }) => {
    try {
      return await handler({ body, params });
    } catch (error) {
      const message = (error as any).message || "Internal Server Error";
      const statusCode = (error as any).statusCode || 500;
      const status = (error as any).status || "fail";
      
      // ใช้ status code จาก error ถ้ามี
      set.status = statusCode;
      
      return { status, message };
    }
  };
};

