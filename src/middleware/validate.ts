import type { Request, Response, NextFunction, RequestHandler } from "express";
import { z } from "zod";

type Schemas = {
  params?: z.ZodType;
  query?: z.ZodType;
  body?: z.ZodType;
};

// Validates req.body / req.params / req.query against Zod schemas.
// Usage: router.post("/", validate({ body: schema }), handler)
export const validate =
  (schemas: Schemas): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) => {
    for (const part of ["params", "query", "body"] as const) {
      const schema = schemas[part];
      if (!schema) continue;

      const result = schema.safeParse(req[part]);
      if (!result.success) {
        const { fieldErrors, formErrors } = z.flattenError(result.error);
        return res.status(400).json({
          error: "Validation failed",
          details: fieldErrors,
          ...(formErrors.length > 0 && { errors: formErrors }),
        });
      }
      // req.query is read-only in Express 5, so only overwrite body/params
      if (part !== "query") req[part] = result.data as never;
    }
    next();
  };
