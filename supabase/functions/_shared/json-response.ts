export const jsonResponse = (status: number, data: Object) => {
  console.debug("Response", data)

  return new Response(
    JSON.stringify(data), {
      headers: { 'Content-Type': 'application/json' },
      status: 200,
    }
  );
}
