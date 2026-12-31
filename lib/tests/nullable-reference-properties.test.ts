import type { OpenAPIObject } from "openapi3-ts";
import { expect, test } from "vitest";
import { getZodClientTemplateContext } from "../src";

// https://github.com/astahmer/openapi-zod-client/issues/85
const currency = { $ref: "#/components/schemas/Currency" };
const openApiDoc: OpenAPIObject = {
    openapi: "3.0.0",
    info: { title: "Nullable references", version: "1.0.0" },
    paths: {},
    components: {
        schemas: {
            Currency: { type: "string", enum: ["USD", "EUR"] },
            Account: {
                type: "object",
                required: ["preferred", "base"],
                properties: {
                    alternate: { ...currency, nullable: true },
                    preferred: { ...currency, nullable: true },
                    base: currency,
                    fallback: currency,
                },
            },
        },
    },
};

test("nullable applies to the individual reference without changing the shared enum", () => {
    const { schemas } = getZodClientTemplateContext(openApiDoc, { shouldExportAllSchemas: true });
    expect(schemas.Account).toBe(
        "z.object({ alternate: Currency.nullish(), preferred: Currency.nullable(), base: Currency, fallback: Currency.optional() }).passthrough()"
    );
});

test("exported types distinguish optional and nullable references to the same schema", () => {
    const { types } = getZodClientTemplateContext(openApiDoc, { shouldExportAllTypes: true });
    expect(types.Account).toBe(`type Account = {
    alternate?: (Currency | null) | undefined;
    preferred: Currency | null;
    base: Currency;
    fallback?: Currency | undefined;
};`);
});
