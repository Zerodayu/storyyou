import z from 'zod';

export const priceMetadataSchema = z
  .object({
    current: z
      .union([
        z.literal('true'),
        z.literal('false'),
        z.null(),
      ])
      .optional(),
  })
  .nullable() 
  .transform((data) => {
    if (!data) return { current: undefined };
    return {
      current:
        data.current === 'true'
          ? true
          : data.current === 'false'
          ? false
          : undefined,
    };
  });

export type PriceMetadataSchema = z.infer<typeof priceMetadataSchema>;
