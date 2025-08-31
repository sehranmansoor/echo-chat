export const parseCookies = (cookie: string) => {
  if (!cookie) {
    return {} as Record<string, string>;
  }
  const cookies = cookie.split(";");
  const parsedCookies = cookies.map((cookie) => {
    const [key, value] = cookie.split("=");
    return { key, value };
  });

  return parsedCookies.reduce(
    (acc, cookie) => {
      acc[cookie.key] = cookie.value;
      return acc;
    },
    {} as Record<string, string>,
  );
};
