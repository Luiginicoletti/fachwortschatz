import { z } from "zod";

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug deve ter ao menos 2 caracteres.")
  .max(120, "Slug deve ter no máximo 120 caracteres.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug deve conter apenas letras minúsculas, números e hífens.",
  );

export const generatePromptSchema = z.object({
  conceptSlugs: z
    .array(slugSchema)
    .min(1, "Selecione ao menos um conceito.")
    .max(20, "Máximo de 20 conceitos por instrução."),
  goal: z.string().trim().min(3, "Descreva o objetivo técnico.").max(2000),
  targetStack: z.string().trim().max(300).default(""),
  extraConstraints: z.string().trim().max(2000).default(""),
  mode: z.enum(["concise", "detailed", "architecture"]).default("detailed"),
  includeCodeExpectations: z.boolean().default(true),
  includeCaveats: z.boolean().default(true),
  locale: z.enum(["pt", "en"]).optional(),
});

export type GeneratePromptInput = z.infer<typeof generatePromptSchema>;
