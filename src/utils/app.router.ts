export const getSP = (req: Request, key: "page" | "rows" = "page") => {
  const { searchParams } = new URL(req.url);

  return searchParams.get(key);
};
