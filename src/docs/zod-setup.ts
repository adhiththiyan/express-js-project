import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";

// Adds .openapi() to Zod schemas. Imported by every schema file.
extendZodWithOpenApi(z);
